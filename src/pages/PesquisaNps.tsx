import React, { useEffect, useState } from "react";
import { api, ApiError, type NpsPesquisaPublica, type NpsRespostaResultado } from "../lib/api";
import {
  AVISO_CONTATO,
  MENSAGENS_LINK,
  NOTAS,
  estadoDoErro,
  fraseNota,
  tituloAgradecimento,
  variacaoAgradecimento,
  type EstadoLink,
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
  | { tipo: "link"; estado: EstadoLink; clinica?: string }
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
  const [googleDispensado, setGoogleDispensado] = useState(false);

  useEffect(() => {
    let vivo = true;
    document.title = "Pesquisa de satisfação";
    api.nps
      .publica(token)
      .then((pesquisa) => {
        if (!vivo) return;
        if (pesquisa.estado === "respondida") setCarga({ tipo: "link", estado: "respondida", clinica: pesquisa.clinica });
        else setCarga({ tipo: "aberta", pesquisa });
      })
      .then(undefined, (err: unknown) => {
        if (!vivo) return;
        const e = err instanceof ApiError ? err : null;
        setCarga({ tipo: "link", estado: estadoDoErro(e?.status, e?.code) });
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

  if (carga.tipo === "link") {
    const m = MENSAGENS_LINK[carga.estado];
    return (
      <div className="pnps-pagina">
        {carga.clinica ? <Cabecalho clinica={carga.clinica} subtitulo="Pesquisa de satisfação" /> : null}
        <main className="pnps-conteudo pnps-aviso" data-estado={carga.estado}>
          <span className={`pnps-aviso-icone pnps-aviso-${carga.estado}`} aria-hidden="true">
            {carga.estado === "respondida" ? "✓" : "!"}
          </span>
          <h1 className="pnps-aviso-titulo">{m.titulo}</h1>
          <p className="pnps-aviso-texto">{m.texto}</p>
          {carga.estado === "indisponivel" ? (
            <button type="button" className="pnps-enviar pnps-tentar" onClick={() => window.location.reload()}>
              Tentar de novo
            </button>
          ) : null}
        </main>
      </div>
    );
  }

  const p = carga.pesquisa;

  if (carga.tipo === "enviada") {
    const r = carga.resultado;
    const variacao = variacaoAgradecimento(carga.nota, !!r.googleDisponivel);
    const frase = fraseNota(carga.nota, p.profissional, carga.comentou);
    return (
      <div className="pnps-pagina">
        <Cabecalho clinica={r.clinica || p.clinica} subtitulo="Pesquisa enviada" />
        <main className="pnps-conteudo pnps-obrigado" data-variacao={variacao}>
          <span className="pnps-check" aria-hidden="true">
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <div>
            <h1 className="pnps-obrigado-titulo">{tituloAgradecimento(r.pacientePrimeiroNome || p.pacientePrimeiroNome)}</h1>
            <p className="pnps-obrigado-frase">
              {frase.antes}
              <b>{frase.nota}</b>
              {frase.depois}
            </p>
          </div>

          {variacao === "google" && !googleDispensado ? (
            <section className="pnps-google-cartao" aria-labelledby="pnps-google-titulo">
              <div className="pnps-estrelas" role="img" aria-label="5 estrelas">
                {[0, 1, 2, 3, 4].map((i) => (
                  <svg key={i} width="26" height="26" viewBox="0 0 24 24" fill="#f5a524" aria-hidden="true">
                    <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
                  </svg>
                ))}
              </div>
              <h2 id="pnps-google-titulo" className="pnps-google-titulo">
                Pode ajudar outros pacientes?
              </h2>
              <p className="pnps-google-apoio">Leva 1 minuto. Sua avaliação no Google ajuda quem está procurando um médico de confiança.</p>
              <a className="pnps-google" href={api.nps.linkGoogle(token)} target="_blank" rel="noopener noreferrer">
                Avaliar no Google
              </a>
              <button type="button" className="pnps-link" onClick={() => setGoogleDispensado(true)}>
                Agora não
              </button>
            </section>
          ) : null}

          {variacao === "contato" ? (
            <section className="pnps-contato" aria-label="Contato da clínica">
              <p>{AVISO_CONTATO}</p>
            </section>
          ) : null}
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
    } catch (err) {
      const e = err instanceof ApiError ? err : null;
      const estado = estadoDoErro(e?.status, e?.code);
      if (estado === "indisponivel" || (e?.status === 400 && e.code !== "SURVEY_NOT_FOUND")) {
        setErroEnvio(
          e?.status === 429
            ? "Muitas tentativas seguidas. Aguarde um instante e envie de novo."
            : "Não foi possível enviar agora. Confira a conexão e tente de novo.",
        );
      } else {
        setCarga({ tipo: "link", estado, clinica: estado === "invalido" ? undefined : p.clinica });
      }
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
