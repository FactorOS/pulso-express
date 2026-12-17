/**
 * NPS (PULSO-NPS-01), parte pública da pesquisa: o que o paciente alcança pelo link.
 *
 *   GET  /api/public/nps/:token           API9  dados da pesquisa e estado (RN10, RN12; ADR9; ADR15)
 *   POST /api/public/nps/:token/resposta  API10 resposta única (RN11, RN13 a RN17, RN20, RN36; ADR14; ADR15)
 *   GET  /api/public/nps/:token/google    API11 clique em Avaliar no Google (RN19; ADR16)
 *
 * O token é makeToken(18) (base64url, 24 caracteres), gerado no envio: o endereço não leva id de
 * consulta, paciente, clínica nem pesquisa (RN10). Pesquisa não enviada (agendada, cancelada,
 * não enviada) e token que o sistema não gerou respondem igual, 404 SURVEY_NOT_FOUND, sem dado.
 * A validade conta a partir do envio (D5): vale nps_surveys.expira_em, gravado no envio.
 */
import { makeId } from "./db.mjs";
import { instante, lerConfigNps, dataNoFuso, horaNoFuso, faixaDaNota, NPS_COMENTARIO_MAX } from "./nps-comum.mjs";

/** Opções rápidas fechadas por faixa, na ordem do D7 (ADR9). */
export const NPS_OPCOES = Object.freeze({
  promotor: Object.freeze([
    { codigo: "pontualidade", rotulo: "Pontualidade" },
    { codigo: "atencao_profissional", rotulo: "Atenção do profissional" },
    { codigo: "recepcao", rotulo: "Recepção" },
    { codigo: "explicacoes_claras", rotulo: "Explicações claras" },
    { codigo: "estrutura", rotulo: "Estrutura da clínica" },
  ]),
  melhorar: Object.freeze([
    { codigo: "tempo_espera", rotulo: "Tempo de espera" },
    { codigo: "atencao_profissional", rotulo: "Atenção do profissional" },
    { codigo: "recepcao", rotulo: "Recepção" },
    { codigo: "explicacoes", rotulo: "Explicações" },
    { codigo: "preco", rotulo: "Preço" },
    { codigo: "agendamento", rotulo: "Agendamento" },
  ]),
});

/** Formato do token gerado por makeToken(18). Qualquer outro formato nem chega ao banco. */
export const NPS_TOKEN_RE = /^[A-Za-z0-9_-]{24}$/;
const DIA_MS = 86_400_000;

export function primeiroNome(nome) {
  return String(nome || "").trim().split(/\s+/)[0] || "";
}

/** Pesquisa do token, com os nomes que a página mostra; null para token fora do formato ou inexistente. */
export function pesquisaPorToken(db, token) {
  if (typeof token !== "string" || !NPS_TOKEN_RE.test(token)) return null;
  return (
    db
      .prepare(
        `SELECT s.*, c.name AS clinica_nome, p.name AS paciente_nome, pr.name AS profissional_nome,
                sv.name AS servico_nome, a.starts_at AS consulta_inicio,
                COALESCE(s.professional_id, a.professional_id) AS prof_id,
                COALESCE(s.service_id, a.service_id) AS serv_id
           FROM nps_surveys s
           JOIN clinics c ON c.id = s.clinic_id
           LEFT JOIN patients p ON p.id = s.patient_id
           LEFT JOIN appointments a ON a.id = s.appointment_id
           LEFT JOIN professionals pr ON pr.id = COALESCE(s.professional_id, a.professional_id)
           LEFT JOIN services sv ON sv.id = COALESCE(s.service_id, a.service_id)
          WHERE s.token = ?
          LIMIT 1`,
      )
      .get(token) || null
  );
}

/**
 * Estado do link (RN10, RN11, RN12): invalida (token inexistente ou pesquisa não enviada),
 * respondida, encerrada (enviada e passou de expira_em) ou aberta.
 */
export function estadoDaPesquisa(survey, agora) {
  if (!survey || (survey.status !== "enviada" && survey.status !== "respondida")) return "invalida";
  if (survey.status === "respondida") return "respondida";
  const expira = survey.expira_em ? new Date(survey.expira_em).getTime() : NaN;
  if (!Number.isFinite(expira) || instante(agora).getTime() >= expira) return "encerrada";
  return "aberta";
}

/** Botão Avaliar no Google (RN19): nota 9 ou 10, pedido ligado e link do Google configurado. */
export function googleDisponivel(config, nota) {
  return Boolean(
    typeof nota === "number" && nota >= 9 && nota <= 10 && config?.googleAtivo && String(config?.googleLink || "").trim(),
  );
}

