/**
 * NPS (PULSO-NPS-01): o que as partes do NPS dividem no servidor.
 * Padrões da configuração (ADR17), faixa da nota (RN14), fuso America/Sao_Paulo (ADR4),
 * selo Atrasado em horas úteis (ADR3; D3), ordem da fila e dos Novo (ADR10; ADR19) e o
 * cancelamento das pesquisas agendadas (RN7; D2). Toda função que depende do relógio recebe
 * `agora` (Date, string ISO ou função que devolve Date), para os testes injetarem a hora.
 */
import { NPS_TEXTO_PADRAO } from "./db.mjs";

export { NPS_TEXTO_PADRAO };
export const NPS_FUSO = "America/Sao_Paulo";
export const NPS_VARIAVEIS = Object.freeze(["{paciente}", "{profissional}", "{clinica}", "{link}"]);
export const NPS_LIMITE_TEXTO = 600;
export const NPS_COMENTARIO_MAX = 1000;
export const NPS_ANOTACAO_MAX = 1000;
export const NPS_TEMPOS_ENVIO_MIN = Object.freeze([30, 120, 1440]);
export const NPS_QUEM_VE = Object.freeze(["gestao_e_profissional", "toda_equipe"]);
export const NPS_MOTIVOS_CANCELAMENTO = Object.freeze(["nps_desligado", "consulta_nao_realizada", "intervalo"]);
export const NPS_MOTIVOS_NAO_ENVIADA = Object.freeze(["sem_consentimento", "sem_telefone_valido", "whatsapp_desconectado", "falha_envio"]);

/** Padrões de uma clínica sem linha em nps_settings: NPS ligado (clínica nova; RN42; ADR17). */
export const NPS_PADROES = Object.freeze({
  ativo: true,
  tempoEnvioMin: 120,
  intervaloDias: 90,
  validadeDias: 7,
  googleAtivo: false,
  googleLink: "",
  quemVeComentarios: "gestao_e_profissional",
  textoMensagem: NPS_TEXTO_PADRAO,
  publicBaseUrl: "",
});

/** Instante atual a partir do relógio injetado. */
export function instante(agora) {
  const v = typeof agora === "function" ? agora() : agora;
  if (v === undefined || v === null) return new Date();
  const d = v instanceof Date ? new Date(v.getTime()) : new Date(v);
  if (Number.isNaN(d.getTime())) throw new Error("NPS_RELOGIO_INVALIDO");
  return d;
}

export function agoraIso(agora) {
  return instante(agora).toISOString();
}

/**
 * Configuração do NPS da clínica. Sem linha, os padrões com o NPS ligado.
 * O consentimento é sempre obrigatório e não é gravável (RN41).
 */
export function lerConfigNps(db, clinicId) {
  const row = db.prepare("SELECT * FROM nps_settings WHERE clinic_id = ?").get(clinicId);
  if (!row) {
    return { ...NPS_PADROES, consentimentoObrigatorio: true, existe: false, updatedAt: null, updatedBy: null };
  }
  return {
    ativo: row.ativo === 1,
    tempoEnvioMin: row.tempo_envio_min,
    intervaloDias: row.intervalo_dias,
    validadeDias: row.validade_dias,
    googleAtivo: row.google_ativo === 1,
    googleLink: row.google_link || "",
    quemVeComentarios: row.quem_ve_comentarios,
    textoMensagem: row.texto_mensagem,
    publicBaseUrl: row.public_base_url || "",
    consentimentoObrigatorio: true,
    existe: true,
    updatedAt: row.updated_at || null,
    updatedBy: row.updated_by || null,
  };
}

/** Faixa da nota (RN14): 9 e 10 promotor, 7 e 8 neutro, 0 a 6 detrator; fora de 0 a 10 inteiro, null. */
export function faixaDaNota(nota) {
  if (typeof nota !== "number" || !Number.isInteger(nota) || nota < 0 || nota > 10) return null;
  if (nota >= 9) return "promotor";
  if (nota >= 7) return "neutro";
  return "detrator";
}

// ------------------------------- Fuso (ADR4) -------------------------------
const DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const FORMATO = new Intl.DateTimeFormat("en-US", {
  timeZone: NPS_FUSO,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
});

/** Partes da data no fuso: ano, mes (1-12), dia, hora, minuto, segundo e diaSemana (0 = domingo). */
export function partesNoFuso(data) {
  const p = {};
  for (const { type, value } of FORMATO.formatToParts(instante(data))) p[type] = value;
  return {
    ano: Number(p.year),
    mes: Number(p.month),
    dia: Number(p.day),
    hora: Number(p.hour),
    minuto: Number(p.minute),
    segundo: Number(p.second),
    diaSemana: DIAS[p.weekday],
  };
}

function deslocamentoMs(ms) {
  const p = partesNoFuso(new Date(ms));
  return Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo) - Math.floor(ms / 1000) * 1000;
}

