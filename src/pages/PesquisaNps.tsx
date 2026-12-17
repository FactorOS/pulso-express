import React from "react";

/**
 * Pesquisa de satisfação do paciente, rota pública /n/:token (telas T2 e T3).
 * Placeholder da base comum: a parte 7 monta a página sobre api.nps.publica, api.nps.responder
 * e api.nps.linkGoogle.
 */
export const PesquisaNps: React.FC<{ token: string }> = () => {
  return (
    <main aria-labelledby="pesquisa-nps-titulo">
      <h1 id="pesquisa-nps-titulo">Pesquisa de satisfação</h1>
    </main>
  );
};
