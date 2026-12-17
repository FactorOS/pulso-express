/**
 * NPS (PULSO-NPS-01): fila de detratores da Recuperação (parte 5).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API7 GET   /detratores     (gestão e recepção; ordem de ordenarFilaDetratores, ADR10)
 *   API8 PATCH /detratores/:id (gestão e recepção; reabrir só gestão, D8)
 *
 * A resposta não traz valor em dinheiro nem dado de prontuário (RN31, RN32): só nota, serviço,
 * profissional, comentário da pesquisa, contato e o histórico do item.
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";
import { NPS_ANOTACAO_MAX, ordenarFilaDetratores } from "./nps-comum.mjs";

export const STATUS_DETRATOR = Object.freeze(["novo", "contatado", "resolvido"]);

function primeiroNome(nome) {
  return String(nome || "").trim().split(/\s+/)[0] || "";
}

function lerOpcoes(json) {
  try {
    const v = JSON.parse(json || "[]");
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

const SQL_ITENS = `
  SELECT d.id, d.status, d.anotacao, d.entrou_em, d.contatado_em, d.resolvido_em, d.updated_at,
         r.nota, r.comentario, r.opcoes_json, r.respondida_em,
         s.enviada_em, s.telefone_destino,
         a.starts_at AS consulta_em,
         p.name AS paciente_nome, p.phone AS paciente_telefone,
         COALESCE(sv.name, '') AS servico,
         COALESCE(pr.name, '') AS profissional
    FROM nps_detractors d
    JOIN nps_responses r ON r.id = d.response_id AND r.clinic_id = d.clinic_id
    JOIN nps_surveys s ON s.id = d.survey_id AND s.clinic_id = d.clinic_id
    LEFT JOIN appointments a ON a.id = s.appointment_id AND a.clinic_id = d.clinic_id
    LEFT JOIN patients p ON p.id = d.patient_id AND p.clinic_id = d.clinic_id
    LEFT JOIN services sv ON sv.id = COALESCE(r.service_id, s.service_id) AND sv.clinic_id = d.clinic_id
    LEFT JOIN professionals pr ON pr.id = COALESCE(r.professional_id, s.professional_id) AND pr.clinic_id = d.clinic_id
   WHERE d.clinic_id = ?`;

/** Contagem X de Y (D9): X = Novo, Y = Novo + Contatado, de qualquer data (RN27). */
export function contarDetratores(db, clinicId) {
  const r = db
    .prepare(
      `SELECT SUM(CASE WHEN status = 'novo' THEN 1 ELSE 0 END) AS novos,
              SUM(CASE WHEN status IN ('novo', 'contatado') THEN 1 ELSE 0 END) AS abertos
         FROM nps_detractors WHERE clinic_id = ?`,
    )
    .get(clinicId);
  return { novos: Number(r?.novos || 0), abertos: Number(r?.abertos || 0) };
}

/**
 * Histórico do item (R26): enviada, respondida e entrou_na_fila vêm dos eventos gravados; se o
 * item foi criado sem eles, saem dos horários da pesquisa, da resposta e da entrada na fila.
 * Depois, as mudanças de status e anotações, em ordem de horário.
 */
function historicoDoItem(db, clinicId, row) {
  const eventos = db
    .prepare(
      `SELECT tipo, de_status, para_status, user_name, created_at, id
         FROM nps_detractor_events WHERE clinic_id = ? AND detractor_id = ?
        ORDER BY created_at, rowid`,
    )
    .all(clinicId, row.id)
    .map((e) => ({ tipo: e.tipo, de: e.de_status || null, para: e.para_status || null, usuario: e.user_name || null, em: e.created_at }));
  const tem = new Set(eventos.map((e) => e.tipo));
  const base = [];
  if (!tem.has("enviada") && row.enviada_em) base.push({ tipo: "enviada", de: null, para: null, usuario: null, em: row.enviada_em });
  if (!tem.has("respondida") && row.respondida_em) base.push({ tipo: "respondida", de: null, para: null, usuario: null, em: row.respondida_em });
  if (!tem.has("entrou_na_fila") && row.entrou_em) base.push({ tipo: "entrou_na_fila", de: null, para: "novo", usuario: null, em: row.entrou_em });
  const ordem = { enviada: 0, respondida: 1, entrou_na_fila: 2 };
  return [...base, ...eventos].sort((a, b) => {
    const t = new Date(a.em).getTime() - new Date(b.em).getTime();
    if (t !== 0) return t;
    return (ordem[a.tipo] ?? 9) - (ordem[b.tipo] ?? 9);
  });
}

function formatarItem(db, clinicId, row, { gestao }) {
  return {
    id: row.id,
    status: row.status,
    atrasado: Boolean(row.atrasado),
    nota: Number(row.nota),
    comentario: row.comentario ?? null,
    opcoes: lerOpcoes(row.opcoes_json),
    servico: row.servico || "",
    profissional: row.profissional || "",
    pacienteNome: row.paciente_nome || "",
    pacientePrimeiroNome: primeiroNome(row.paciente_nome),
    telefone: row.telefone_destino || row.paciente_telefone || "",
    consultaEm: row.consulta_em || "",
    respondidaEm: row.respondida_em,
    entrouEm: row.entrou_em,
    anotacao: row.anotacao ?? null,
    podeReabrir: Boolean(gestao) && row.status === "resolvido",
    historico: historicoDoItem(db, clinicId, row),
  };
}

/** Itens da fila na ordem do D8 (ADR10), com o selo Atrasado calculado na leitura (ADR3). */
export function lerFilaDetratores(db, clinicId, { agora, status = null, gestao = false } = {}) {
  const rows = db.prepare(SQL_ITENS + (status ? " AND d.status = ?" : "")).all(...(status ? [clinicId, status] : [clinicId]));
  return ordenarFilaDetratores(rows, agora).map((row) => formatarItem(db, clinicId, row, { gestao }));
}

export function lerItemDetrator(db, clinicId, id, { agora, gestao = false } = {}) {
  const row = db.prepare(SQL_ITENS + " AND d.id = ?").get(clinicId, id);
  if (!row) return null;
  const [ordenado] = ordenarFilaDetratores([row], agora);
  return formatarItem(db, clinicId, ordenado, { gestao });
}

export function createNpsDetratoresRouter(db, { agora = () => new Date() } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  const ehGestao = (req) => Boolean(req.clinicAccesses?.has("gestao"));

  // API7: a fila inteira (ou um status), a contagem X de Y e o nome da clínica para o modelo (ADR11).
  router.get("/detratores", (req, res) => {
    const status = req.query?.status === undefined || req.query.status === "" ? null : String(req.query.status);
    if (status && !STATUS_DETRATOR.includes(status)) {
      return res.status(400).json({ error: "Status de filtro inválido. Use novo, contatado ou resolvido.", code: "INVALID_STATUS" });
    }
    const clinicId = req.clinic.id;
    const contagem = contarDetratores(db, clinicId);
    const itens = lerFilaDetratores(db, clinicId, { agora, status, gestao: ehGestao(req) });
    return res.json({ clinicaNome: req.clinic.name || "", contagem, semContato: contagem.novos, itens });
  });

  return router;
}

export { NPS_ANOTACAO_MAX };
