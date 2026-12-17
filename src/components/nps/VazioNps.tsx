import React from "react";
import { navigate } from "../../lib/router";

/** Configurações aberta direto no bloco Pesquisa de satisfação (NPS) (hash do bloco em AdminConexoes). */
export const DESTINO_CONFIGURACOES_NPS = "/admin/configuracoes#nps";

/** R18 (CA40): clínica sem nenhuma pesquisa; no lugar dos blocos, a explicação e o atalho, sem números zerados. */
export const VazioNps: React.FC = () => (
  <div className="empty-state nps-vazio" data-nps="vazio">
    <div className="empty-state-title">Ainda não há pesquisas de satisfação</div>
    <p className="empty-state-desc">
      Com a pesquisa ligada, o paciente recebe pelo WhatsApp, depois de cada consulta realizada, a pergunta de 0 a 10 sobre o
      atendimento. As respostas aparecem aqui.
    </p>
    <a
      className="btn btn-primary"
      href={DESTINO_CONFIGURACOES_NPS}
      data-nps="atalho-configuracoes"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(DESTINO_CONFIGURACOES_NPS);
      }}
    >
      Configurar a Pesquisa de satisfação (NPS)
    </a>
  </div>
);
