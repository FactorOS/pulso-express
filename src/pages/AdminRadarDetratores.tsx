/**
 * NPS (PULSO-NPS-01), tela T5: aba Detratores (NPS) da Recuperação (seções T5-S03 e T5-S04).
 * Lista na ordem que API7 devolve (D8), painel lateral de contato com a mensagem pronta (ADR11),
 * anotação, status e histórico. A gestão e a recepção usam a mesma tela; só a gestão reabre.
 */
import React, { useEffect, useState } from "react";
import { Check, Clock, Copy, MessageCircle, Send, X } from "lucide-react";
import { api, ApiError, type NpsFilaDetratores, type NpsItemDetrator } from "../lib/api";
import {
  dataHoraConsulta,
  dataHoraCurta,
  formatarTelefone,
  linkWhatsApp,
  mensagemInicial,
  rotuloEvento,
  ROTULO_STATUS,
  tempoDesde,
} from "../lib/nps-detratores";
import "../styles/nps-detratores.css";

type Resposta = { item: NpsItemDetrator; contagem: NpsFilaDetratores["contagem"] };

export const AdminRadarDetratores: React.FC<{
  fila: NpsFilaDetratores | null;
  carregando: boolean;
  erro: string | null;
  gestao: boolean;
  onMudou: (r: Resposta) => void;
}> = ({ fila, carregando, erro, gestao, onMudou }) => {
  const itens = fila?.itens || [];
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [mensagens, setMensagens] = useState<Record<string, string>>({});
  const [anotacoes, setAnotacoes] = useState<Record<string, string>>({});
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tom: "ok" | "err"; texto: string } | null>(null);
  const [copiado, setCopiado] = useState(false);

  // O painel abre no primeiro item da fila (o mais urgente), como no material.
  useEffect(() => {
    if (!itens.length) return setAbertoId(null);
    if (!abertoId || !itens.some((i) => i.id === abertoId)) setAbertoId(itens[0].id);
  }, [itens, abertoId]);

  const aberto = itens.find((i) => i.id === abertoId) || null;
  const textoDe = (it: NpsItemDetrator) => mensagens[it.id] ?? mensagemInicial(it.pacientePrimeiroNome, fila?.clinicaNome || "");
  const anotacaoDe = (it: NpsItemDetrator) => anotacoes[it.id] ?? it.anotacao ?? "";

  const avisar = (tom: "ok" | "err", texto: string) => {
    setAviso({ tom, texto });
    window.setTimeout(() => setAviso((a) => (a?.texto === texto ? null : a)), 5000);
  };

  const salvar = async (it: NpsItemDetrator, body: { status?: "contatado" | "resolvido"; anotacao?: string }, ok: string) => {
    setOcupado(it.id);
    try {
      const r = await api.nps.atualizarDetrator(it.id, body);
      onMudou(r);
      if (body.anotacao !== undefined) setAnotacoes((m) => ({ ...m, [it.id]: r.item.anotacao ?? "" }));
      avisar("ok", ok);
    } catch (e) {
      avisar("err", e instanceof ApiError ? e.message : "Não foi possível salvar. Tente de novo.");
    } finally {
      setOcupado(null);
    }
  };

  const abrirWhatsApp = (it: NpsItemDetrator) => {
    window.open(linkWhatsApp(it.telefone, textoDe(it)), "_blank", "noopener");
  };

  const copiar = (it: NpsItemDetrator) => {
    navigator.clipboard?.writeText(textoDe(it)).catch(() => {});
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1800);
  };

  const botoesStatus = (it: NpsItemDetrator, cls = "") => {
    const contatadoDesab = ocupado === it.id || it.status === "contatado" || (it.status === "resolvido" && !it.podeReabrir);
    return (
      <>
        <button
          type="button"
          className={`nps-det-btn${it.status === "contatado" ? " is-on" : ""}${cls}`}
          disabled={contatadoDesab}
          aria-pressed={it.status === "contatado"}
          onClick={() => salvar(it, { status: "contatado" }, it.status === "resolvido" ? "Item reaberto como Contatado." : "Marcado como contatado.")}
        >
          {it.status === "contatado" ? <Check size={13} strokeWidth={2.4} /> : <Send size={13} strokeWidth={2.2} />}
          {it.status === "contatado" ? "Contatado" : "Marcar como contatado"}
        </button>
        <button
          type="button"
          className={`nps-det-btn nps-det-btn-ok${it.status === "resolvido" ? " is-on" : ""}${cls}`}
          disabled={ocupado === it.id || it.status === "resolvido"}
          aria-pressed={it.status === "resolvido"}
          onClick={() => salvar(it, { status: "resolvido" }, "Marcado como resolvido.")}
        >
          <Check size={13} strokeWidth={2.4} />
          Resolvido
        </button>
      </>
    );
  };

  if (carregando && !fila) {
    return <div className="panel nps-det-vazio">Carregando a fila de detratores...</div>;
  }
  if (erro && !fila) {
    return <div className="panel nps-det-vazio" role="alert">{erro}</div>;
  }
  if (!itens.length) {
    return <div className="panel nps-det-vazio">Nenhum paciente com nota de 0 a 6 na fila. Quando alguém responder a pesquisa com nota baixa, aparece aqui.</div>;
  }

  const agora = Date.now();
  return (
    <div className="nps-det">
      {aviso && (
        <div className={`radar-notice radar-notice-${aviso.tom}`} role={aviso.tom === "err" ? "alert" : "status"}>
          <span>{aviso.texto}</span>
        </div>
      )}
      <section className={`nps-det-work${aberto ? " has-drawer" : ""}`}>
        <div className="nps-det-list" aria-label="Fila de detratores">
          {itens.map((it) => (
            <article
              key={it.id}
              data-item={it.id}
              className={`nps-det-item${it.id === abertoId ? " is-open" : ""}${it.status === "resolvido" ? " is-done" : ""}`}
              onClick={() => setAbertoId(it.id)}
            >
              <div className="nps-det-score" aria-label={`Nota ${it.nota} de 10`}>
                <b>{it.nota}</b>
                <small>de 10</small>
              </div>
              <div className="nps-det-body">
                <div className="nps-det-row">
                  <div>
                    <h3 className="nps-det-name">{it.pacienteNome}</h3>
                    <div className="nps-det-meta">
                      {it.servico} · {it.profissional} · {dataHoraConsulta(it.consultaEm)}
                    </div>
                  </div>
                  <div className="nps-det-selos">
                    {it.atrasado && <span className="nps-det-st nps-det-st-atrasado">Atrasado</span>}
                    <span className={`nps-det-st nps-det-st-${it.status}`}>{ROTULO_STATUS[it.status] || it.status}</span>
                  </div>
                </div>
                {it.comentario ? <p className="nps-det-quote">“{it.comentario}”</p> : <p className="nps-det-quote nps-det-quote-vazio">Sem comentário.</p>}
                <div className="nps-det-when">
                  <Clock size={13} strokeWidth={2} aria-hidden="true" />
                  Respondeu há {tempoDesde(it.respondidaEm, agora)}
                </div>
                <div className="nps-det-acts" onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="nps-det-btn nps-det-btn-pri" onClick={() => setAbertoId(it.id)}>
                    <MessageCircle size={13} strokeWidth={2.2} />
                    WhatsApp
                  </button>
                  {botoesStatus(it)}
                </div>
              </div>
            </article>
          ))}
        </div>

        {aberto && (
          <aside className="nps-det-drawer" aria-label={`Contato com ${aberto.pacienteNome}`}>
            <div className="nps-det-row">
              <div>
                <h2>Contato com {aberto.pacienteNome}</h2>
                <div className="nps-det-sub">
                  Nota <b>{aberto.nota}</b> · {aberto.servico} · <span className="nps-det-tel">{formatarTelefone(aberto.telefone)}</span>
                </div>
              </div>
              <button type="button" className="nps-det-x" aria-label="Fechar painel" onClick={() => setAbertoId(null)}>
                <X size={13} strokeWidth={2.4} />
              </button>
            </div>

            <label className="nps-det-lbl" htmlFor="nps-det-msg">
              Mensagem pronta para o WhatsApp
            </label>
            <textarea
              id="nps-det-msg"
              className="nps-det-msg"
              rows={4}
              value={textoDe(aberto)}
              onChange={(e) => setMensagens((m) => ({ ...m, [aberto.id]: e.target.value }))}
            />
            <div className="nps-det-split">
              <button type="button" className="nps-det-btn nps-det-btn-pri" onClick={() => abrirWhatsApp(aberto)}>
                <MessageCircle size={13} strokeWidth={2.2} />
                Enviar pelo WhatsApp
              </button>
              <button type="button" className="nps-det-btn" onClick={() => copiar(aberto)}>
                <Copy size={13} strokeWidth={2} />
                {copiado ? "Copiado" : "Copiar script"}
              </button>
            </div>

            <label className="nps-det-lbl" htmlFor="nps-det-nota">
              <span>Anotação do contato</span>
              <span className="nps-det-lbl-aux">visível só para a equipe</span>
            </label>
            <textarea
              id="nps-det-nota"
              className="nps-det-note"
              rows={3}
              maxLength={1000}
              placeholder="Ex.: liguei às 10h, paciente aceitou um retorno sem custo e pediu aviso por WhatsApp em caso de atraso…"
              value={anotacaoDe(aberto)}
              onChange={(e) => setAnotacoes((m) => ({ ...m, [aberto.id]: e.target.value }))}
            />
            <div className="nps-det-split">
              <button
                type="button"
                className="nps-det-btn"
                disabled={ocupado === aberto.id || anotacaoDe(aberto).trim() === (aberto.anotacao ?? "")}
                onClick={() => salvar(aberto, { anotacao: anotacaoDe(aberto) }, "Anotação salva.")}
              >
                Salvar anotação
              </button>
            </div>
            <div className="nps-det-split">{botoesStatus(aberto)}</div>

            <div className="nps-det-tl" aria-label="Histórico do item">
              {aberto.historico.map((e, i) => (
                <div key={`${e.tipo}-${e.em}-${i}`} data-evento={e.tipo}>
                  <span className={`nps-det-dot nps-det-dot-${e.tipo}`} />
                  {dataHoraCurta(e.em)} · {rotuloEvento(e, aberto.nota)}
                </div>
              ))}
            </div>
          </aside>
        )}
      </section>
    </div>
  );
};
