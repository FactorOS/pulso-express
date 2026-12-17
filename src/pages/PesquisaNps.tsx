import React, { useEffect, useState } from "react";
import { api, type NpsPesquisaPublica } from "../lib/api";
import {
  NOTAS,
  iniciaisClinica,
  linhaConsulta,
  nomeAcessivelNota,
  perguntaPrincipal,
} from "../lib/pesquisa-nps";
import "../styles/pesquisa-nps.css";

/**
 * Pesquisa de satisfação do paciente, rota pública /n/:token (PULSO-NPS-01, telas T2 e T3).
 * Sem login: os dados vêm de API9 pelo token.
 */

type Carga = { tipo: "carregando" } | { tipo: "aberta"; pesquisa: NpsPesquisaPublica };

const Cabecalho: React.FC<{ clinica: string; subtitulo: string }> = ({ clinica, subtitulo }) => (
  <header className="pnps-cabecalho">
    <span className="pnps-selo" aria-hidden="true">
      {iniciaisClinica(clinica)}
    </span>
    <div className="pnps-cabecalho-texto">
      <div className="pnps-clinica">{clinica}</div>
      <div className="pnps-subtitulo">{subtitulo}</div>
    </div>
  </header>
);

export const PesquisaNps: React.FC<{ token: string }> = ({ token }) => {
  const [carga, setCarga] = useState<Carga>({ tipo: "carregando" });
  const [nota, setNota] = useState<number | null>(null);

  useEffect(() => {
    let vivo = true;
    document.title = "Pesquisa de satisfação";
    api.nps
      .publica(token)
      .then((pesquisa) => {
        if (vivo) setCarga({ tipo: "aberta", pesquisa });
      })
      .catch(() => {
        /* estados de link: G7.3 */
      });
    return () => {
      vivo = false;
    };
  }, [token]);

  if (carga.tipo === "carregando") {
    return (
      <div className="pnps-pagina">
        <main className="pnps-conteudo pnps-carregando" aria-busy="true">
          Carregando a pesquisa…
        </main>
      </div>
    );
  }

  const p = carga.pesquisa;
  return (
    <div className="pnps-pagina">
      <Cabecalho clinica={p.clinica} subtitulo="Pesquisa rápida · leva 20 segundos" />
      <main className="pnps-conteudo">
        <div className="pnps-consulta">{linhaConsulta(p.dataConsulta, p.servico)}</div>
        <fieldset className="pnps-notas">
          <legend className="pnps-legenda">
            <h1 className="pnps-pergunta">{perguntaPrincipal(p.pacientePrimeiroNome)}</h1>
          </legend>
          <div className="pnps-grade">
            {NOTAS.map((n) => (
              <button
                key={n}
                type="button"
                className="pnps-nota"
                aria-label={nomeAcessivelNota(n)}
                aria-pressed={nota === n}
                onClick={() => setNota(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="pnps-escala" aria-hidden="true">
            <span>0 · Nada provável</span>
            <span>10 · Com certeza</span>
          </div>
        </fieldset>
      </main>
    </div>
  );
};
