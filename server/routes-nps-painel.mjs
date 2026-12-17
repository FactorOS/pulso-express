/**
 * NPS (PULSO-NPS-01): painel Satisfação (NPS) e Comentários NPS (parte 4).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API4 GET /painel           (só gestão; RN30)
 *   API5 GET /comentarios      (gestão, profissional e recepção; quem_ve_comentarios no handler, ADR1)
 *
 * Períodos (D4): NPS, distribuição, série e tabela por profissional contam pela data de resposta
 * (nps_responses.respondida_em); a taxa de resposta conta pela data de envio (nps_surveys.enviada_em)
 * e as não enviadas pela data da não enviada (nps_surveys.nao_enviada_em). Intervalos meio abertos
 * [inicio, fim), em ISO UTC, com os limites de mês calculados no fuso America/Sao_Paulo (ADR4).
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";
import { instante, instanteNoFuso, lerConfigNps, partesNoFuso } from "./nps-comum.mjs";

const DIA_MS = 86_400_000;
const PERIODOS_DIAS = Object.freeze({ 7: 7, 30: 30, 90: 90 });
const ID_MAX = 80;

// ------------------------------- Cálculo (RN22, RN23) -------------------------------

/** Arredonda para o inteiro mais próximo, simétrico em torno de zero e sem -0. */
export function arredondar(x) {
  const v = x < 0 ? -Math.round(-x) : Math.round(x);
  return v === 0 ? 0 : v;
}

/**
 * RN22: NPS = (promotores − detratores) ÷ respondidas × 100, inteiro de −100 a +100.
 * Sem resposta no recorte, null (a tela mostra —, nunca 0).
 */
export function calcularNps({ promotores = 0, neutros = 0, detratores = 0 } = {}) {
  const total = promotores + neutros + detratores;
  if (!total) return null;
  return arredondar(((promotores - detratores) / total) * 100);
}

/** RN23: sem mínimo; de 1 a 9 respostas o NPS leva o aviso "poucas respostas". */
export function poucasRespostas(respostas) {
  return respostas >= 1 && respostas < 10;
}

/** Zona do NPS: crítica (−100 a 0), aperfeiçoamento (1 a 50), qualidade (51 a 75), excelência (76 a 100). */
export function classificarNps(valor) {
  if (valor === null || valor === undefined) return null;
  if (valor <= 0) return "critica";
  if (valor <= 50) return "aperfeicoamento";
  if (valor <= 75) return "qualidade";
  return "excelencia";
}

/** Percentual inteiro de parte sobre total; total 0 dá 0. */
export function percentual(parte, total) {
  return total ? arredondar((parte / total) * 100) : 0;
}

/** Variação em pontos entre o NPS do período e o do anterior; null se algum dos dois é —. */
export function variacaoNps(atual, anterior) {
  if (atual === null || anterior === null || atual === undefined || anterior === undefined) return null;
  return atual - anterior;
}

// ------------------------------- Período e filtros -------------------------------

export class ErroPainel extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/**
 * Período do painel: 7, 30 ou 90 dias corridos até agora (padrão 30), ou um mês do calendário
 * no fuso (periodo=mes&mes=AAAA-MM). O período anterior tem a mesma duração e termina onde o
 * atual começa; no mês, é o mês anterior.
 */
