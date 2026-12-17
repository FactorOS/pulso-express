/**
 * Preparação dos testes da parte 5 (fila de detratores). O item de detrator nasce da resposta do
 * paciente (parte 2, RN20); como a rota pública da resposta é de outra parte, aqui o estado que ela
 * deixa (pesquisa enviada, resposta de 0 a 6, item Novo e os eventos enviada, respondida e
 * entrou_na_fila) é gravado direto no banco, no mesmo formato das tabelas da base comum.
 * Tudo o que a parte 5 faz depois (ler, mudar status, anotar) passa pelas rotas da aplicação.
 */
import crypto from "node:crypto";

export const CLINICA_DEMO = "cli_helena";

const id = (p) => `${p}_${crypto.randomBytes(6).toString("hex")}`;

/** Consultas da clínica com paciente, ainda sem pesquisa de NPS. */
export function consultasLivres(db, clinicId = CLINICA_DEMO) {
  return db
    .prepare(
      `SELECT a.id, a.clinic_id, a.patient_id, a.professional_id, a.service_id, a.starts_at
         FROM appointments a
        WHERE a.clinic_id = ? AND a.patient_id IS NOT NULL AND a.service_id IS NOT NULL
          AND NOT EXISTS (SELECT 1 FROM nps_surveys s WHERE s.appointment_id = a.id)
        ORDER BY a.id`,
    )
    .all(clinicId);
}

/**
 * Cria pesquisa enviada, resposta com a nota e o item de detrator (status inicial Novo), com os
 * eventos do sistema e do paciente. Devolve { itemId, surveyId, token, appointment }.
 * Opções: nota, enviadaEm, respondidaEm, comentario, opcoes, status, contatadoEm, resolvidoEm,
 * pacienteNome (renomeia o paciente da consulta), telefone, consulta (linha de consultasLivres).
 */
export function criarDetrator(db, o = {}) {
  const ap = o.consulta || consultasLivres(db, o.clinicId)[0];
  if (!ap) throw new Error("sem consulta livre para o teste");
  const enviadaEm = o.enviadaEm || o.respondidaEm;
  const respondidaEm = o.respondidaEm;
  const expira = new Date(new Date(enviadaEm).getTime() + 7 * 86_400_000).toISOString();
  const surveyId = id("nps");
  const responseId = id("npr");
  const itemId = o.itemId || id("npd");
  const token = crypto.randomBytes(18).toString("base64url");
  if (o.pacienteNome) db.prepare("UPDATE patients SET name = ? WHERE id = ?").run(o.pacienteNome, ap.patient_id);
  db.prepare(
    `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status,
       concluida_em, agendada_para, enviada_em, expira_em, telefone_destino, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'respondida', ?, ?, ?, ?, ?, ?)`,
  ).run(surveyId, ap.clinic_id, ap.id, ap.patient_id, ap.professional_id, ap.service_id, token, enviadaEm, enviadaEm, enviadaEm, expira, o.telefone || "5511987654321", enviadaEm);
  const nota = o.nota ?? 4;
  db.prepare(
    `INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, professional_id, service_id, nota, faixa, opcoes_json, comentario, respondida_em)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'detrator', ?, ?, ?)`,
  ).run(responseId, ap.clinic_id, surveyId, ap.patient_id, ap.professional_id, ap.service_id, nota, JSON.stringify(o.opcoes || ["tempo_espera"]), o.comentario ?? "Esperei muito para ser atendida.", respondidaEm);
  const status = o.status || "novo";
  db.prepare(
    `INSERT INTO nps_detractors (id, clinic_id, survey_id, response_id, patient_id, status, entrou_em, contatado_em, resolvido_em, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(itemId, ap.clinic_id, surveyId, responseId, ap.patient_id, status, respondidaEm, o.contatadoEm ?? null, o.resolvidoEm ?? null, respondidaEm);
  const ev = db.prepare(
    `INSERT INTO nps_detractor_events (id, clinic_id, detractor_id, tipo, de_status, para_status, user_id, user_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?)`,
  );
  ev.run(id("nde"), ap.clinic_id, itemId, "enviada", null, null, enviadaEm);
  ev.run(id("nde"), ap.clinic_id, itemId, "respondida", null, null, respondidaEm);
  ev.run(id("nde"), ap.clinic_id, itemId, "entrou_na_fila", null, "novo", respondidaEm);
  return { itemId, surveyId, token, appointment: ap };
}

/** Limpa a fila (para cada teste começar do zero). */
export function limparFila(db, clinicId = CLINICA_DEMO) {
  db.prepare("DELETE FROM nps_detractors WHERE clinic_id = ?").run(clinicId);
  db.prepare("DELETE FROM nps_responses WHERE clinic_id = ?").run(clinicId);
  db.prepare("DELETE FROM nps_surveys WHERE clinic_id = ?").run(clinicId);
}

/** Muda o nome do usuário logado pela rota existente PUT /api/admin/me/perfil. */
export async function nomear(ctx, sessao, nome) {
  const r = await ctx.http("/api/admin/me/perfil", { method: "PUT", headers: sessao.H, body: JSON.stringify({ name: nome }) });
  if (r.status !== 200) throw new Error(`me/perfil ${r.status} ${r.text}`);
}

export const contarWa = (db) => Number(db.prepare("SELECT COUNT(*) AS n FROM wa_messages").get().n);

/**
 * Dá à consulta do item o serviço, o profissional e a data do contexto do critério. Serviço e
 * profissional ganham linhas próprias (cópia das da consulta), para não renomear os da demo.
 */
export function vestirConsulta(db, ap, { servico, profissional, inicio }) {
  if (servico) {
    const sid = `svc_p5_${crypto.randomBytes(4).toString("hex")}`;
    const cols = db.prepare("PRAGMA table_info(services)").all().map((c) => c.name).filter((c) => c !== "id" && c !== "name");
    db.prepare(`INSERT INTO services (id, name, ${cols.join(", ")}) SELECT ?, ?, ${cols.join(", ")} FROM services WHERE id = ?`).run(sid, servico, ap.service_id);
    db.prepare("UPDATE appointments SET service_id = ? WHERE id = ?").run(sid, ap.id);
    db.prepare("UPDATE nps_surveys SET service_id = ? WHERE appointment_id = ?").run(sid, ap.id);
    db.prepare("UPDATE nps_responses SET service_id = ? WHERE survey_id IN (SELECT id FROM nps_surveys WHERE appointment_id = ?)").run(sid, ap.id);
  }
  if (profissional) {
    const pid = `pro_p5_${crypto.randomBytes(4).toString("hex")}`;
    const cols = db.prepare("PRAGMA table_info(professionals)").all().map((c) => c.name).filter((c) => !["id", "name", "slug", "email"].includes(c));
    db.prepare(`INSERT INTO professionals (id, name, ${cols.join(", ")}) SELECT ?, ?, ${cols.join(", ")} FROM professionals WHERE id = ?`).run(pid, profissional, ap.professional_id);
    db.prepare("UPDATE appointments SET professional_id = ? WHERE id = ?").run(pid, ap.id);
    db.prepare("UPDATE nps_surveys SET professional_id = ? WHERE appointment_id = ?").run(pid, ap.id);
    db.prepare("UPDATE nps_responses SET professional_id = ? WHERE survey_id IN (SELECT id FROM nps_surveys WHERE appointment_id = ?)").run(pid, ap.id);
  }
  if (inicio) db.prepare("UPDATE appointments SET starts_at = ? WHERE id = ?").run(inicio, ap.id);
}