function validadeDias(survey) {
  const ini = new Date(survey.enviada_em).getTime();
  const fim = new Date(survey.expira_em).getTime();
  if (!Number.isFinite(ini) || !Number.isFinite(fim)) return null;
  return Math.max(0, Math.round((fim - ini) / DIA_MS));
}

export const ERROS_NPS = Object.freeze({
  SURVEY_NOT_FOUND: { status: 404, error: "Link inválido. Confira se o endereço está completo." },
  SURVEY_EXPIRED: { status: 410, error: "Esta pesquisa foi encerrada." },
  SURVEY_ALREADY_ANSWERED: { status: 409, error: "Esta pesquisa já foi respondida. Obrigado!" },
  INVALID_SCORE: { status: 400, error: "Escolha uma nota de 0 a 10." },
  INVALID_OPTION: { status: 400, error: "Opção inválida para esta nota." },
  INVALID_COMMENT: { status: 400, error: "Comentário inválido." },
  COMMENT_TOO_LONG: { status: 400, error: `O comentário pode ter até ${NPS_COMENTARIO_MAX} caracteres.` },
});

export function enviarErro(res, code, extra = {}) {
  const e = ERROS_NPS[code];
  return res.status(e.status).json({ error: e.error, code, ...extra });
}

/** Corpo de API9 para pesquisa aberta ou respondida. */
export function dadosDaPesquisa(db, survey, estado) {
  const config = lerConfigNps(db, survey.clinic_id);
  const corpo = {
    estado,
    pacientePrimeiroNome: primeiroNome(survey.paciente_nome),
    clinica: survey.clinica_nome || "",
    profissional: survey.profissional_nome || "",
    servico: survey.servico_nome || "",
    dataConsulta: survey.consulta_inicio ? dataNoFuso(survey.consulta_inicio) : "",
    horaConsulta: survey.consulta_inicio ? horaNoFuso(survey.consulta_inicio) : "",
    validadeDias: validadeDias(survey),
    expiraEm: survey.expira_em,
    comentarioMax: NPS_COMENTARIO_MAX,
    opcoes: { promotor: NPS_OPCOES.promotor.map((o) => ({ ...o })), melhorar: NPS_OPCOES.melhorar.map((o) => ({ ...o })) },
  };
  if (estado === "respondida") {
    const r = db.prepare("SELECT nota, faixa FROM nps_responses WHERE survey_id = ? LIMIT 1").get(survey.id);
    if (r) corpo.resposta = { nota: r.nota, faixa: r.faixa, googleDisponivel: googleDisponivel(config, r.nota) };
  }
  return corpo;
}

// ------------------------------ Resposta (API10) ------------------------------

/** Nota obrigatória, inteira, de 0 a 10 (RN13). Número JSON; texto, fração e fora da faixa são recusados. */
export function validarNota(nota) {
  return typeof nota === "number" && Number.isInteger(nota) && nota >= 0 && nota <= 10;
}

/** Opções da faixa da nota (ADR9): 9 e 10 = promotor; 0 a 8 = melhorar. */
export function opcoesDaNota(nota) {
  return nota >= 9 ? NPS_OPCOES.promotor : NPS_OPCOES.melhorar;
}

/** Lista de códigos da faixa, sem repetição, vazia permitida (ADR9). Devolve a lista ou null. */
export function validarOpcoes(nota, opcoes) {
  if (opcoes === undefined || opcoes === null) return [];
  if (!Array.isArray(opcoes)) return null;
  const validas = new Set(opcoesDaNota(nota).map((o) => o.codigo));
  const vistas = new Set();
  for (const c of opcoes) {
    if (typeof c !== "string" || !validas.has(c) || vistas.has(c)) return null;
    vistas.add(c);
  }
  return [...vistas];
}

/**
 * Comentário (RN14, RN15): opcional; mais de 1.000 caracteres é recusado (conta caracteres, não
 * unidades UTF-16, como o length do SQLite). A marcação HTML é removida antes de gravar e os
 * caracteres de controle saem: o que fica é texto, e nenhuma tela que o mostre interpreta tag.
 * Devolve { valor } (string ou null) ou { erro }.
 */
export function tratarComentario(bruto) {
  if (bruto === undefined || bruto === null) return { valor: null };
  if (typeof bruto !== "string") return { erro: "INVALID_COMMENT" };
  if (Array.from(bruto).length > NPS_COMENTARIO_MAX) return { erro: "COMMENT_TOO_LONG" };
  const valor = bruto
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<\/?[A-Za-z!?][^<>]*>/g, " ")
    .replace(/[<>]/g, (c) => (c === "<" ? "‹" : "›"))
    .replace(/[ \t]{2,}/g, " ")
    .trim();
  return { valor: valor || null };
}

