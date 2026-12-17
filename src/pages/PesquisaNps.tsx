import React, { useEffect, useState } from "react";
import { api, type NpsPesquisaPublica, type NpsRespostaResultado } from "../lib/api";
import {
  NOTAS,
  alternarOpcao,
  contadorComentario,
  corpoResposta,
  iniciaisClinica,
  linhaConsulta,
  manterOpcoesDaLista,
  nomeAcessivelNota,
  opcoesDaNota,
  perguntaPrincipal,
  textoRodape,
  tituloCartao,
} from "../lib/pesquisa-nps";
import "../styles/pesquisa-nps.css";

/**
 * Pesquisa de satisfação do paciente, rota pública /n/:token (PULSO-NPS-01, telas T2 e T3).
 * Sem login: os dados vêm de API9 pelo token.
 */

type Carga =
  | { tipo: "carregando" }
  | { tipo: "aberta"; pesquisa: NpsPesquisaPublica }
  | { tipo: "enviada"; pesquisa: NpsPesquisaPublica; nota: number; comentou: boolean; resultado: NpsRespostaResultado };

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
  const [opcoes, setOpcoes] = useState<string[]>([]);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");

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

  if (carga.tipo === "enviada") {
    return (
      <div className="pnps-pagina">
        <Cabecalho clinica={carga.resultado.clinica || p.clinica} subtitulo="Pesquisa enviada" />
        <main className="pnps-conteudo">
          <h1 className="pnps-pergunta">Obrigado, {carga.resultado.pacientePrimeiroNome || p.pacientePrimeiroNome}!</h1>
        </main>
      </div>
    );
  }

  const maximo = p.comentarioMax || 1000;
  const lista = nota === null ? [] : opcoesDaNota(nota, p.opcoes);

  const escolherNota = (n: number) => {
    setNota(n);
    setOpcoes((atuais) => manterOpcoesDaLista(atuais, opcoesDaNota(n, p.opcoes)));
    setErroEnvio("");
  };

  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (nota === null || enviando) return;
    setEnviando(true);
    setErroEnvio("");
    const corpo = corpoResposta(nota, opcoes, comentario, maximo);
    try {
      const resultado = await api.nps.responder(token, corpo);
      setCarga({ tipo: "enviada", pesquisa: p, nota, comentou: !!corpo.comentario, resultado });
    } catch {
      setErroEnvio("Não foi possível enviar agora. Confira a conexão e tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pnps-pagina">
      <Cabecalho clinica={p.clinica} subtitulo="Pesquisa rápida · leva 20 segundos" />
      <form className="pnps-conteudo" onSubmit={enviar} noValidate>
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
                onClick={() => escolherNota(n)}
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

        {nota !== null ? (
          <section className="pnps-cartao" aria-labelledby="pnps-cartao-titulo" aria-live="polite">
            <h2 id="pnps-cartao-titulo" className="pnps-cartao-titulo">
              {tituloCartao(nota)}
            </h2>
            <div className="pnps-opcoes" role="group" aria-labelledby="pnps-cartao-titulo">
              {lista.map((o) => (
                <button
                  key={o.codigo}
                  type="button"
                  className="pnps-opcao"
                  aria-pressed={opcoes.includes(o.codigo)}
                  onClick={() => setOpcoes((atuais) => alternarOpcao(atuais, o.codigo, lista))}
                >
                  {o.rotulo}
                </button>
              ))}
            </div>
            <label className="pnps-comentario">
              <span className="pnps-comentario-topo">
                <span>Comentário (opcional)</span>
                <span className="pnps-contador" aria-live="polite">
                  {contadorComentario(comentario.length, maximo)}
                </span>
              </span>
              <textarea
                rows={3}
                maxLength={maximo}
                value={comentario}
                onChange={(e) => setComentario(e.target.value.slice(0, maximo))}
                aria-describedby="pnps-limite"
              />
              <span id="pnps-limite" className="pnps-oculto">
                Até {maximo.toLocaleString("pt-BR")} caracteres.
              </span>
            </label>
          </section>
        ) : null}

        <div className="pnps-pe">
          {erroEnvio ? (
            <p className="pnps-erro" role="alert">
              {erroEnvio}
            </p>
          ) : null}
          <button type="submit" className="pnps-enviar" disabled={nota === null || enviando}>
            {enviando ? "Enviando…" : "Enviar avaliação"}
          </button>
          <p className="pnps-rodape">{textoRodape(p.validadeDias)}</p>
        </div>
      </form>
    </div>
  );
};
