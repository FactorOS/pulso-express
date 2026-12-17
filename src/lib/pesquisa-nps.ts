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

export type FaixaNota = "promotor" | "neutro" | "detrator";

/** Faixa da nota (RN14): 9 e 10 promotor, 7 e 8 neutro, 0 a 6 detrator. */
export function faixaDaNota(nota: number): FaixaNota {
  if (!Number.isInteger(nota) || nota < 0 || nota > 10) throw new RangeError(`nota fora de 0 a 10: ${nota}`);
  if (nota >= 9) return "promotor";
  if (nota >= 7) return "neutro";
  return "detrator";
}

/** Pergunta seguinte (RN21): 9 e 10 "O que você mais gostou?"; 0 a 8 "O que podemos melhorar?". */
export function perguntaSeguinte(nota: number): string {
  return faixaDaNota(nota) === "promotor" ? "O que você mais gostou?" : "O que podemos melhorar?";
}

/** Título do cartão (T2-S04-L2): nas notas 9 e 10 vem com "Que bom!" antes da pergunta. */
export function tituloCartao(nota: number): string {
  return faixaDaNota(nota) === "promotor" ? `Que bom! ${perguntaSeguinte(nota)}` : perguntaSeguinte(nota);
}

export interface OpcaoRapida {
  codigo: string;
  rotulo: string;
}

/** Lista de opções rápidas da faixa (RN21, D7): promotor nas notas 9 e 10, melhorar de 0 a 8. */
export function opcoesDaNota(nota: number, opcoes: { promotor: OpcaoRapida[]; melhorar: OpcaoRapida[] }): OpcaoRapida[] {
  return faixaDaNota(nota) === "promotor" ? opcoes?.promotor ?? [] : opcoes?.melhorar ?? [];
}

/** Marca ou desmarca uma opção (múltipla escolha), mantendo a ordem da lista. */
export function alternarOpcao(marcadas: string[], codigo: string, lista: OpcaoRapida[]): string[] {
  const set = new Set(marcadas);
  if (set.has(codigo)) set.delete(codigo);
  else set.add(codigo);
  return lista.map((o) => o.codigo).filter((c) => set.has(c));
}

/** Ao trocar de nota, ficam só as opções que existem na lista da nova faixa. */
export function manterOpcoesDaLista(marcadas: string[], lista: OpcaoRapida[]): string[] {
  const validas = new Set(lista.map((o) => o.codigo));
  return marcadas.filter((c) => validas.has(c));
}

const milhar = (n: number) => n.toLocaleString("pt-BR");

/** Contador do comentário (CA18): "0/1.000". */
export function contadorComentario(tamanho: number, maximo: number): string {
  return `${milhar(tamanho)}/${milhar(maximo)}`;
}

/** Corpo de API10: comentário vazio não vai (opcional; CA18). */
export function corpoResposta(nota: number, opcoes: string[], comentario: string, maximo = 1000) {
  const texto = (comentario || "").slice(0, maximo);
  const corpo: { nota: number; opcoes: string[]; comentario?: string } = { nota, opcoes: [...opcoes] };
  if (texto.trim()) corpo.comentario = texto;
  return corpo;
}

export type EstadoLink = "invalido" | "encerrada" | "respondida" | "indisponivel";

/**
 * Estado da página a partir do erro de API9 ou API10 (R8, RN10, RN11, RN12):
 * 404 link inválido, 410 encerrada, 409 já respondida; o resto (429, rede) é indisponível por agora.
 */
export function estadoDoErro(status: number | undefined, codigo?: string): EstadoLink {
  if (codigo === "SURVEY_ALREADY_ANSWERED" || status === 409) return "respondida";
  if (codigo === "SURVEY_EXPIRED" || status === 410) return "encerrada";
  if (codigo === "SURVEY_NOT_FOUND" || status === 404 || status === 400) return "invalido";
  return "indisponivel";
}

/** Mensagens dos estados de link (CA26): três textos diferentes; nenhum cita clínica, paciente ou serviço. */
export const MENSAGENS_LINK: Readonly<Record<EstadoLink, { titulo: string; texto: string }>> = Object.freeze({
  invalido: {
    titulo: "Link inválido",
    texto: "Não encontramos uma pesquisa neste endereço. Confira se o link da mensagem foi aberto por inteiro.",
  },
  encerrada: {
    titulo: "Pesquisa encerrada",
    texto: "O prazo para responder esta pesquisa terminou. Obrigado pelo interesse em avaliar o atendimento.",
  },
  respondida: {
    titulo: "Pesquisa já respondida",
    texto: "Esta pesquisa já recebeu uma resposta. Cada link vale para uma resposta só. Obrigado!",
  },
  indisponivel: {
    titulo: "Pesquisa indisponível agora",
    texto: "Não conseguimos abrir a pesquisa neste momento. Tente de novo em alguns minutos.",
  },
});

export type VariacaoAgradecimento = "google" | "simples" | "contato";

/**
 * Agradecimento depois de enviar (RN18, R9): 9 e 10 com Avaliar no Google se a clínica ligou o pedido e
 * tem link (googleDisponivel de API10); 7 e 8, e 9 e 10 sem Google, simples; 0 a 6 com o aviso de contato.
 */
export function variacaoAgradecimento(nota: number, googleDisponivel: boolean): VariacaoAgradecimento {
  const faixa = faixaDaNota(nota);
  if (faixa === "detrator") return "contato";
  if (faixa === "promotor" && googleDisponivel) return "google";
  return "simples";
}

/** Aviso das notas 0 a 6, no lugar do cartão do Google (03-obrigado-google, variação de 0 a 6). */
export const AVISO_CONTATO = "Sentimos muito. A clínica vai entrar em contato com você em até 1 dia útil.";

function artigoProfissional(nome: string): string {
  const n = (nome || "").trim().toLowerCase();
  if (/^dra\.?\s/.test(n)) return "da";
  if (/^dr\.?\s/.test(n)) return "do";
  return "de";
}

/** Frase da nota (T3-S02-L4): "Sua nota {nota} e seu comentário já chegaram para a equipe da {profissional}." */
export function fraseNota(nota: number, profissional: string, comentou: boolean): { antes: string; nota: string; depois: string } {
  const prof = (profissional || "").trim();
  const equipe = prof ? `a equipe ${artigoProfissional(prof)} ${prof}` : "a equipe da clínica";
  return comentou
    ? { antes: "Sua nota ", nota: String(nota), depois: ` e seu comentário já chegaram para ${equipe}.` }
    : { antes: "Sua nota ", nota: String(nota), depois: ` já chegou para ${equipe}.` };
}

/** Título do agradecimento (T3-S02-L2). */
export function tituloAgradecimento(primeiroNome: string): string {
  const nome = (primeiroNome || "").trim();
  return nome ? `Obrigado, ${nome}!` : "Obrigado!";
}