export function resolverPeriodo({ periodo, mes } = {}, agora) {
  const t = instante(agora);
  const p = periodo === undefined || periodo === null || periodo === "" ? "30" : String(periodo);
  if (p === "mes") {
    const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(mes || ""));
    if (!m) throw new ErroPainel(400, "INVALID_PERIOD", "Mês inválido: use AAAA-MM.");
    const ano = Number(m[1]);
    const numMes = Number(m[2]);
    const inicio = instanteNoFuso(ano, numMes, 1);
    const fim = instanteNoFuso(ano, numMes + 1, 1);
    const anteriorInicio = instanteNoFuso(ano, numMes - 1, 1);
    return { tipo: "mes", inicio, fim, anteriorInicio, anteriorFim: inicio, mesReferencia: { ano, mes: numMes } };
  }
  const dias = PERIODOS_DIAS[p];
  if (!dias || !/^\d+$/.test(p)) throw new ErroPainel(400, "INVALID_PERIOD", "Período inválido: use 7, 30, 90 ou mes.");
  // fim exclusivo 1 ms depois de agora, para a resposta deste instante entrar.
  const fim = new Date(t.getTime() + 1);
  const inicio = new Date(fim.getTime() - dias * DIA_MS);
  const anteriorInicio = new Date(inicio.getTime() - dias * DIA_MS);
  const pt = partesNoFuso(t);
  return { tipo: "dias", dias, inicio, fim, anteriorInicio, anteriorFim: inicio, mesReferencia: { ano: pt.ano, mes: pt.mes } };
}

/** Filtros opcionais de profissional e serviço (RN24): ids da própria clínica; outro id dá recorte vazio. */
export function lerFiltros(query = {}) {
  const ler = (nome) => {
    const v = query[nome];
    if (v === undefined || v === null || v === "") return null;
    const s = String(v);
    if (s.length > ID_MAX || !/^[\w.-]+$/.test(s)) throw new ErroPainel(400, "INVALID_FILTER", `Filtro ${nome} inválido.`);
    return s;
  };
  return { profissional: ler("profissional"), servico: ler("servico") };
}

/** Trecho WHERE dos filtros de profissional e serviço sobre a tabela de alias `t`. */
function sqlFiltros(t, filtros, args) {
  let sql = "";
  if (filtros.profissional) {
    sql += ` AND ${t}.professional_id = ?`;
    args.push(filtros.profissional);
  }
  if (filtros.servico) {
    sql += ` AND ${t}.service_id = ?`;
    args.push(filtros.servico);
  }
  return sql;
}

const iso = (d) => d.toISOString();
const num = (v) => Number(v || 0);

// ------------------------------- Consultas -------------------------------

