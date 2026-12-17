import React from "react";
import { Loader2 } from "lucide-react";
import type { AdminContextResponse } from "../lib/api";
import type { Access } from "../lib/spaces";
import { ComentarioLinha, useListaComentarios } from "../components/nps/ComentariosNps";
import "../styles/nps-painel.css";

const BASE = {};

/**
 * Comentários NPS, seção comentarios-nps dos espaços profissional e recepção (T7, sem print; ADR1).
 * Lista simples sobre API5: o servidor decide o que cada um vê (RN34, RN35; D1) e nunca manda telefone.
 */
export const AdminNpsComentarios: React.FC<{ context: AdminContextResponse | null; space: Access }> = ({ space }) => {
  const l = useListaComentarios(BASE);
  const proibido = l.erro && l.erro.status === 403;
  return (
    <section className="nps-painel nps-comentarios-pagina" aria-labelledby="nps-comentarios-titulo">
      <header className="page-head">
        <div className="page-head-copy">
          <h1 id="nps-comentarios-titulo" className="page-title">
            Comentários NPS
          </h1>
          <p className="page-sub">
            {space === "profissional"
              ? "Notas e comentários dos pacientes na pesquisa de satisfação depois das consultas."
              : "Notas e comentários dos pacientes na pesquisa de satisfação depois das consultas da clínica."}
          </p>
        </div>
      </header>
      <div className="nps-card">
        {proibido ? (
          <div className="nps-estado nps-estado-erro" role="alert" data-nps="sem-permissao">
            Os comentários NPS não estão liberados para o seu acesso.
          </div>
        ) : (
          <>
            <ul className="nps-comentarios">
              {l.itens.map((c) => (
                <ComentarioLinha key={c.id} item={c} mostrarProfissional={space !== "profissional"} />
              ))}
            </ul>
            {!l.carregando && !l.erro && l.itens.length === 0 && (
              <div className="nps-estado" data-nps="sem-comentarios">
                Nenhuma resposta ainda.
              </div>
            )}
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
              <button type="button" className="nps-carregar-mais" onClick={l.carregarMais}>
                Carregar mais
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
};
