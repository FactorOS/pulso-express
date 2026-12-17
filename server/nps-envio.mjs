/**
 * NPS (PULSO-NPS-01): criação e envio da pesquisa de satisfação (parte 1).
 *
 *   onAppointmentStatusChanged  gancho chamado pelos três caminhos que gravam completed (ADR13):
 *                               cria a pesquisa agendada (RN1, RN2, RN3, RN9) ou cancela a agendada
 *                               quando a consulta deixa de ser realizada (ADR2).
 *   varrerEnvios                uma passada da varredura (ADR12), chamada a cada 60 s.
 *   iniciarVarreduraNps         o setInterval de 60 s, ligado no bloco isDirectRun de server/index.mjs.
 *   configurarNps               relógio injetado e falha forçada do gancho, para os testes (R36; CA6, CA7).
 */
import crypto from "node:crypto";
import { makeId, normalizePhoneDigits, safeJsonParse } from "./db.mjs";
import { origemPublica } from "./security.mjs";
import {
  cancelarAgendadas,
  instante,
  instanteNoFuso,
  lerConfigNps,
  partesNoFuso,
} from "./nps-comum.mjs";

// ----------------------- Relógio e falha forçada (testes) -----------------------
const estado = { agora: () => new Date(), falharGancho: false };

/**
 * Os caminhos de routes-admin.mjs e fila.mjs não recebem o relógio de createApp; o gancho usa
 * este. Devolve a função que restaura o anterior.
 */
export function configurarNps({ agora, falharGancho } = {}) {
  const anterior = { ...estado };
  if (typeof agora === "function") estado.agora = agora;
  if (typeof falharGancho === "boolean") estado.falharGancho = falharGancho;
  return () => {
    estado.agora = anterior.agora;
    estado.falharGancho = anterior.falharGancho;
  };
}

export function agoraNps() {
  return instante(estado.agora);
}

// ----------------------- Agendamento (RN9 e a exceção da faixa noturna) -----------------------
/** Hora local (fuso da clínica, America/Sao_Paulo) entre 21:00 e 07:59. */
export function naFaixaNoturna(data) {
  const { hora } = partesNoFuso(data);
  return hora >= 21 || hora < 8;
}

/** Próximas 08:00 no fuso a partir de um instante da faixa noturna. */
export function proximasOitoHoras(data) {
  const p = partesNoFuso(data);
  const dia = p.hora >= 21 ? p.dia + 1 : p.dia;
  return instanteNoFuso(p.ano, p.mes, dia, 8, 0, 0);
}

/** concluída_em + tempo configurado; se cair entre 21:00 e 07:59, vai às 08:00 seguintes (RN9, RN8). */
export function calcularAgendamento(concluidaEm, tempoEnvioMin) {
  const alvo = new Date(instante(concluidaEm).getTime() + Number(tempoEnvioMin) * 60_000);
  return naFaixaNoturna(alvo) ? proximasOitoHoras(alvo) : alvo;
}

/** Token do link: 24 caracteres imprevisíveis, sem nenhum id (RN10; ADR15). */
export function novoTokenNps() {
  return crypto.randomBytes(18).toString("base64url");
}

/**
 * Cria a pesquisa da consulta que acabou de ficar realizada. Só consulta completed com paciente
 * (RN1), só com o NPS ligado (RN3), no máximo uma por consulta (RN2, INSERT OR IGNORE pela chave
 * única appointment_id). Consentimento, telefone, intervalo e WhatsApp são conferidos no envio.
 * Devolve a pesquisa criada ou null.
 */
