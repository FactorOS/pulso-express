/**
 * NPS (PULSO-NPS-01), aba Detratores (NPS) da Recuperação: o que a tela calcula.
 * Sem dependências, para os testes de unidade transpilarem e chamarem direto.
 */

/** Modelo fixo da mensagem pronta (ADR11, RN44): o mesmo para todo detrator, sem IA. */
export const MODELO_MENSAGEM_DETRATOR =
  "Olá {paciente}, aqui é da {clinica}. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar?";

export const FUSO_CLINICA = "America/Sao_Paulo";

/** Texto inicial da mensagem: {paciente} = primeiro nome, {clinica} = clinicaNome de API7. */
export function mensagemInicial(pacientePrimeiroNome: string, clinicaNome: string): string {
  return MODELO_MENSAGEM_DETRATOR.replace("{paciente}", String(pacientePrimeiroNome || "").trim()).replace(
    "{clinica}",
    String(clinicaNome || "").trim(),
  );
}

/** Só dígitos, com o 55 do Brasil quando o número vem com DDD e sem país. */
export function telefoneInternacional(telefone: string): string {
  const d = String(telefone || "").replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return d;
}

/** Link que abre a conversa no WhatsApp com o texto (editado ou não) já escrito. Nada é enviado pelo Pulso. */
export function linkWhatsApp(telefone: string, texto: string): string {
  return `https://wa.me/${telefoneInternacional(telefone)}?text=${encodeURIComponent(texto)}`;
}

/** (11) 90000-0000 a partir de 5511900000000 ou 11900000000. */
export function formatarTelefone(telefone: string): string {
  let d = String(telefone || "").replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return telefone || "";
}

function partesNoFuso(iso: string, fuso = FUSO_CLINICA) {
  const f = new Intl.DateTimeFormat("pt-BR", {
    timeZone: fuso,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(new Date(iso))) p[x.type] = x.value;
  return p;
}

/** dd/mm/aaaa às hh:mm, no fuso da clínica. */
export function dataHoraConsulta(iso: string, fuso = FUSO_CLINICA): string {
  if (!iso) return "";
  const p = partesNoFuso(iso, fuso);
  return `${p.day}/${p.month}/${p.year} às ${p.hour}:${p.minute}`;
}

/** dd/mm hh:mm, no fuso da clínica (histórico). */
export function dataHoraCurta(iso: string, fuso = FUSO_CLINICA): string {
  if (!iso) return "";
  const p = partesNoFuso(iso, fuso);
  return `${p.day}/${p.month} ${p.hour}:${p.minute}`;
}

/** Há quanto tempo: "3 horas", "1 dia", "15 minutos". */
export function tempoDesde(iso: string, agoraMs: number): string {
  const min = Math.max(0, Math.floor((agoraMs - new Date(iso).getTime()) / 60_000));
  if (min < 60) return min === 1 ? "1 minuto" : `${min} minutos`;
  const h = Math.floor(min / 60);
  if (h < 24) return h === 1 ? "1 hora" : `${h} horas`;
  const d = Math.floor(h / 24);
  return d === 1 ? "1 dia" : `${d} dias`;
}

export interface EventoHistorico {
  tipo: string;
  de: string | null;
  para: string | null;
  usuario: string | null;
  em: string;
}

/** Texto de cada linha do histórico (R26). */
export function rotuloEvento(e: EventoHistorico, nota?: number): string {
  const por = e.usuario ? ` por ${e.usuario}` : "";
  switch (e.tipo) {
    case "enviada":
      return "Pesquisa NPS enviada pelo WhatsApp";
    case "respondida":
      return nota === undefined ? "Respondeu a pesquisa" : `Respondeu nota ${nota}`;
    case "entrou_na_fila":
      return "Entrou na fila de Detratores";
    case "contatado":
      return `Contatado${por}`;
    case "resolvido":
      return `Resolvido${por}`;
    case "reaberto":
      return `Reaberto${por}`;
    case "anotacao":
      return `Anotação salva${por}`;
    default:
      return `${e.tipo}${por}`;
  }
}

export const ROTULO_STATUS: Record<string, string> = { novo: "Novo", contatado: "Contatado", resolvido: "Resolvido" };
