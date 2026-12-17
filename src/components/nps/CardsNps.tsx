import React from "react";
import type { AdminContextResponse, NpsPainel } from "../../lib/api";
import {
  classificar,
  larguras,
  opcoesPeriodo,
  percentual,
  ROTULO_CLASSIFICACAO,
  textoNaoEnviadas,
  textoNps,
  textoPct,
  textoVariacao,
} from "../../lib/nps-painel";

/** T1-S01: título, subtítulo e os filtros Período, Profissional e Serviço. */
export const CabecalhoNps: React.FC<{
  context: AdminContextResponse | null;
  periodo: string;
  profissional: string;
  servico: string;
  mostrarFiltros?: boolean;
  agora?: Date;
  onPeriodo?: (v: string) => void;
  onProfissional?: (v: string) => void;
  onServico?: (v: string) => void;
}> = ({ context, periodo, profissional, servico, mostrarFiltros = true, agora, onPeriodo, onProfissional, onServico }) => {
  const profissionais = context?.professionals ?? [];
  const servicos = context?.services ?? [];
  return (
    <header className="nps-cabecalho">
      <div>
        <h1 id="nps-titulo" className="nps-titulo">Satisfação (NPS)</h1>
        <p className="nps-subtitulo">Pesquisa enviada pelo WhatsApp depois de cada consulta realizada.</p>
      </div>
      {mostrarFiltros && (
        <div className="nps-filtros">
          <label className="nps-filtro">
            Período
            <select value={periodo} onChange={(e) => onPeriodo?.(e.target.value)}>
              {opcoesPeriodo(agora).map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.rotulo}
                </option>
              ))}
            </select>
          </label>
          <label className="nps-filtro">
            Profissional
            <select value={profissional} onChange={(e) => onProfissional?.(e.target.value)}>
              <option value="">Todos ({profissionais.length})</option>
              {profissionais.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="nps-filtro">
            Serviço
            <select value={servico} onChange={(e) => onServico?.(e.target.value)}>
              <option value="">Todos</option>
              {servicos.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </header>
  );
};

/** T1-S02: card NPS do período, distribuição e taxa de resposta (CA30). */
export const CardsNps: React.FC<{ painel: NpsPainel; periodo: string }> = ({ painel, periodo }) => {
  const { nps, distribuicao: d, taxa } = painel;
  const classe = nps.classificacao ?? classificar(nps.valor);
  const variacao = textoVariacao(nps.variacao, periodo);
  const linha = [classe ? ROTULO_CLASSIFICACAO[classe] : null, variacao].filter(Boolean).join(" · ");
  const total = d.promotores + d.neutros + d.detratores;
  const w = larguras(d);
  const naoEnviadas = textoNaoEnviadas(taxa.naoEnviadas);
  return (
    <section className="nps-faixa-cards" aria-label="Resumo do NPS">
      <div className="nps-card nps-card-destaque" data-nps="card-nps">
        <div className="nps-card-rotulo">NPS do período</div>
        <div className="nps-numero" data-nps="valor">
          {textoNps(nps.valor)}
        </div>
        {linha && <div className="nps-card-linha">{linha}</div>}
        {nps.poucasRespostas && (
          <div className="nps-aviso" data-nps="poucas-respostas">
            poucas respostas
          </div>
        )}
      </div>

      <div className="nps-card nps-card-distribuicao" data-nps="card-distribuicao">
        <div className="nps-card-rotulo">Distribuição das {total} respostas</div>
        <div className="nps-barra" role="img" aria-label={`Promotores ${textoPct(percentual(d.promotores, total))}, neutros ${textoPct(percentual(d.neutros, total))}, detratores ${textoPct(percentual(d.detratores, total))}`}>
          {w.promotores > 0 && <div className="nps-seg nps-seg-promotor" data-nps="seg-promotor" style={{ width: `${w.promotores}%` }} />}
          {w.neutros > 0 && <div className="nps-seg nps-seg-neutro" data-nps="seg-neutro" style={{ width: `${w.neutros}%` }} />}
          {w.detratores > 0 && <div className="nps-seg nps-seg-detrator" data-nps="seg-detrator" style={{ width: `${w.detratores}%` }} />}
        </div>
        <div className="nps-legenda">
          <span>
            <b className="nps-pct-promotor" data-nps="pct-promotores">{textoPct(percentual(d.promotores, total))}</b> Promotores (9–10)
          </span>
          <span>
            <b className="nps-pct-neutro" data-nps="pct-neutros">{textoPct(percentual(d.neutros, total))}</b> Neutros (7–8)
          </span>
          <span>
            <b className="nps-pct-detrator" data-nps="pct-detratores">{textoPct(percentual(d.detratores, total))}</b> Detratores (0–6)
          </span>
        </div>
      </div>

      <div className="nps-card nps-card-taxa" data-nps="card-taxa">
        <div className="nps-card-rotulo">Taxa de resposta</div>
        <div className="nps-taxa" data-nps="taxa">
          {textoPct(percentual(taxa.respondidas, taxa.enviadas))}
        </div>
        <div className="nps-card-sub" data-nps="taxa-detalhe">
          {taxa.respondidas} de {taxa.enviadas} pesquisas enviadas
        </div>
        {naoEnviadas && (
          <div className="nps-card-sub nps-nao-enviadas" data-nps="nao-enviadas">
            {naoEnviadas}
          </div>
        )}
      </div>
    </section>
  );
};