export function criarPesquisa(db, { clinicId, appointmentId, em }) {
  const quando = instante(em ?? estado.agora);
  const consulta = db
    .prepare("SELECT id, clinic_id, patient_id, professional_id, service_id, status, kind FROM appointments WHERE id = ? AND clinic_id = ?")
    .get(appointmentId, clinicId);
  if (!consulta || consulta.status !== "completed" || !consulta.patient_id || consulta.kind === "block") return null;
  const config = lerConfigNps(db, clinicId);
  if (!config.ativo) return null;
  const agendadaPara = calcularAgendamento(quando, config.tempoEnvioMin);
  const id = makeId("nps");
  const r = db
    .prepare(`
      INSERT OR IGNORE INTO nps_surveys
        (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status, concluida_em, agendada_para, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'agendada', ?, ?, ?)
    `)
    .run(
      id,
      clinicId,
      consulta.id,
      consulta.patient_id,
      consulta.professional_id || null,
      consulta.service_id || null,
      novoTokenNps(),
      quando.toISOString(),
      agendadaPara.toISOString(),
      quando.toISOString(),
    );
  if (!Number(r.changes || 0)) return null;
  return db.prepare("SELECT * FROM nps_surveys WHERE id = ?").get(id);
}

/**
 * Gancho dos três caminhos (ADR13): síncrono, sem rede, só lê appointments e grava nps_surveys.
 * para = completed vindo de outro status cria a pesquisa; de = completed para outro status cancela
 * a pesquisa ainda agendada com o motivo consulta_nao_realizada (ADR2).
 */
export function onAppointmentStatusChanged(db, { clinicId, appointmentId, de, para, em } = {}) {
  if (estado.falharGancho) throw new Error("NPS_FALHA_FORCADA");
  const quando = instante(em ?? estado.agora);
  if (para === "completed" && de !== "completed") {
    return { criada: criarPesquisa(db, { clinicId, appointmentId, em: quando }) };
  }
  if (de === "completed" && para !== "completed") {
    return { canceladas: cancelarAgendadas(db, { clinicId, motivo: "consulta_nao_realizada", agora: quando, appointmentId }) };
  }
  return {};
}

/** Chamada dos caminhos: nunca muda a resposta nem os efeitos de quem chama (R39, R47). */
export function ganchoNpsSeguro(db, dados, log = console) {
  try {
    return onAppointmentStatusChanged(db, dados);
  } catch (err) {
    log?.warn?.("[pulso] NPS: pesquisa não criada:", err?.message || err);
    return null;
  }
}

// ----------------------- Mensagem (RN43) -----------------------
/** Endereço público do link: o configurado na clínica; senão o do Pulso (security.mjs). */
export function basePublicaNps(db, config) {
  try {
    const u = new URL(String(config?.publicBaseUrl || "").trim());
    if (u.protocol === "http:" || u.protocol === "https:") return u.origin + u.pathname.replace(/\/+$/, "");
  } catch {
    // sem endereço configurado
  }
  return origemPublica(db);
}

/** Link único da pesquisa: <endereço público>/n/<token> (ADR15). */
export function linkDaPesquisa(base, token) {
  return `${String(base).replace(/\/+$/, "")}/n/${token}`;
}

/** As 4 variáveis: {paciente}, {profissional}, {clinica} e {link} (RN43). Todas as ocorrências. */
export function montarMensagem(texto, { paciente = "", profissional = "", clinica = "", link = "" } = {}) {
  const valores = { "{paciente}": paciente, "{profissional}": profissional, "{clinica}": clinica, "{link}": link };
  return String(texto || "").replace(/\{(paciente|profissional|clinica|link)\}/g, (m) => String(valores[m] ?? ""));
}

// ----------------------- Elegibilidade no envio (RN4, RN5, RN6; ADR7) -----------------------
/** Tem consentimento quando o último evento communication_whatsapp é granted (RN4). */
export function temConsentimento(db, clinicId, patientId) {
  const ultimo = db
    .prepare(`SELECT status FROM patient_consents WHERE clinic_id = ? AND patient_id = ? AND category = 'communication_whatsapp'
      ORDER BY recorded_at DESC, rowid DESC LIMIT 1`)
    .get(clinicId, patientId);
  return ultimo?.status === "granted";
}

/** Telefone válido: 10 a 15 dígitos; o número enviado é normalizePhoneDigits (ADR7). */
export function telefoneValido(phone) {
  const digitos = String(phone || "").replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 15) return null;
  return normalizePhoneDigits(digitos);
}