/**
 * Item da fila de detratores (RN20; ADR14): só para nota de 0 a 6, status Novo, dentro da
 * transação da resposta, com os três primeiros eventos do histórico (E5): enviada (no horário do
 * envio, autor Sistema), respondida (autor Paciente) e entrou_na_fila (autor Sistema).
 * Nota de 7 a 10 não cria item (e o gatilho do banco também recusa).
 */
export function criarItemDetrator(db, survey, resposta, quando) {
  if (faixaDaNota(resposta.nota) !== "detrator") return null;
  const item = {
    id: makeId("npsd"),
    clinic_id: survey.clinic_id,
    survey_id: survey.id,
    response_id: resposta.id,
    patient_id: survey.patient_id,
    status: "novo",
    entrou_em: quando,
  };
  db.prepare(
    `INSERT INTO nps_detractors (id, clinic_id, survey_id, response_id, patient_id, status, entrou_em, updated_at)
     VALUES (?, ?, ?, ?, ?, 'novo', ?, ?)`,
  ).run(item.id, item.clinic_id, item.survey_id, item.response_id, item.patient_id, quando, quando);
  const evento = db.prepare(
    `INSERT INTO nps_detractor_events (id, clinic_id, detractor_id, tipo, de_status, para_status, user_id, user_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
  );
  const enviadaEm = survey.enviada_em && survey.enviada_em <= quando ? survey.enviada_em : quando;
  evento.run(makeId("npse"), item.clinic_id, item.id, "enviada", null, null, "Sistema", enviadaEm);
  evento.run(makeId("npse"), item.clinic_id, item.id, "respondida", null, null, "Paciente", quando);
  evento.run(makeId("npse"), item.clinic_id, item.id, "entrou_na_fila", null, "novo", "Sistema", quando);
  return item;
}

/**
 * Grava a resposta única (RN11): na mesma transação, UPDATE ... WHERE status = 'enviada' e no
 * prazo, a resposta e, para 0 a 6, o item da fila com os eventos (RN20; ADR14). Nada vai para o
 * prontuário (RN36): só nps_surveys, nps_responses, nps_detractors e nps_detractor_events.
 * Devolve { ok: true, resposta } ou { erro: código }.
 */
export function gravarResposta(db, survey, { nota, opcoes, comentario }, { agora } = {}) {
  const quando = instante(agora).toISOString();
  const faixa = faixaDaNota(nota);
  db.exec("BEGIN IMMEDIATE");
  try {
    const upd = db
      .prepare(
        `UPDATE nps_surveys SET status = 'respondida'
          WHERE id = ? AND status = 'enviada' AND julianday(expira_em) > julianday(?)`,
      )
      .run(survey.id, quando);
    if (Number(upd.changes) !== 1) {
      db.exec("ROLLBACK");
      const atual = db.prepare("SELECT status, expira_em, enviada_em FROM nps_surveys WHERE id = ?").get(survey.id);
      const estado = estadoDaPesquisa(atual, quando);
      return { erro: estado === "respondida" ? "SURVEY_ALREADY_ANSWERED" : estado === "encerrada" ? "SURVEY_EXPIRED" : "SURVEY_NOT_FOUND" };
    }
    const resposta = {
      id: makeId("npsr"),
      clinic_id: survey.clinic_id,
      survey_id: survey.id,
      patient_id: survey.patient_id,
      professional_id: survey.prof_id ?? survey.professional_id ?? null,
      service_id: survey.serv_id ?? survey.service_id ?? null,
      nota,
      faixa,
      opcoes_json: JSON.stringify(opcoes),
      comentario,
      respondida_em: quando,
    };
    db.prepare(
      `INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, professional_id, service_id, nota, faixa, opcoes_json, comentario, respondida_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      resposta.id, resposta.clinic_id, resposta.survey_id, resposta.patient_id, resposta.professional_id,
      resposta.service_id, nota, faixa, resposta.opcoes_json, comentario, quando,
    );
    const item = faixa === "detrator" ? criarItemDetrator(db, survey, resposta, quando) : null;
    db.exec("COMMIT");
    return { ok: true, resposta, item };
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* transação já encerrada */
    }
    throw err;
  }
}

/** Soma 1 em google_cliques e grava google_clicado_em no primeiro clique (ADR16). */
export function registrarCliqueGoogle(db, responseId, { agora } = {}) {
  const quando = instante(agora).toISOString();
  db.prepare(
    "UPDATE nps_responses SET google_cliques = google_cliques + 1, google_clicado_em = COALESCE(google_clicado_em, ?) WHERE id = ?",
  ).run(quando, responseId);
}

/**
 * Limitador próprio dos dois GET públicos da pesquisa (ADR15): contador por IP separado do das
 * rotas que gravam, 120 a cada 15 min (PULSO_PUBLIC_NPS_GET_MAX), 429 RATE_LIMITED.
 */