/** Promotores, neutros e detratores das respostas do recorte, pela data de resposta (D4; RN24). */
export function contarFaixas(db, clinicId, inicio, fim, filtros = {}) {
  const args = [clinicId, iso(inicio), iso(fim)];
  const sql =
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN r.nota >= 9 THEN 1 ELSE 0 END) AS promotores,
            SUM(CASE WHEN r.nota BETWEEN 7 AND 8 THEN 1 ELSE 0 END) AS neutros,
            SUM(CASE WHEN r.nota <= 6 THEN 1 ELSE 0 END) AS detratores
       FROM nps_responses r
      WHERE r.clinic_id = ? AND r.respondida_em >= ? AND r.respondida_em < ?` + sqlFiltros("r", filtros, args);
  const row = db.prepare(sql).get(...args) || {};
  return { total: num(row.total), promotores: num(row.promotores), neutros: num(row.neutros), detratores: num(row.detratores) };
}

/**
 * RN25: taxa = respondidas ÷ enviadas, pelas pesquisas enviadas no período (data de envio; D4).
 * Não enviadas não entram em nenhum dos dois. RN26: a linha de não enviadas conta, por motivo,
 * as não enviadas do período (data da não enviada).
 */
export function calcularTaxa(db, clinicId, inicio, fim, filtros = {}) {
  const args = [clinicId, iso(inicio), iso(fim)];
  const sql =
    `SELECT COUNT(*) AS enviadas, COUNT(r.id) AS respondidas
       FROM nps_surveys s
       LEFT JOIN nps_responses r ON r.survey_id = s.id AND r.clinic_id = s.clinic_id
      WHERE s.clinic_id = ? AND s.enviada_em >= ? AND s.enviada_em < ?
        AND s.status IN ('enviada', 'respondida')` + sqlFiltros("s", filtros, args);
  const row = db.prepare(sql).get(...args) || {};
  const enviadas = num(row.enviadas);
  const respondidas = num(row.respondidas);

  const argsNe = [clinicId, iso(inicio), iso(fim)];
  const sqlNe =
    `SELECT s.motivo AS motivo, COUNT(*) AS n
       FROM nps_surveys s
      WHERE s.clinic_id = ? AND s.status = 'nao_enviada' AND s.nao_enviada_em >= ? AND s.nao_enviada_em < ?` +
    sqlFiltros("s", filtros, argsNe) +
    " GROUP BY s.motivo";
  const porMotivo = Object.fromEntries(db.prepare(sqlNe).all(...argsNe).map((x) => [x.motivo, num(x.n)]));
  const naoEnviadas = {
    semConsentimento: porMotivo.sem_consentimento || 0,
    semTelefoneValido: porMotivo.sem_telefone_valido || 0,
    whatsappDesconectado: porMotivo.whatsapp_desconectado || 0,
    falhaEnvio: porMotivo.falha_envio || 0,
  };
  naoEnviadas.total = naoEnviadas.semConsentimento + naoEnviadas.semTelefoneValido + naoEnviadas.whatsappDesconectado + naoEnviadas.falhaEnvio;
  return { enviadas, respondidas, pct: enviadas ? percentual(respondidas, enviadas) : null, naoEnviadas };
}

const doisDigitos = (n) => String(n).padStart(2, "0");

/**
 * Série dos 6 meses do calendário (fuso America/Sao_Paulo) que terminam no mês de referência,
 * pela data de resposta. Mês sem resposta tem nps null (—), nunca 0 (RN22).
 */
export function serieSeisMeses(db, clinicId, { ano, mes }, filtros = {}) {
  const limites = [];
  for (let i = 0; i <= 6; i++) limites.push(instanteNoFuso(ano, mes - 5 + i, 1));
  const casos = limites
    .slice(1)
    .map((_, i) => `WHEN r.respondida_em < ? THEN ${i}`)
    .join(" ");
  const args = [...limites.slice(1).map(iso), clinicId, iso(limites[0]), iso(limites[6])];
  const sql =
    `SELECT CASE ${casos} END AS faixa_mes,
            COUNT(*) AS total,
            SUM(CASE WHEN r.nota >= 9 THEN 1 ELSE 0 END) AS promotores,
            SUM(CASE WHEN r.nota BETWEEN 7 AND 8 THEN 1 ELSE 0 END) AS neutros,
            SUM(CASE WHEN r.nota <= 6 THEN 1 ELSE 0 END) AS detratores
       FROM nps_responses r
      WHERE r.clinic_id = ? AND r.respondida_em >= ? AND r.respondida_em < ?` +
    sqlFiltros("r", filtros, args) +
    " GROUP BY faixa_mes";
  const porMes = new Map(db.prepare(sql).all(...args).map((x) => [num(x.faixa_mes), x]));
  return limites.slice(0, 6).map((inicioMes, i) => {
    const p = partesNoFuso(new Date(inicioMes.getTime() + 12 * 3_600_000));
    const x = porMes.get(i);
    const contagem = x
      ? { promotores: num(x.promotores), neutros: num(x.neutros), detratores: num(x.detratores) }
      : { promotores: 0, neutros: 0, detratores: 0 };
    return { mes: `${p.ano}-${doisDigitos(p.mes)}`, nps: calcularNps(contagem), respostas: x ? num(x.total) : 0 };
  });
}

/** Tabela por profissional (RN24): respostas, detratores e NPS de cada profissional no período. */
export function tabelaPorProfissional(db, clinicId, inicio, fim, filtros = {}) {
  const args = [clinicId, iso(inicio), iso(fim)];
  const sql =
    `SELECT r.professional_id AS profissional_id,
            COALESCE(pr.name, '') AS nome,
            COUNT(*) AS total,
            SUM(CASE WHEN r.nota >= 9 THEN 1 ELSE 0 END) AS promotores,
            SUM(CASE WHEN r.nota BETWEEN 7 AND 8 THEN 1 ELSE 0 END) AS neutros,
            SUM(CASE WHEN r.nota <= 6 THEN 1 ELSE 0 END) AS detratores
       FROM nps_responses r
       LEFT JOIN professionals pr ON pr.id = r.professional_id AND pr.clinic_id = r.clinic_id
      WHERE r.clinic_id = ? AND r.respondida_em >= ? AND r.respondida_em < ? AND r.professional_id IS NOT NULL` +
    sqlFiltros("r", filtros, args) +
    " GROUP BY r.professional_id, pr.name";
  return db
    .prepare(sql)
    .all(...args)
    .map((x) => ({
      profissionalId: x.profissional_id,
      nome: x.nome,
      respostas: num(x.total),
      detratores: num(x.detratores),
      nps: calcularNps({ promotores: num(x.promotores), neutros: num(x.neutros), detratores: num(x.detratores) }),
    }))
    .sort((a, b) => b.respostas - a.respostas || a.nome.localeCompare(b.nome, "pt-BR") || (a.profissionalId < b.profissionalId ? -1 : 1));
}

/** Todos os blocos do painel numa ida (API4; ADR5). */
export function montarPainel(db, clinicId, query = {}, agora) {
  const periodo = resolverPeriodo(query, agora);
  const filtros = lerFiltros(query);
  const cfg = lerConfigNps(db, clinicId);
  const vazio = !db.prepare("SELECT 1 FROM nps_surveys WHERE clinic_id = ? LIMIT 1").get(clinicId);

  const atual = contarFaixas(db, clinicId, periodo.inicio, periodo.fim, filtros);
  const anterior = contarFaixas(db, clinicId, periodo.anteriorInicio, periodo.anteriorFim, filtros);
  const valor = calcularNps(atual);
  const valorAnterior = calcularNps(anterior);

  return {
    vazio,
    npsAtivo: Boolean(cfg.ativo),
    periodo: {
      inicio: iso(periodo.inicio),
      fim: iso(periodo.fim),
      anteriorInicio: iso(periodo.anteriorInicio),
      anteriorFim: iso(periodo.anteriorFim),
    },
    nps: {
      valor,
      variacao: variacaoNps(valor, valorAnterior),
      respostas: atual.total,
      poucasRespostas: poucasRespostas(atual.total),
      classificacao: classificarNps(valor),
    },
    distribuicao: {
      promotores: atual.promotores,
      neutros: atual.neutros,
      detratores: atual.detratores,
      pctPromotores: percentual(atual.promotores, atual.total),
      pctNeutros: percentual(atual.neutros, atual.total),
      pctDetratores: percentual(atual.detratores, atual.total),
    },
    taxa: calcularTaxa(db, clinicId, periodo.inicio, periodo.fim, filtros),
    serie6Meses: serieSeisMeses(db, clinicId, periodo.mesReferencia, filtros),
    porProfissional: tabelaPorProfissional(db, clinicId, periodo.inicio, periodo.fim, filtros),
  };
}

// ------------------------------- Rotas -------------------------------

function responderErro(res, err) {
  if (err instanceof ErroPainel) return res.status(err.status).json({ error: err.message, code: err.code });
  throw err;
}

export function createNpsPainelRouter(db, { agora = () => new Date() } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  // API4: só gestão (RN30); isAllowedByAccess já nega os demais, o handler confere de novo.
  router.get("/painel", (req, res) => {
    if (!req.clinicAccesses?.has("gestao")) {
      return res.status(403).json({ error: "Só a gestão vê o painel Satisfação (NPS).", code: "FORBIDDEN" });
    }
    try {
      return res.json(montarPainel(db, req.clinic.id, req.query || {}, agora));
    } catch (err) {
      return responderErro(res, err);
    }
  });

  return router;
}
