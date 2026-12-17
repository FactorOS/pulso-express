/**
 * Cenários da parte 4 (painel NPS): clínica própria por teste, usuários por acesso com login pela
 * rota real, e pesquisas/respostas gravadas no banco (quem as cria são as partes 1 e 2).
 * Começa com "_": o carregador não roda este arquivo como teste.
 */
export const CENARIO_RELOGIO = "2026-12-17T13:00:00.000Z"; // 17/12/2026 10:00 em São Paulo
import { createHash } from "node:crypto";

const SENHA = "senha-parte4-nps-123";
const DIA = 86_400_000;

export async function criarCenarios(ctx, assert) {
  const { db, http, relogio } = ctx;
  const { hashPassword } = await import("../../server/db.mjs");
  let seq = 0;
  const id = (p) => `${p}_p4_${(++seq).toString(36)}`;
  const haDias = (d, horas = 0) => new Date(relogio.agora().getTime() - d * DIA - horas * 3_600_000).toISOString();

  async function novaClinica(nome) {
    const now = relogio.iso();
    const clinicId = id("cli");
    db.prepare("INSERT INTO clinics (id, slug, name, specialty, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(
      clinicId,
      clinicId.replace(/_/g, "-"),
      `Clínica ${nome}`,
      "Teste",
      now,
      now,
    );
    const prof = (n) => {
      const pid = id("prof");
      db.prepare("INSERT INTO professionals (id, clinic_id, name, role, created_at) VALUES (?, ?, ?, ?, ?)").run(pid, clinicId, n, "Médico", now);
      return pid;
    };
    const serv = (n) => {
      const sid = id("srv");
      db.prepare("INSERT INTO services (id, clinic_id, name, created_at) VALUES (?, ?, ?, ?)").run(sid, clinicId, n, now);
      return sid;
    };
    const paciente = (n = "Paciente Teste", phone = "11987654321") => {
      const pid = id("pac");
      db.prepare("INSERT INTO patients (id, clinic_id, name, phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(pid, clinicId, n, phone, now, now);
      return pid;
    };

    /** Usuário da clínica com um acesso (gestao, recepcao, enfermagem, profissional) e sessão real. */
    async function usuario(acesso, professionalId = null) {
      const uid = id("usr");
      const email = `${uid}@parte4.teste`;
      const role = acesso === "gestao" ? "owner" : "member";
      db.prepare(
        "INSERT INTO users (id, name, email, password_hash, role, default_clinic_id, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
      ).run(uid, `Usuário ${acesso}`, email, hashPassword(SENHA), role, clinicId, now);
      db.prepare(
        "INSERT INTO clinic_members (user_id, clinic_id, role, accesses, professional_id, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(uid, clinicId, role, acesso === "gestao" ? "gestao" : acesso, professionalId, now);
      const r = await http("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: SENHA }),
      });
      assert.equal(r.status, 200, `login ${acesso}: ${r.text}`);
      const cookie = (r.headers.get("set-cookie") || "").split(";")[0];
      return { "Content-Type": "application/json", Cookie: cookie, "X-Clinic-Id": clinicId };
    }

    let pacientePadrao = null;
    /** Consulta realizada e a pesquisa dela, no status pedido. */
    function pesquisa({ prof: p, serv: s = null, paciente: pac = null, status, enviadaEm = null, naoEnviadaEm = null, motivo = null }) {
      const pacId = pac || (pacientePadrao ||= paciente());
      const base = enviadaEm || naoEnviadaEm || now;
      const apId = id("apt");
      db.prepare(
        `INSERT INTO appointments (id, clinic_id, patient_id, professional_id, service_id, starts_at, ends_at, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
      ).run(apId, clinicId, pacId, p, s, base, base, base, base);
      const sid = id("nps");
      const expira = enviadaEm ? new Date(Date.parse(enviadaEm) + 7 * DIA).toISOString() : null;
      db.prepare(
        `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status, motivo,
           concluida_em, agendada_para, enviada_em, expira_em, nao_enviada_em, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(sid, clinicId, apId, pacId, p, s, createHash("sha256").update(sid).digest("base64url").slice(0, 24), status, motivo, base, base, enviadaEm, expira, naoEnviadaEm, base);
      return { surveyId: sid, pacienteId: pacId };
    }

    /** Resposta enviada e respondida no mesmo dia (1 h antes da resposta), salvo enviadaEm. */
    function resposta({ nota, prof: p, serv: s = null, paciente: pac = null, em, enviadaEm = null, comentario = null, opcoes = [] }) {
      const env = enviadaEm || new Date(Date.parse(em) - 3_600_000).toISOString();
      const { surveyId, pacienteId } = pesquisa({ prof: p, serv: s, paciente: pac, status: "respondida", enviadaEm: env });
      const rid = id("rsp");
      const faixa = nota >= 9 ? "promotor" : nota >= 7 ? "neutro" : "detrator";
      db.prepare(
        `INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, professional_id, service_id, nota, faixa, opcoes_json, comentario, respondida_em)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(rid, clinicId, surveyId, pacienteId, p, s, nota, faixa, JSON.stringify(opcoes), comentario, em);
      return rid;
    }
    const enviada = ({ em, prof: p, serv: s = null }) => pesquisa({ prof: p, serv: s, status: "enviada", enviadaEm: em });
    const naoEnviada = ({ motivo, em, prof: p, serv: s = null }) => pesquisa({ prof: p, serv: s, status: "nao_enviada", naoEnviadaEm: em, motivo });

    /**
     * As 10 respostas de CA30/CA34: Dr. A, Consulta, 10, 10, 10, 9, 9 e 3; Dr. B, Retorno, 10, 9, 8 e 7.
     * Por padrão todas entre 8 e 30 dias atrás (CA34). `nota3` troca a data e o paciente da nota 3
     * (CA39: Maria Aparecida Souza em 10/12/2026). `comentarios` dá o comentário de cada resposta.
     */
    function ca34({ nota3 = null, comentarios = {} } = {}) {
      const a = prof("Dr. A");
      const b = prof("Dr. B");
      const consulta = serv("Consulta");
      const retorno = serv("Retorno");
      const lista = [
        [10, a, consulta],
        [10, a, consulta],
        [10, a, consulta],
        [9, a, consulta],
        [9, a, consulta],
        [3, a, consulta],
        [10, b, retorno],
        [9, b, retorno],
        [8, b, retorno],
        [7, b, retorno],
      ];
      const ids = [];
      lista.forEach(([nota, p, s], i) => {
        const ehNota3 = nota === 3 && nota3;
        ids.push(
          resposta({
            nota,
            prof: p,
            serv: s,
            em: ehNota3 && nota3.em ? nota3.em : haDias(8 + i * 2, 1),
            paciente: ehNota3 && nota3.paciente ? paciente(nota3.paciente) : null,
            comentario: comentarios[i] ?? null,
          }),
        );
      });
      return { a, b, consulta, retorno, ids };
    }
    return { clinicId, prof, serv, paciente, usuario, pesquisa, resposta, enviada, naoEnviada, ca34 };
  }

  /** CA30: as 10 respostas nos últimos 30 dias e mais 6 enviadas sem resposta (16 enviadas). */
  function comCa30(c, opcoes = {}) {
    const r = c.ca34(opcoes);
    for (let i = 0; i < 6; i++) c.enviada({ em: haDias(3 + i * 3), prof: r.a, serv: r.consulta });
    return { ...r, p: r.a, s: r.consulta };
  }

  return { novaClinica, haDias, comCa30 };
}
