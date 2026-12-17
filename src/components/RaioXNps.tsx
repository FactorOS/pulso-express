/**
 * NPS no Raio-X do Dia (PULSO-NPS-01, tela T4): card Satisfação do mês (T4-S01, T4-S03) e linhas
 * de detrator da Fila de ação imediata (T4-S02). Dados de GET /api/admin/nps/resumo-raio-x (API6).
 * Componentes puros: o AdminDashboard busca o resumo e decide quando mostrar.
 */
import React from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { NpsClassificacao, NpsResumoRaioX } from "../lib/api";

export type NpsItemRaioX = NpsResumoRaioX["itens"][number];

/** Zona do D10, no texto do card. */
export const ZONA_NPS: Record<NpsClassificacao, string> = {
  critica: "zona crítica",
  aperfeicoamento: "zona de aperfeiçoamento",
  qualidade: "zona de qualidade",
  excelencia: "zona de excelência",
};

/** Percentuais inteiros da distribuição (0 quando não há respostas). */
export function percentuais(d: { promotores: number; neutros: number; detratores: number }) {
  const total = d.promotores + d.neutros + d.detratores;
  if (!total) return { promotores: 0, neutros: 0, detratores: 0 };
  return {
    promotores: Math.round((d.promotores * 100) / total),
    neutros: Math.round((d.neutros * 100) / total),
    detratores: Math.round((d.detratores * 100) / total),
  };
}

export function formatarVariacao(v: number | null): string | null {
  if (v === null || v === undefined) return null;
  if (v > 0) return `+${v}`;
  if (v < 0) return `−${Math.abs(v)}`;
  return "0";
}

const FUSO = "America/Sao_Paulo";
const dataFuso = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const horaFuso = (d: Date) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);

/** "hoje, 09:12", "ontem, 18:10" ou "12/12, 14:30", no fuso de São Paulo, a partir de respondidaEm. */
export function quandoRespondeu(respondidaEm: string, agora: Date = new Date()): string {
  const d = new Date(respondidaEm);
  if (Number.isNaN(d.getTime())) return "";
  const hoje = dataFuso(agora);
  const ontem = dataFuso(new Date(agora.getTime() - 86_400_000));
  const dia = dataFuso(d);
  const hora = horaFuso(d);
  if (dia === hoje) return `hoje, ${hora}`;
  if (dia === ontem) return `ontem, ${hora}`;
  const [, mes, dd] = dia.split("-");
  return `${dd}/${mes}, ${hora}`;
}

export function linkWhatsApp(telefone: string): string {
  const digitos = String(telefone || "").replace(/\D/g, "");
  return digitos ? `https://wa.me/${digitos}` : "";
}