const ROTAS_NPS_GET = /^\/nps\/[^/]+(\/google)?\/?$/;
const JANELA_MS = 15 * 60 * 1000;
export function criarLimiteNpsGet() {
  const porIp = new Map();
  return (req, res, next) => {
    if (req.method !== "GET" || !ROTAS_NPS_GET.test(req.path)) return next();
    const max = Math.max(1, Number(process.env.PULSO_PUBLIC_NPS_GET_MAX) || 120);
    const agora = Date.now();
    if (porIp.size > 5000) for (const [k, v] of porIp) if (agora - v.inicio >= JANELA_MS) porIp.delete(k);
    const chave = req.ip || "?";
    let e = porIp.get(chave);
    if (!e || agora - e.inicio >= JANELA_MS) {
      e = { inicio: agora, n: 0 };
      porIp.set(chave, e);
    }
    e.n += 1;
    if (e.n > max) {
      res.set("Retry-After", String(Math.max(1, Math.ceil((e.inicio + JANELA_MS - agora) / 1000))));
      return res.status(429).json({ error: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.", code: "RATE_LIMITED" });
    }
    return next();
  };
}

/** Registra as rotas públicas da pesquisa no roteiador de /api/public. */
export function registrarRotasNpsPublicas(router, db, { agora = () => new Date() } = {}) {
  router.use(criarLimiteNpsGet());

  // API9: abrir a pesquisa pelo token (RN10, RN12).
  router.get("/nps/:token", (req, res) => {
    res.set("Cache-Control", "no-store");
    const survey = pesquisaPorToken(db, req.params.token);
    const estado = estadoDaPesquisa(survey, agora);
    if (estado === "invalida") return enviarErro(res, "SURVEY_NOT_FOUND");
    if (estado === "encerrada") return enviarErro(res, "SURVEY_EXPIRED", { estado: "encerrada", clinica: survey.clinica_nome || "" });
    return res.json(dadosDaPesquisa(db, survey, estado));
  });

  // API10: resposta única (RN11, RN13 a RN17, RN20, RN36). Passa antes pelo limitador das rotas
  // que gravam (ROTAS_QUE_GRAVAM em routes-public.mjs; RN16).
  router.post("/nps/:token/resposta", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    try {
      const survey = pesquisaPorToken(db, req.params.token);
      const estado = estadoDaPesquisa(survey, agora);
      if (estado === "invalida") return enviarErro(res, "SURVEY_NOT_FOUND");
      if (estado === "respondida") return enviarErro(res, "SURVEY_ALREADY_ANSWERED");
      if (estado === "encerrada") return enviarErro(res, "SURVEY_EXPIRED");
      const corpo = req.body && typeof req.body === "object" ? req.body : {};
      if (!validarNota(corpo.nota)) return enviarErro(res, "INVALID_SCORE");
      const opcoes = validarOpcoes(corpo.nota, corpo.opcoes);
      if (!opcoes) return enviarErro(res, "INVALID_OPTION");
      const comentario = tratarComentario(corpo.comentario);
      if (comentario.erro) return enviarErro(res, comentario.erro);
      const r = gravarResposta(db, survey, { nota: corpo.nota, opcoes, comentario: comentario.valor }, { agora });
      if (r.erro) return enviarErro(res, r.erro);
      const config = lerConfigNps(db, survey.clinic_id);
      return res.status(201).json({
        ok: true,
        faixa: r.resposta.faixa,
        pacientePrimeiroNome: primeiroNome(survey.paciente_nome),
        clinica: survey.clinica_nome || "",
        googleDisponivel: googleDisponivel(config, r.resposta.nota),
      });
    } catch (err) {
      return next(err);
    }
  });

  // API11: clique em Avaliar no Google (RN19; ADR16). Só com resposta 9 ou 10, pedido ligado e
  // link https configurado; soma o clique, grava o primeiro e redireciona (302).
  router.get("/nps/:token/google", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    try {
      const survey = pesquisaPorToken(db, req.params.token);
      if (!survey || survey.status !== "respondida") return enviarErro(res, "SURVEY_NOT_FOUND");
      const resposta = db.prepare("SELECT id, nota FROM nps_responses WHERE survey_id = ? LIMIT 1").get(survey.id);
      const config = lerConfigNps(db, survey.clinic_id);
      const link = String(config.googleLink || "").trim();
      if (!resposta || !googleDisponivel(config, resposta.nota) || !/^https:\/\/[^\s]+$/i.test(link)) {
        return enviarErro(res, "SURVEY_NOT_FOUND");
      }
      registrarCliqueGoogle(db, resposta.id, { agora });
      return res.redirect(302, link);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
