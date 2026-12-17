/**
 * Dados de exemplo do NPS na clínica demo (PULSO-NPS-01, R35; ADR18).
 *
 * ensureDemoNps(db, now) liga o NPS da clínica demo (cli_helena, a mesma de demo-day.mjs) e, só se ela ainda não tem
 * nenhuma pesquisa, grava 6 meses de pesquisas: cerca de 60 respondidas (maioria de promotores),
 * 15 enviadas sem resposta, 4 não enviadas no mês (sem consentimento, sem telefone válido,
 * WhatsApp desconectado) e 3 detratores na fila (1 Novo de hoje, 1 Novo de 3 dias úteis atrás,
 * que fica Atrasado, e 1 Contatado com anotação e histórico). Rodar de novo não duplica nada.
 *
 * Banco em memória (o dos testes) fica de fora, para os testes de cada parte começarem sem
 * dados de exemplo; PULSO_DEMO_NPS=1 força e PULSO_DEMO_NPS=0 desliga.
 */
import { makeId, makeToken, NPS_TEXTO_PADRAO } from "./db.mjs";
import { faixaDaNota, inicioDoDiaNoFuso, instanteNoFuso, partesNoFuso } from "./nps-comum.mjs";
import { toSaoPauloIso } from "./routes-public.mjs";

/** A clínica demo é a do dia demo (DEMO_CLINIC_ID de demo-day.mjs e auth.mjs). */
export const DEMO_NPS_CLINIC_ID = "cli_helena";
export const DEMO_NPS_GOOGLE_LINK = "https://g.page/r/pulso-clinica-demo/review";
export const DEMO_NPS_RESPONDIDAS = 60;
export const DEMO_NPS_SEM_RESPOSTA = 15;
export const DEMO_NPS_NAO_ENVIADAS = Object.freeze(["sem_consentimento", "sem_telefone_valido", "whatsapp_desconectado", "whatsapp_desconectado"]);

// Notas das respondidas que não são detratores: maioria de promotores (7 de 10), sem 0 a 6.
const NOTAS = [10, 9, 10, 8, 9, 10, 7, 9, 10, 8];
const COMENTARIOS = [
  "Atendimento excelente, médico muito atencioso.",
  "",
  "Recepção rápida e simpática.",
  "Gostei, mas a sala de espera estava cheia.",
  "",
  "Explicou tudo com calma. Recomendo!",
  "Bom atendimento, só atrasou um pouco.",
  "",
  "Equipe nota 10.",
  "",
];
const OPCOES_PROMOTOR = ["Atenção do profissional", "Pontualidade"];
const OPCOES_NEUTRO = ["Tempo de espera"];

const HORA = 3_600_000;
const DIA = 24 * HORA;

function bancoEmMemoria(db) {
  try {
    const main = db.prepare("PRAGMA database_list").all().find((r) => r.name === "main");
    return !main || !main.file;
  } catch {
    return false;
  }
}

/** Instante de n dias úteis antes de `data` (segunda a sexta no fuso), mesma hora. */
export function diasUteisAntes(data, n) {
  let t = new Date(data.getTime());
  let faltam = n;
  while (faltam > 0) {
    t = new Date(t.getTime() - DIA);
    const d = partesNoFuso(t).diaSemana;
    if (d >= 1 && d <= 5) faltam -= 1;
  }
  return t;
}

/**
 * Liga o NPS da clínica demo e grava os dados de exemplo uma vez.
 * Devolve quantas pesquisas criou (0 quando não havia o que fazer).
 */
