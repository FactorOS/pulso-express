import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { api, type NpsComentario, type NpsComentariosQuery, type NpsTotaisComentarios } from "../../lib/api";
import { dataComentario, faixaDaNota, ROTULO_FAIXA } from "../../lib/nps-painel";

export type FiltroComentarios = "todos" | "detratores" | "com_comentario";

/** Uma linha de comentário (T1-S04; reaproveitada em Comentários NPS, T7). */
export const ComentarioLinha: React.FC<{ item: NpsComentario; agora?: Date; mostrarProfissional?: boolean }> = ({ item, agora, mostrarProfissional }) => {
  const faixa = item.faixa || faixaDaNota(item.nota);
  const principal = item.comentario
    ? `“${item.comentario}”`
    : item.opcoes?.length
      ? item.opcoes.join(" · ")
      : "Sem comentário";
  const meta = [item.pacienteAbreviado, mostrarProfissional ? item.profissional : null, item.servico, dataComentario(item.respondidaEm, agora)]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className="nps-comentario" data-nps="comentario" data-faixa={faixa}>
      <span className={`nps-nota nps-nota-${faixa}`} data-nps="nota">
        {item.nota}
      </span>
      <div className="nps-comentario-corpo">
        <div className={`nps-comentario-texto${item.comentario ? "" : " nps-comentario-sem-texto"}`}>{principal}</div>
        {item.comentario && item.opcoes?.length > 0 && <div className="nps-comentario-opcoes">{item.opcoes.join(" · ")}</div>}
        <div className="nps-comentario-meta">{meta}</div>
      </div>
      <span className={`nps-selo nps-selo-${faixa}`} data-nps="selo">
        {ROTULO_FAIXA[faixa]}
      </span>
    </li>
  );
};

/** Lista com cursor de API5: começa com uma página já lida e acrescenta as seguintes, sem repetir. */
export function useListaComentarios(base: Omit<NpsComentariosQuery, "cursor" | "filtro" | "limite">, inicial?: {
  totais: NpsTotaisComentarios;
  itens: NpsComentario[];
  proximo: string | null;
}) {
  const [filtro, setFiltro] = useState<FiltroComentarios>("todos");
  const [itens, setItens] = useState<NpsComentario[]>(inicial?.itens ?? []);
  const [proximo, setProximo] = useState<string | null>(inicial?.proximo ?? null);
  const [totais, setTotais] = useState<NpsTotaisComentarios | null>(inicial?.totais ?? null);
  const [carregando, setCarregando] = useState(!inicial);
  const [erro, setErro] = useState<{ status: number; code: string; texto: string } | null>(null);
  const pedido = useRef(0);
  const chave = JSON.stringify(base);

  const buscar = useCallback(
    async (f: FiltroComentarios, cursor: string | null) => {
      const meu = ++pedido.current;
      setCarregando(true);
      setErro(null);
      try {
        const q: NpsComentariosQuery = { ...JSON.parse(chave), filtro: f, limite: 20 };
        if (cursor) q.cursor = cursor;
        const r = await api.nps.comentarios(q);
        if (meu !== pedido.current) return;
        setTotais(r.totais);
        setProximo(r.proximo);
        setItens((atuais) => {
          if (!cursor) return r.itens;
          const vistos = new Set(atuais.map((i) => i.id));
          return [...atuais, ...r.itens.filter((i) => !vistos.has(i.id))];
        });
      } catch (e) {
        if (meu !== pedido.current) return;
        const status = (e as { status?: number }).status ?? 0;
        const code = (e as { code?: string }).code ?? "";
        setErro({ status, code, texto: e instanceof Error && e.message ? e.message : "Não foi possível carregar os comentários." });
      } finally {
        if (meu === pedido.current) setCarregando(false);
      }
    },
    [chave],
  );

  // Painel novo (outros filtros de período, profissional ou serviço): volta para Todos com a página que veio.
  useEffect(() => {
    pedido.current++;
    setFiltro("todos");
    if (inicial) {
      setItens(inicial.itens);
      setProximo(inicial.proximo);
      setTotais(inicial.totais);
      setCarregando(false);
      setErro(null);
    } else {
      void buscar("todos", null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inicial, chave]);

  const escolher = (f: FiltroComentarios) => {
    if (f === filtro) return;
    setFiltro(f);
    setItens([]);
    setProximo(null);
    void buscar(f, null);
  };
  const carregarMais = () => {
    if (proximo && !carregando) void buscar(filtro, proximo);
  };
  return { filtro, itens, proximo, totais, carregando, erro, escolher, carregarMais };
}

const FILTROS: Array<{ id: FiltroComentarios; rotulo: string; total: keyof NpsTotaisComentarios }> = [
  { id: "todos", rotulo: "Todos", total: "todos" },
  { id: "detratores", rotulo: "Detratores", total: "detratores" },
  { id: "com_comentario", rotulo: "Com comentário", total: "comComentario" },
];

/** T1-S04: Comentários recentes, com Todos, Detratores e Com comentário (totais do recorte inteiro) e Carregar mais. */
export const ComentariosRecentes: React.FC<{
  base: Omit<NpsComentariosQuery, "cursor" | "filtro" | "limite">;
  inicial: { totais: NpsTotaisComentarios; itens: NpsComentario[]; proximo: string | null };
  agora?: Date;
}> = ({ base, inicial, agora }) => {
  const l = useListaComentarios(base, inicial);
  return (
    <section className="nps-card nps-card-comentarios" data-nps="card-comentarios" aria-labelledby="nps-comentarios-recentes">
      <div className="nps-comentarios-cabecalho">
        <h2 id="nps-comentarios-recentes" className="nps-card-titulo">
          Comentários recentes
        </h2>
        <div className="nps-comentarios-filtros" role="group" aria-label="Filtrar comentários">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`nps-pilula${l.filtro === f.id ? " nps-pilula-ativa" : ""}`}
              aria-pressed={l.filtro === f.id}
              data-nps={`filtro-${f.id}`}
              onClick={() => l.escolher(f.id)}
            >
              {f.rotulo} {l.totais ? l.totais[f.total] : ""}
            </button>
          ))}
        </div>
      </div>
      <ul className="nps-comentarios">
        {l.itens.map((c) => (
          <ComentarioLinha key={c.id} item={c} agora={agora} />
        ))}
      </ul>
      {l.erro && (
        <div className="nps-estado nps-estado-erro" role="alert">
          {l.erro.texto}
        </div>
      )}
      {l.carregando && (
        <div className="nps-estado" role="status">
          <Loader2 size={16} className="rx-spin" aria-hidden="true" /> Carregando…
        </div>
      )}
      {l.proximo && !l.carregando && (
        <button type="button" className="nps-carregar-mais" data-nps="carregar-mais" onClick={l.carregarMais}>
          Carregar mais
        </button>
      )}
    </section>
  );
};
