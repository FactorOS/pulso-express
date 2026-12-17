import React from "react";
import type { AdminContextResponse, NpsPainel } from "../../lib/api";
import { alturaBarra, mesCurto, textoNps } from "../../lib/nps-painel";

/** T1-S03, à esquerda: NPS mês a mês, 6 barras; mês sem resposta com — e sem barra (RN22). */
export const GraficoMeses: React.FC<{ serie: NpsPainel["serie6Meses"] }> = ({ serie }) => {
  const ultimo = serie.length - 1;
  return (
    <div className="nps-card nps-card-grafico" data-nps="card-grafico">
      <h2 className="nps-card-titulo">NPS mês a mês</h2>
      <div className="nps-grafico" role="list">
        {serie.map((m, i) => (
          <div key={m.mes} className="nps-grafico-col" role="listitem" data-nps="mes" data-mes={m.mes}>
            <span className="nps-grafico-valor" data-nps="mes-valor">
              {textoNps(m.nps)}
            </span>
            {m.nps !== null && m.nps !== undefined && (
              <div
                className={`nps-grafico-barra${i === ultimo ? " nps-grafico-barra-atual" : ""}`}
                data-nps={i === ultimo ? "barra-atual" : "barra"}
                style={{ height: `${alturaBarra(m.nps)}px` }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="nps-grafico-meses">
        {serie.map((m) => (
          <span key={m.mes}>{mesCurto(m.mes)}</span>
        ))}
      </div>
    </div>
  );
};

/** T1-S03, à direita: Por profissional (Profissional | Respostas | Detratores | NPS). */
export const TabelaProfissionais: React.FC<{ linhas: NpsPainel["porProfissional"]; context: AdminContextResponse | null }> = ({ linhas, context }) => {
  const especialidade = (id: string) => context?.professionals?.find((p) => p.id === id)?.specialty || "";
  return (
    <div className="nps-card nps-card-tabela" data-nps="card-profissionais">
      <h2 className="nps-card-titulo">Por profissional</h2>
      <table className="nps-tabela">
        <thead>
          <tr>
            <th>Profissional</th>
            <th>Respostas</th>
            <th>Detratores</th>
            <th className="nps-tabela-nps">NPS</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.profissionalId} data-nps="linha-profissional">
              <td className="nps-tabela-nome">
                <b>{l.nome}</b>
                {especialidade(l.profissionalId) && <div className="nps-tabela-sub">{especialidade(l.profissionalId)}</div>}
              </td>
              <td>{l.respostas}</td>
              <td>{l.detratores}</td>
              <td className="nps-tabela-nps nps-tabela-valor" data-nps="nps-profissional">
                {textoNps(l.nps)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
