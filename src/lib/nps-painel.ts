/**
 * Painel Satisfação (NPS), tela T1 (PULSO-NPS-01, parte 8): o que a tela formata a partir de API4 e API5.
 * O cálculo do NPS, dos períodos e dos agregados é do servidor (parte 4, RN22 a RN26); aqui só se mostra.
 */
import type { NpsClassificacao, NpsFaixa, NpsPainel, NpsPainelQuery } from "./api";

export const FUSO_CLINICA = "America/Sao_Paulo";

/** D10: a classificação do card de NPS por zona. */
export const ROTULO_CLASSIFICACAO: Record<NpsClassificacao, string> = {
  critica: "Zona crítica",
  aperfeicoamento: "Zona de aperfeiçoamento",
  qualidade: "Zona de qualidade",
  excelencia: "Zona de excelência",
};

/** D10: −100 a 0 crítica; 1 a 49 aperfeiçoamento; 50 a 74 qualidade; 75 a 100 excelência. */
export function classificar(valor: number | null | undefined): NpsClassificacao | null {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return null;
  if (valor <= 0) return "critica";
  if (valor < 50) return "aperfeicoamento";
  if (valor < 75) return "qualidade";
  return "excelencia";
}

/** RN22: sem resposta no recorte, aparece — e nunca 0. */
export function textoNps(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return "—";
  return valor < 0 ? `−${Math.abs(valor)}` : String(valor);
}

/** Variação contra o período anterior equivalente (RN24): "+6 vs. mês anterior" ou "vs. período anterior". */
export function textoVariacao(variacao: number | null | undefined, periodo: string): string | null {
  if (variacao === null || variacao === undefined || Number.isNaN(variacao)) return null;
  const sinal = variacao > 0 ? `+${variacao}` : variacao < 0 ? `−${Math.abs(variacao)}` : "0";
  return `${sinal} vs. ${periodo.startsWith("mes") ? "mês anterior" : "período anterior"}`;
}

/** Percentual inteiro de parte ÷ total; total 0 não tem percentual. */
export function percentual(parte: number, total: number): number | null {
  if (!total || total <= 0) return null;
  return Math.round((parte / total) * 100);
}

export function textoPct(p: number | null): string {
  return p === null ? "—" : `${p}%`;
}

/** Larguras da barra de distribuição, proporcionais às contagens (em % com decimais). */
export function larguras(d: NpsPainel["distribuicao"]): { promotores: number; neutros: number; detratores: number } {
  const total = d.promotores + d.neutros + d.detratores;
  if (!total) return { promotores: 0, neutros: 0, detratores: 0 };
  return {
    promotores: (d.promotores / total) * 100,
    neutros: (d.neutros / total) * 100,
    detratores: (d.detratores / total) * 100,
  };
}

/** R14: a linha de não enviadas por motivo, só com os motivos que têm pesquisa. */
export function textoNaoEnviadas(n: NpsPainel["taxa"]["naoEnviadas"] | undefined): string | null {
  if (!n || !n.total) return null;
  const partes: string[] = [];
  if (n.semConsentimento) partes.push(`${n.semConsentimento} sem consentimento`);
  if (n.semTelefoneValido) partes.push(`${n.semTelefoneValido} sem telefone válido`);
  if (n.whatsappDesconectado) partes.push(`${n.whatsappDesconectado} WhatsApp desconectado`);
  if (n.falhaEnvio) partes.push(`${n.falhaEnvio} falha no envio`);
  return `Não enviadas: ${n.total}${partes.length ? ` (${partes.join(", ")})` : ""}`;
}

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** AAAA-MM do instante no fuso da clínica. */
export function mesDe(data: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO_CLINICA, year: "numeric", month: "2-digit" }).formatToParts(data);
  const y = p.find((x) => x.type === "year")?.value ?? "1970";
  const m = p.find((x) => x.type === "month")?.value ?? "01";
  return `${y}-${m}`;
}