/** Instante (Date) da hora local do fuso; dia e mês podem transbordar (dia 32 vira o dia 1 seguinte). */
export function instanteNoFuso(ano, mes, dia, hora = 0, minuto = 0, segundo = 0) {
  const comoUtc = Date.UTC(ano, mes - 1, dia, hora, minuto, segundo);
  let t = comoUtc - deslocamentoMs(comoUtc);
  const ajuste = comoUtc - deslocamentoMs(t);
  if (ajuste !== t) t = ajuste;
  return new Date(t);
}

export function inicioDoDiaNoFuso(data) {
  const p = partesNoFuso(data);
  return instanteNoFuso(p.ano, p.mes, p.dia);
}

const dois = (n) => String(n).padStart(2, "0");
/** AAAA-MM-DD no fuso. */
export function dataNoFuso(data) {
  const p = partesNoFuso(data);
  return `${p.ano}-${dois(p.mes)}-${dois(p.dia)}`;
}
/** hh:mm no fuso. */
export function horaNoFuso(data) {
  const p = partesNoFuso(data);
  return `${dois(p.hora)}:${dois(p.minuto)}`;
}

// ------------------------ Atrasado em dias úteis (ADR3) ------------------------
/** Horas decorridas entre inicio e fim contando só o tempo de segunda a sexta no fuso (D3, sem feriados). */
export function horasUteisEntre(inicio, fim) {
  let t = instante(inicio).getTime();
  const fimMs = instante(fim).getTime();
  let total = 0;
  while (t < fimMs) {
    const p = partesNoFuso(new Date(t));
    const proxima = instanteNoFuso(p.ano, p.mes, p.dia + 1).getTime();
    if (!(proxima > t)) break;
    const ate = Math.min(proxima, fimMs);
    if (p.diaSemana >= 1 && p.diaSemana <= 5) total += ate - t;
    t = ate;
  }
  return total / 3_600_000;
}

const campo = (item, snake, camel) => item?.[snake] ?? item?.[camel] ?? null;

/** Selo Atrasado (RN28; ADR3): item Novo com mais de 24 horas úteis desde a entrada na fila. */
export function estaAtrasado(item, agora) {
  if (campo(item, "status", "status") !== "novo") return false;
  const entrou = campo(item, "entrou_em", "entrouEm");
  if (!entrou) return false;
  return horasUteisEntre(entrou, instante(agora)) > 24;
}

// --------------------------- Ordem da fila (ADR10) ---------------------------
const ms = (v) => (v ? new Date(v).getTime() : 0);

/**
 * Ordem da aba Detratores: atrasados por entrou_em crescente, Novo não atrasados por entrou_em
 * decrescente, Contatado por contatado_em decrescente e Resolvido por resolvido_em decrescente;
 * empate desfeito por id crescente. Devolve cópia com `atrasado` calculado.
 */
export function ordenarFilaDetratores(itens, agora) {
  const t = instante(agora);
  const comGrupo = (itens || []).map((item) => {
    const status = campo(item, "status", "status");
    const atrasado = estaAtrasado(item, t);
    const grupo = atrasado ? 0 : status === "novo" ? 1 : status === "contatado" ? 2 : 3;
    const chave =
      grupo === 0
        ? ms(campo(item, "entrou_em", "entrouEm"))
        : grupo === 1
          ? -ms(campo(item, "entrou_em", "entrouEm"))
          : grupo === 2
            ? -ms(campo(item, "contatado_em", "contatadoEm"))
            : -ms(campo(item, "resolvido_em", "resolvidoEm"));
    return { item: { ...item, atrasado }, grupo, chave, id: String(item.id) };
  });
  comGrupo.sort((a, b) => a.grupo - b.grupo || a.chave - b.chave || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return comGrupo.map((x) => x.item);
}

/** Só os Novo, na mesma ordem da aba (atrasados primeiro): a lista do chip do Raio-X (ADR19). */
export function ordenarNovos(itens, agora) {
  return ordenarFilaDetratores((itens || []).filter((i) => campo(i, "status", "status") === "novo"), agora);
}

// ----------------------- Cancelar agendadas (RN7; D2) -----------------------
/**
 * Cancela as pesquisas ainda agendadas da clínica (ou só a da consulta, com appointmentId).
 * Rode dentro da transação de quem chama. Devolve quantas foram canceladas.
 */
export function cancelarAgendadas(db, { clinicId, motivo, agora, appointmentId = null }) {
  if (!clinicId) throw new Error("NPS_CLINICA_OBRIGATORIA");
  if (!NPS_MOTIVOS_CANCELAMENTO.includes(motivo)) throw new Error("NPS_MOTIVO_INVALIDO");
  const quando = agoraIso(agora);
  const sql = `UPDATE nps_surveys SET status = 'cancelada', motivo = ?, cancelada_em = ?
    WHERE clinic_id = ? AND status = 'agendada'${appointmentId ? " AND appointment_id = ?" : ""}`;
  const args = [motivo, quando, clinicId];
  if (appointmentId) args.push(appointmentId);
  return Number(db.prepare(sql).run(...args).changes || 0);
}
