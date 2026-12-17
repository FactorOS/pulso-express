/**
 * NPS (PULSO-NPS-01): resumo do Raio-X do Dia (parte 6).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API6 GET /resumo-raio-x    (só gestão; itens na ordem de ordenarNovos, ADR19)
 *
 * RN27 (D9): o número do Raio-X conta TODOS os detratores com status Novo da clínica, sem janela de
 * tempo; contagem e lista saem da mesma leitura, então itens.length === detratores.novos (CA44).
 * /api/admin/overview e immediateActions não mudam (R41).
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";
import { normalizePhoneDigits } from "./db.mjs";
import { instante, instanteNoFuso, lerConfigNps, ordenarNovos, partesNoFuso } from "./nps-comum.mjs";

export const TRECHO_MAX = 120;

/** Zona do NPS (D10): −100 a 0 crítica, 1 a 49 aperfeiçoamento, 50 a 74 qualidade, 75 a 100 excelência. */
export function classificarNps(nps) {
  if (nps === null || nps === undefined || !Number.isFinite(nps)) return null;
  if (nps <= 0) return "critica";
  if (nps < 50) return "aperfeicoamento";
  if (nps < 75) return "qualidade";
  return "excelencia";
}

/** NPS = % promotores − % detratores, inteiro; sem respostas, null. */
export function calcularNps({ promotores = 0, neutros = 0, detratores = 0 } = {}) {
  const total = promotores + neutros + detratores;
  if (!total) return null;
  return Math.round(((promotores - detratores) * 100) / total);
}

/** Trecho do comentário, até 120 caracteres (com reticências quando corta). */
export function trechoDoComentario(texto, max = TRECHO_MAX) {
  const t = String(texto || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trimEnd()}…`;
}

/** Limites [inicio, fim) do mês do instante no fuso e do mês anterior, em ISO. */
export function limitesDoMes(agora) {
  const p = partesNoFuso(instante(agora));
  return {
    inicio: instanteNoFuso(p.ano, p.mes, 1).toISOString(),
    fim: instanteNoFuso(p.ano, p.mes + 1, 1).toISOString(),
    anteriorInicio: instanteNoFuso(p.ano, p.mes - 1, 1).toISOString(),
  };
}

function distribuicaoEntre(db, clinicId, inicio, fim) {
  const r = db
    .prepare(
      `SELECT
         SUM(CASE WHEN faixa = 'promotor' THEN 1 ELSE 0 END) AS promotores,
         SUM(CASE WHEN faixa = 'neutro' THEN 1 ELSE 0 END) AS neutros,
         SUM(CASE WHEN faixa = 'detrator' THEN 1 ELSE 0 END) AS detratores
       FROM nps_responses WHERE clinic_id = ? AND respondida_em >= ? AND respondida_em < ?`,
    )
    .get(clinicId, inicio, fim);
  return { promotores: Number(r?.promotores || 0), neutros: Number(r?.neutros || 0), detratores: Number(r?.detratores || 0) };
}

/** Lê os detratores Novo da clínica (sem limite e sem janela) com o que o chip mostra. */
function lerNovos(db, clinicId) {
  return db
    .prepare(
      `SELECT d.id, d.status, d.entrou_em, r.nota, r.comentario, r.respondida_em,
              COALESCE(sv.name, a.title, '') AS servico, COALESCE(pr.name, '') AS profissional,
              COALESCE(p.name, '') AS paciente, COALESCE(p.phone, '') AS telefone, COALESCE(a.starts_at, '') AS consulta_em
         FROM nps_detractors d
         JOIN nps_responses r ON r.id = d.response_id AND r.clinic_id = d.clinic_id
         JOIN nps_surveys s ON s.id = d.survey_id AND s.clinic_id = d.clinic_id
         LEFT JOIN appointments a ON a.id = s.appointment_id AND a.clinic_id = d.clinic_id
         LEFT JOIN patients p ON p.id = d.patient_id AND p.clinic_id = d.clinic_id
         LEFT JOIN services sv ON sv.id = COALESCE(r.service_id, s.service_id, a.service_id) AND sv.clinic_id = d.clinic_id
         LEFT JOIN professionals pr ON pr.id = COALESCE(r.professional_id, s.professional_id, a.professional_id) AND pr.clinic_id = d.clinic_id
        WHERE d.clinic_id = ? AND d.status = 'novo'`,
    )
    .all(clinicId);
}

/** API6: o resumo do Raio-X de uma clínica no instante `agora`. */
export function resumoRaioX(db, clinicId, agora) {
  const t = instante(agora);
  const clinica = db.prepare("SELECT name FROM clinics WHERE id = ?").get(clinicId);
  const config = lerConfigNps(db, clinicId);
  const { inicio, fim, anteriorInicio } = limitesDoMes(t);

  const distribuicao = distribuicaoEntre(db, clinicId, inicio, fim);
  const anterior = distribuicaoEntre(db, clinicId, anteriorInicio, inicio);
  const respostas = distribuicao.promotores + distribuicao.neutros + distribuicao.detratores;
  const nps = calcularNps(distribuicao);
  const npsAnterior = calcularNps(anterior);

  const novos = ordenarNovos(lerNovos(db, clinicId), t);
  const contatados = Number(
    db.prepare("SELECT COUNT(*) AS n FROM nps_detractors WHERE clinic_id = ? AND status = 'contatado'").get(clinicId)?.n || 0,
  );

  const itens = novos.map((row) => ({
    id: row.id,
    nota: Number(row.nota),
    servico: row.servico || "",
    profissional: row.profissional || "",
    trecho: trechoDoComentario(row.comentario),
    pacientePrimeiroNome: String(row.paciente || "").trim().split(/\s+/)[0] || "",
    telefone: normalizePhoneDigits(row.telefone) || "",
    respondidaEm: row.respondida_em,
    consultaEm: row.consulta_em ? new Date(row.consulta_em).toISOString() : "",
    entrouEm: row.entrou_em,
    atrasado: Boolean(row.atrasado),
  }));

  return {
    npsAtivo: Boolean(config.ativo),
    clinicaNome: clinica?.name || "",
    mes: {
      nps,
      variacao: nps === null || npsAnterior === null ? null : nps - npsAnterior,
      respostas,
      classificacao: classificarNps(nps),
      distribuicao,
    },
    detratores: { novos: itens.length, abertos: itens.length + contatados },
    itens,
  };
}

export function createNpsRaioxRouter(db, { agora = () => new Date() } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  router.get("/resumo-raio-x", (req, res) => {
    res.json(resumoRaioX(db, req.clinic.id, agora()));
  });

  return router;
}