export const SatisfacaoMesCard: React.FC<{
  resumo: NpsResumoRaioX;
  onAbrirPainel: () => void;
  onVerRecuperacao: () => void;
}> = ({ resumo, onAbrirPainel, onVerRecuperacao }) => {
  const { mes, detratores } = resumo;
  const pct = percentuais(mes.distribuicao);
  const variacao = formatarVariacao(mes.variacao);
  const temRespostas = mes.respostas > 0 && mes.nps !== null;
  return (
    <section className="bento-card raiox-nps-card" aria-label="Satisfação do mês" data-testid="raiox-nps-card">
      <div className="bento-card-head">
        <h2 className="bento-card-title">Satisfação do mês</h2>
        <span className="raiox-nps-respostas">
          {mes.respostas} {mes.respostas === 1 ? "resposta" : "respostas"}
        </span>
      </div>

      <div className="raiox-nps-bloco">
        <div className="raiox-nps-big">
          <span className="raiox-nps-valor" data-testid="raiox-nps-valor">
            {temRespostas ? mes.nps : "—"}
          </span>
          {temRespostas && variacao !== null && (
            <span className={`raiox-nps-delta${(mes.variacao ?? 0) < 0 ? " is-neg" : ""}`} data-testid="raiox-nps-variacao">
              {variacao} vs. mês anterior
            </span>
          )}
        </div>
        <div className="raiox-nps-zona" data-testid="raiox-nps-zona">
          {temRespostas && mes.classificacao ? `NPS · ${ZONA_NPS[mes.classificacao]}` : "NPS"}
        </div>
      </div>

      <div className="raiox-nps-bloco">
        <div
          className="raiox-nps-dist"
          role="img"
          aria-label={`Promotores ${pct.promotores}%, neutros ${pct.neutros}%, detratores ${pct.detratores}%`}
        >
          {temRespostas ? (
            <>
              <span className="is-promotor" style={{ width: `${pct.promotores}%` }} />
              <span className="is-neutro" style={{ width: `${pct.neutros}%` }} />
              <span className="is-detrator" style={{ width: `${pct.detratores}%` }} />
            </>
          ) : null}
        </div>
        <div className="raiox-nps-leg" data-testid="raiox-nps-legenda">
          <span>
            <b className="is-promotor">{pct.promotores}%</b> promotores
          </span>
          <span>
            <b className="is-neutro">{pct.neutros}%</b> neutros
          </span>
          <span>
            <b className="is-detrator">{pct.detratores}%</b> detratores
          </span>
        </div>
      </div>

      <div className="raiox-nps-alerta" data-testid="raiox-nps-alerta">
        <span className="raiox-nps-alerta-n">{detratores.novos}</span>
        <div className="raiox-nps-alerta-tx">
          {detratores.novos} {detratores.novos === 1 ? "detrator aguardando contato" : "detratores aguardando contato"}
          <span>Nota 0–6 aguardando contato</span>
        </div>
      </div>

      <div className="raiox-nps-acts">
        <a
          href="/admin/nps"
          className="raiox-nps-link"
          onClick={(e) => {
            e.preventDefault();
            onAbrirPainel();
          }}
        >
          Abrir painel NPS <ArrowUpRight size={14} strokeWidth={2} />
        </a>
        <button type="button" className="raiox-nps-btn" onClick={onVerRecuperacao}>
          Ver na Recuperação
        </button>
      </div>
    </section>
  );
};

export const LinhaDetrator: React.FC<{ item: NpsItemRaioX; agora?: Date }> = ({ item, agora }) => {
  const wa = linkWhatsApp(item.telefone);
  const partes = [`Nota ${item.nota}`, item.servico].filter(Boolean).join(" · ");
  return (
    <div className="bento-action-row raiox-nps-row" data-testid="raiox-nps-linha" data-id={item.id}>
      <span className="raiox-nps-score" aria-label={`Nota ${item.nota}`}>
        {item.nota}
      </span>
      <div className="bento-row-body">
        <div className="bento-row-title">{item.pacientePrimeiroNome}</div>
        <div className="bento-row-sub">
          {partes}
          {item.trecho ? (
            <>
              {" · "}
              <span className="raiox-nps-trecho">“{item.trecho}”</span>
            </>
          ) : null}
        </div>
      </div>
      <div className="bento-row-val raiox-nps-val">
        <strong>Detrator</strong>
        <span>respondeu {quandoRespondeu(item.respondidaEm, agora)}</span>
      </div>
      <div className="bento-row-cta">
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="bento-mini-pill">
            <MessageCircle size={12} /> WhatsApp
          </a>
        )}
      </div>
    </div>
  );
};

export const ListaDetratores: React.FC<{ itens: NpsItemRaioX[]; agora?: Date }> = ({ itens, agora }) => (
  <div className="raiox-nps-lista" data-testid="raiox-nps-lista">
    {itens.map((item) => (
      <LinhaDetrator key={item.id} item={item} agora={agora} />
    ))}
    {itens.length === 0 && <div className="bento-empty">Nenhuma pendência nesta fila agora.</div>}
  </div>
);