export function deslocarMes(mes: string, n: number): string {
  const [y, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export function nomeMes(mes: string): string {
  const [y, m] = mes.split("-").map(Number);
  return `${MESES[m - 1] ?? mes} de ${y}`;
}

export function mesCurto(mes: string): string {
  const m = Number(mes.split("-")[1]);
  return (MESES[m - 1] ?? mes).slice(0, 3);
}

/** Opções do filtro Período: 7, 30 (padrão) ou 90 dias, ou um dos 6 últimos meses (D4). */
export function opcoesPeriodo(agora: Date = new Date()): Array<{ valor: string; rotulo: string }> {
  const atual = mesDe(agora);
  const meses = Array.from({ length: 6 }, (_, i) => deslocarMes(atual, -i));
  return [
    { valor: "7", rotulo: "Últimos 7 dias" },
    { valor: "30", rotulo: "Últimos 30 dias" },
    { valor: "90", rotulo: "Últimos 90 dias" },
    ...meses.map((m) => ({ valor: `mes:${m}`, rotulo: nomeMes(m) })),
  ];
}

export const PERIODO_PADRAO = "30";

/** Query de API4 a partir dos três filtros da tela. */
export function montarQuery(periodo: string, profissional: string, servico: string): NpsPainelQuery {
  const q: NpsPainelQuery = periodo.startsWith("mes:")
    ? { periodo: "mes", mes: periodo.slice(4) }
    : { periodo: (["7", "30", "90"].includes(periodo) ? periodo : PERIODO_PADRAO) as NpsPainelQuery["periodo"] };
  if (profissional) q.profissional = profissional;
  if (servico) q.servico = servico;
  return q;
}

export const ROTULO_FAIXA: Record<NpsFaixa, string> = { promotor: "Promotor", neutro: "Neutro", detrator: "Detrator" };

/** Faixa pela nota (0–6 detrator, 7–8 neutro, 9–10 promotor), para quando a API não mandar a faixa. */
export function faixaDaNota(nota: number): NpsFaixa {
  return nota >= 9 ? "promotor" : nota >= 7 ? "neutro" : "detrator";
}

/** Altura da barra do gráfico mês a mês: −100 a +100 em até 140 px, mínimo 6 px para o mês com resposta. */
export function alturaBarra(nps: number): number {
  const v = Math.max(-100, Math.min(100, nps));
  return Math.max(6, Math.round(((v + 100) / 200) * 140));
}

function diaHora(data: Date): { dia: string; hora: string } {
  const p = new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO_CLINICA,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(data);
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { dia: `${v("year")}-${v("month")}-${v("day")}`, hora: `${v("hour")}:${v("minute")}` };
}

/** Data da resposta no fuso da clínica: "hoje, 11:42", "ontem, 18:10" ou "12/12, 09:30" (T1-S04-L5). */
export function dataComentario(iso: string, agora: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const r = diaHora(d);
  const hoje = diaHora(agora).dia;
  const ontem = diaHora(new Date(agora.getTime() - 86400000)).dia;
  if (r.dia === hoje) return `hoje, ${r.hora}`;
  if (r.dia === ontem) return `ontem, ${r.hora}`;
  const [y, m, dd] = r.dia.split("-");
  // Data com o ano (dd/mm/aaaa), como o CA39 escreve: 10/12/2026.
  return `${dd}/${m}/${y}, ${r.hora}`;
}

/** Query de API5 com os mesmos filtros do painel (período, profissional, serviço). */
export function baseComentarios(q: NpsPainelQuery): { periodo: string; mes?: string; profissional?: string; servico?: string } {
  const b: { periodo: string; mes?: string; profissional?: string; servico?: string } = { periodo: q.periodo };
  if (q.mes) b.mes = q.mes;
  if (q.profissional) b.profissional = q.profissional;
  if (q.servico) b.servico = q.servico;
  return b;
}