/** Outra pesquisa do paciente recebida (enviada_em) nos últimos N dias, respondida ou não (RN5). */
export function recebeuNoIntervalo(db, { clinicId, patientId, surveyId, agora, intervaloDias }) {
  const desde = new Date(instante(agora).getTime() - Number(intervaloDias) * 86_400_000).toISOString();
  return Boolean(
    db
      .prepare(`SELECT 1 FROM nps_surveys WHERE clinic_id = ? AND patient_id = ? AND id != ?
        AND enviada_em IS NOT NULL AND enviada_em > ? LIMIT 1`)
      .get(clinicId, patientId, surveyId, desde),
  );
}

// ----------------------- Varredura (ADR12) -----------------------
const ENVIANDO_PRESA_MS = 10 * 60_000;

function marcarNaoEnviada(db, id, motivo, quando, erro = null) {
  db.prepare(`UPDATE nps_surveys SET status = 'nao_enviada', motivo = ?, nao_enviada_em = ?, erro_envio = ?
    WHERE id = ? AND status = 'enviando'`).run(motivo, quando, erro ? String(erro).slice(0, 300) : null, id);
}

function marcarCancelada(db, id, motivo, quando) {
  db.prepare(`UPDATE nps_surveys SET status = 'cancelada', motivo = ?, cancelada_em = ? WHERE id = ? AND status = 'enviando'`)
    .run(motivo, quando, id);
}

function marcarEnviada(db, id, { quando, validadeDias, telefone, mensagemId }) {
  const expira = new Date(new Date(quando).getTime() + Number(validadeDias) * 86_400_000).toISOString();
  db.prepare(`UPDATE nps_surveys SET status = 'enviada', motivo = NULL, enviada_em = ?, expira_em = ?, telefone_destino = ?,
    wa_message_id = ? WHERE id = ? AND status = 'enviando'`).run(quando, expira, telefone, mensagemId || null, id);
}

/** Pesquisa em enviando há mais de 10 min (servidor caiu no meio): resolve sem reenviar (ADR12). */
export function resolverPresas(db, agora) {
  const quando = instante(agora);
  const limite = new Date(quando.getTime() - ENVIANDO_PRESA_MS).toISOString();
  const presas = db.prepare("SELECT * FROM nps_surveys WHERE status = 'enviando' AND reivindicada_em <= ?").all(limite);
  for (const s of presas) {
    const msgs = db
      .prepare("SELECT id, status, created_at, meta_json FROM wa_messages WHERE clinic_id = ? AND direction = 'out' AND meta_json LIKE ?")
      .all(s.clinic_id, `%${s.id}%`);
    const enviada = msgs.find((m) => m.status === "sent" && safeJsonParse(m.meta_json, {})?.nps_survey_id === s.id);
    if (enviada) {
      const config = lerConfigNps(db, s.clinic_id);
      marcarEnviada(db, s.id, { quando: enviada.created_at, validadeDias: config.validadeDias, telefone: s.telefone_destino, mensagemId: enviada.id });
    } else {
      marcarNaoEnviada(db, s.id, "falha_envio", quando.toISOString(), "Envio interrompido.");
    }
  }
  return presas.length;
}

