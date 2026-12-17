/* ==========================================================================
   Pulso — Pesquisa de satisfação do paciente (PULSO-NPS-01, telas T2 e T3)
   Regras de apresentação da página pública /n/:token, sem React, para testar
   no Node (scripts/nps-tests/parte-7-pesquisa.mjs).
   ========================================================================== */

/** As 11 notas, na ordem do DOM e do foco (CA16, ADR23). */
export const NOTAS: readonly number[] = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

/** Nome acessível de cada botão de nota (T2-S03-L7): "Nota N de 10". */
export function nomeAcessivelNota(nota: number): string {
  return `Nota ${nota} de 10`;
}

/** Linha da consulta (T2-S02-L1): "Consulta de dd/mm/aaaa · serviço", com a data de appointments.starts_at. */
export function formatarDataConsulta(dataConsulta: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dataConsulta || ""));
  if (!m) return "";
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function linhaConsulta(dataConsulta: string, servico: string): string {
  const data = formatarDataConsulta(dataConsulta);
  const partes = [data ? `Consulta de ${data}` : "Consulta", (servico || "").trim()].filter(Boolean);
  return partes.join(" · ");
}

/** Pergunta principal (T2-S02-L3, CA15). */
export function perguntaPrincipal(primeiroNome: string): string {
  const nome = (primeiroNome || "").trim();
  const pergunta = "de 0 a 10, quanto você recomendaria a clínica a um amigo?";
  return nome ? `${nome}, ${pergunta}` : `De 0 a 10, quanto você recomendaria a clínica a um amigo?`;
}

const TITULOS = new Set(["dr", "dra", "dr.", "dra.", "sr", "sra", "sr.", "sra."]);
const LIGACOES = new Set(["de", "da", "do", "das", "dos", "e", "&", "·", "-", "|"]);

/** Iniciais do selo do cabeçalho (T2-S01-L2): "Dra. Helena Vilar · Clínica Médica" → "HV". */
export function iniciaisClinica(nome: string): string {
  const palavras = String(nome || "")
    .split(/\s+/)
    .map((p) => p.trim())
    .filter((p) => p && !TITULOS.has(p.toLowerCase()) && !LIGACOES.has(p.toLowerCase()))
    .filter((p) => /\p{L}|\d/u.test(p));
  const letras = palavras.slice(0, 2).map((p) => (p.match(/[\p{L}\d]/u) || [""])[0].toUpperCase());
  return letras.join("") || "P";
}

/** Rodapé (T2-S05-L4): "... expira em {N} dias.", com N = validadeDias de API9. */
export function textoRodape(validadeDias: number): string {
  const n = Math.max(1, Math.round(Number(validadeDias) || 0));
  return `Sua resposta vai só para a clínica. Este link vale para uma resposta e expira em ${n} ${n === 1 ? "dia" : "dias"}.`;
}