export function ensureDemoNps(db, now = new Date(), { forcar = false } = {}) {
  const env = String(process.env.PULSO_DEMO_NPS || "").trim();
  if (env === "0") return 0;
  if (!forcar && env !== "1" && bancoEmMemoria(db)) return 0;

  const clinica = db.prepare("SELECT id, name FROM clinics WHERE id = ?").get(DEMO_NPS_CLINIC_ID);
  if (!clinica) return 0;
  const clinicId = clinica.id;
  if (db.prepare("SELECT 1 FROM nps_surveys WHERE clinic_id = ? LIMIT 1").get(clinicId)) return 0;

  const pacientes = db.prepare("SELECT id, name, phone FROM patients WHERE clinic_id = ? ORDER BY id").all(clinicId);
  const profissionais = db.prepare("SELECT id, name FROM professionals WHERE clinic_id = ? ORDER BY id").all(clinicId);
  const servicos = db
    .prepare("SELECT id, name, duration_min, price_cents FROM services WHERE clinic_id = ? AND active = 1 ORDER BY sort_order, id")
    .all(clinicId);
  if (!pacientes.length || !profissionais.length || !servicos.length) return 0;

  const agora = new Date(now.getTime());
  const iso = (d) => new Date(d).toISOString();
  const p = partesNoFuso(agora);
  const inicioMes = instanteNoFuso(p.ano, p.mes, 1).getTime();
  const inicioJanela = instanteNoFuso(p.ano, p.mes - 5, 1).getTime();
  const inicioHoje = inicioDoDiaNoFuso(agora).getTime();

  const insApt = db.prepare(
    `INSERT INTO appointments (id, clinic_id, patient_id, professional_id, service_id, kind, title, starts_at, ends_at, duration_min,
       status, price_cents, deposit_cents, deposit_status, started_at, finished_at, channel, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'consultation', ?, ?, ?, ?, 'completed', ?, 0, 'waived', ?, ?, 'site', ?, ?)`,
  );
  const insSurvey = db.prepare(
    `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status, motivo,
       concluida_em, agendada_para, enviada_em, expira_em, nao_enviada_em, telefone_destino, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insResp = db.prepare(
    `INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, professional_id, service_id, nota, faixa, opcoes_json, comentario, respondida_em)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insDet = db.prepare(
    `INSERT INTO nps_detractors (id, clinic_id, survey_id, response_id, patient_id, status, anotacao, entrou_em, contatado_em, resolvido_em, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
  );
  const insEvt = db.prepare(
    `INSERT INTO nps_detractor_events (id, clinic_id, detractor_id, tipo, de_status, para_status, user_id, user_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const gestor = db
    .prepare(
      `SELECT u.id, u.name FROM users u JOIN clinic_members m ON m.user_id = u.id
        WHERE m.clinic_id = ? ORDER BY CASE WHEN m.role IN ('owner', 'admin') THEN 0 ELSE 1 END, u.created_at LIMIT 1`,
    )
    .get(clinicId) || { id: null, name: "Gestão" };

  let k = 0;
  /**
   * Consulta concluída que termina em `fim` (ms). Cria uma consulta passada própria (apt_npsdemo_*)
   * para cada pesquisa: as consultas do dia demo são de hoje e a data da consulta tem de bater
   * com a do envio e da resposta.
   */
  function consulta(fim) {
    const pac = pacientes[k % pacientes.length];
    const prof = profissionais[k % profissionais.length];
    const svc = servicos[k % servicos.length];
    const dur = Number(svc.duration_min || 45);
    const inicio = new Date(fim - dur * 60_000);
    const id = makeId("apt_npsdemo");
    insApt.run(id, clinicId, pac.id, prof.id, svc.id, svc.name, toSaoPauloIso(inicio), toSaoPauloIso(new Date(fim)), dur,
      Number(svc.price_cents || 0), iso(inicio), iso(fim), iso(inicio), iso(fim));
    return { id, patient_id: pac.id, professional_id: prof.id, service_id: svc.id, starts_at: toSaoPauloIso(inicio), ends_at: toSaoPauloIso(new Date(fim)) };
  }

  /** Pesquisa a partir do instante em que foi enviada (ms). */
  function pesquisa(enviadaMs, { status = "enviada", motivo = null } = {}) {
    k += 1;
    const fim = enviadaMs - 2 * HORA;
    const a = consulta(fim);
    const fimReal = new Date(a.ends_at || a.starts_at).getTime();
    const enviada = status === "nao_enviada" ? null : Math.max(enviadaMs, fimReal + 2 * HORA);
    const agendada = fimReal + 2 * HORA;
    const id = makeId("nps");
    const pac = pacientes.find((x) => x.id === a.patient_id);
    insSurvey.run(
      id,
      clinicId,
      a.id,
      a.patient_id,
      a.professional_id,
      a.service_id,
      makeToken(18),
      status,
      motivo,
      iso(fimReal),
      iso(agendada),
      enviada ? iso(enviada) : null,
      enviada ? iso(enviada + 7 * DIA) : null,
      status === "nao_enviada" ? iso(agendada) : null,
      status === "nao_enviada" ? null : pac?.phone || null,
      iso(fimReal),
    );
    return { id, a, enviada: enviada ?? agendada };
  }

  function responder(s, nota, respondidaMs, comentario = "") {
    const faixa = faixaDaNota(nota);
    const opcoes = faixa === "promotor" ? OPCOES_PROMOTOR : faixa === "neutro" ? OPCOES_NEUTRO : ["Tempo de espera", "Atendimento na recepção"];
    const id = makeId("npr");
    insResp.run(id, clinicId, s.id, s.a.patient_id, s.a.professional_id, s.a.service_id, nota, faixa, JSON.stringify(opcoes), comentario || null, iso(respondidaMs));
    db.prepare("UPDATE nps_surveys SET status = 'respondida' WHERE id = ?").run(s.id);
    return id;
  }

  // Respondidas: 18 no mês corrente (antes de agora) e o resto nos 5 meses anteriores.
  const respondidas = DEMO_NPS_RESPONDIDAS - 3; // os 3 detratores entram à parte
  const noMes = 18;
  const janelaMes = Math.max(0, agora.getTime() - HORA - inicioMes);
  let criadas = 0;

  db.exec("BEGIN");
  try {
    db.prepare(
      `INSERT INTO nps_settings (clinic_id, ativo, google_ativo, google_link, texto_mensagem, updated_at)
       VALUES (?, 1, 1, ?, ?, ?)
       ON CONFLICT(clinic_id) DO UPDATE SET ativo = 1, google_ativo = 1, google_link = excluded.google_link, updated_at = excluded.updated_at`,
    ).run(clinicId, DEMO_NPS_GOOGLE_LINK, NPS_TEXTO_PADRAO, iso(agora));

    for (let i = 0; i < respondidas; i += 1) {
      let respondida;
      if (i < noMes) respondida = inicioMes + (janelaMes * (i + 0.5)) / noMes;
      else {
        const j = i - noMes;
        const span = inicioMes - inicioJanela - 2 * DIA;
        respondida = inicioJanela + DIA + (span * (j + 0.5)) / (respondidas - noMes);
      }
      const enviada = respondida - (1 + (i % 5)) * HORA;
      const s = pesquisa(enviada);
      responder(s, NOTAS[i % NOTAS.length], Math.max(respondida, s.enviada + 10 * 60_000), COMENTARIOS[i % COMENTARIOS.length]);
      criadas += 1;
    }

    // Enviadas sem resposta: 3 no mês, o resto antes.
    for (let i = 0; i < DEMO_NPS_SEM_RESPOSTA; i += 1) {
      const enviada =
        i < 3 ? inicioMes + (janelaMes * (i + 0.3)) / 3 : inicioJanela + DIA + ((inicioMes - inicioJanela - 2 * DIA) * (i - 2.5)) / (DEMO_NPS_SEM_RESPOSTA - 3);
      pesquisa(enviada);
      criadas += 1;
    }

    // Não enviadas no mês, com o motivo.
    DEMO_NPS_NAO_ENVIADAS.forEach((motivo, i) => {
      pesquisa(inicioMes + (janelaMes * (i + 0.6)) / DEMO_NPS_NAO_ENVIADAS.length, { status: "nao_enviada", motivo });
      criadas += 1;
    });

    // Detratores: Novo de hoje, Novo de 3 dias úteis atrás (Atrasado) e Contatado com anotação.
    const hoje = Math.max(inicioHoje + 5 * 60_000, agora.getTime() - 2 * HORA);
    const atrasado = diasUteisAntes(agora, 3).getTime();
    const contatadoResp = agora.getTime() - 5 * DIA;
    const detratores = [
      { nota: 4, quando: Math.min(hoje, agora.getTime() - 60_000), status: "novo", comentario: "Esperei 40 minutos na recepção sem nenhum aviso." },
      { nota: 2, quando: atrasado, status: "novo", comentario: "O médico foi rápido demais e não explicou o exame." },
      { nota: 5, quando: contatadoResp, status: "contatado", comentario: "Cobrança do estacionamento não foi avisada." },
    ];
    for (const d of detratores) {
      const s = pesquisa(d.quando - 30 * 60_000);
      const respondida = Math.max(d.quando, s.enviada + 5 * 60_000);
      const respId = responder(s, d.nota, respondida, d.comentario);
      const detId = makeId("npd");
      const contatadoEm = d.status === "contatado" ? respondida + 20 * HORA : null;
      insDet.run(
        detId,
        clinicId,
        s.id,
        respId,
        s.a.patient_id,
        d.status,
        d.status === "contatado" ? "Liguei, pedi desculpas e ofereci retorno sem custo. Paciente aceitou." : null,
        iso(respondida),
        contatadoEm ? iso(contatadoEm) : null,
        iso(contatadoEm || respondida),
      );
      insEvt.run(makeId("npe"), clinicId, detId, "entrou_na_fila", null, "novo", null, null, iso(respondida));
      if (contatadoEm) {
        insEvt.run(makeId("npe"), clinicId, detId, "contatado", "novo", "contatado", gestor.id, gestor.name, iso(contatadoEm));
        insEvt.run(makeId("npe"), clinicId, detId, "anotacao", null, null, gestor.id, gestor.name, iso(contatadoEm + 60_000));
      }
      criadas += 1;
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return criadas;
}
