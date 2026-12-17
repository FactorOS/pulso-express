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
import { makeId } from "./db.mjs";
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

// ----------------------- Varredura (ADR12) -----------------------
/** Uma passada da varredura (o envio chega no grupo G1.2). */
export async function varrerEnvios(_db, _wa, _agora = agoraNps()) {
  return { processadas: 0 };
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