/** Envia uma pesquisa já reivindicada (status enviando). Devolve o status final. */
async function enviarUma(db, wa, s, quando) {
  const iso = quando.toISOString();
  const config = lerConfigNps(db, s.clinic_id);
  if (!config.ativo) {
    marcarCancelada(db, s.id, "nps_desligado", iso);
    return "cancelada";
  }
  const consulta = db.prepare("SELECT status, professional_id FROM appointments WHERE id = ? AND clinic_id = ?").get(s.appointment_id, s.clinic_id);
  if (!consulta || consulta.status !== "completed") {
    marcarCancelada(db, s.id, "consulta_nao_realizada", iso);
    return "cancelada";
  }
  if (!temConsentimento(db, s.clinic_id, s.patient_id)) {
    marcarNaoEnviada(db, s.id, "sem_consentimento", iso);
    return "nao_enviada";
  }
  const paciente = db.prepare("SELECT id, name, phone FROM patients WHERE id = ? AND clinic_id = ?").get(s.patient_id, s.clinic_id);
  const telefone = telefoneValido(paciente?.phone);
  if (!telefone) {
    marcarNaoEnviada(db, s.id, "sem_telefone_valido", iso);
    return "nao_enviada";
  }
  if (recebeuNoIntervalo(db, { clinicId: s.clinic_id, patientId: s.patient_id, surveyId: s.id, agora: quando, intervaloDias: config.intervaloDias })) {
    marcarCancelada(db, s.id, "intervalo", iso);
    return "cancelada";
  }
  let conectado = false;
  try {
    conectado = wa?.getStatus?.(s.clinic_id)?.status === "connected";
  } catch {
    conectado = false;
  }
  if (!conectado) {
    marcarNaoEnviada(db, s.id, "whatsapp_desconectado", iso);
    return "nao_enviada";
  }
  const profissional = db.prepare("SELECT name FROM professionals WHERE id = ?").get(s.professional_id || consulta.professional_id);
  const clinica = db.prepare("SELECT name FROM clinics WHERE id = ?").get(s.clinic_id);
  const texto = montarMensagem(config.textoMensagem, {
    paciente: paciente.name || "",
    profissional: profissional?.name || "",
    clinica: clinica?.name || "",
    link: linkDaPesquisa(basePublicaNps(db, config), s.token),
  });
  db.prepare("UPDATE nps_surveys SET telefone_destino = ? WHERE id = ?").run(telefone, s.id);
  try {
    const contato = wa.upsertContact(s.clinic_id, { phone: telefone, name: paciente.name });
    const msg = await wa.sendText(s.clinic_id, contato.id, texto, { author: "Pulso NPS", silentHuman: true, meta: { nps_survey_id: s.id } });
    if (msg?.status === "sent") {
      marcarEnviada(db, s.id, { quando: iso, validadeDias: config.validadeDias, telefone, mensagemId: msg.id });
      return "enviada";
    }
    marcarNaoEnviada(db, s.id, "falha_envio", iso, msg?.error || "Não enviada.");
    return "nao_enviada";
  } catch (err) {
    marcarNaoEnviada(db, s.id, "falha_envio", iso, err?.message || err);
    return "nao_enviada";
  }
}

/**
 * Uma passada da varredura (ADR12). Nada sai entre 21:00 e 07:59 no fuso (RN8). Cada pesquisa
 * agendada vencida é reivindicada por UPDATE condicional (no máximo uma tentativa) e enviada
 * ou fechada com o motivo, sem nova tentativa (RN6).
 */
export async function varrerEnvios(db, wa, agora = agoraNps()) {
  const quando = instante(agora);
  const resultado = { presas: resolverPresas(db, quando), processadas: 0, enviadas: 0, naoEnviadas: 0, canceladas: 0, noturna: false };
  if (naFaixaNoturna(quando)) {
    resultado.noturna = true;
    return resultado;
  }
  const vencidas = db
    .prepare("SELECT * FROM nps_surveys WHERE status = 'agendada' AND agendada_para <= ? ORDER BY agendada_para, created_at")
    .all(quando.toISOString());
  for (const s of vencidas) {
    const r = db
      .prepare("UPDATE nps_surveys SET status = 'enviando', reivindicada_em = ? WHERE id = ? AND status = 'agendada'")
      .run(quando.toISOString(), s.id);
    if (Number(r.changes || 0) !== 1) continue;
    resultado.processadas += 1;
    const fim = await enviarUma(db, wa, s, quando);
    if (fim === "enviada") resultado.enviadas += 1;
    else if (fim === "cancelada") resultado.canceladas += 1;
    else resultado.naoEnviadas += 1;
  }
  return resultado;
}

/** Varredura a cada 60 s, iniciada no bloco isDirectRun de server/index.mjs (ADR12). */
export function iniciarVarreduraNps(db, wa, { intervaloMs = 60_000, agora = () => agoraNps(), log = console } = {}) {
  let rodando = false;
  const timer = setInterval(async () => {
    if (rodando) return;
    rodando = true;
    try {
      await varrerEnvios(db, wa, agora());
    } catch (err) {
      log?.warn?.("[pulso] Varredura do NPS:", err?.message || err);
    } finally {
      rodando = false;
    }
  }, intervaloMs);
  timer.unref?.();
  return () => clearInterval(timer);
}

