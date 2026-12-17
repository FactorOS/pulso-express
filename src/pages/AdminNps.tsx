import React from "react";
import type { AdminContextResponse } from "../lib/api";

/**
 * Painel Satisfação (NPS), seção nps do espaço gestão (tela T1).
 * Placeholder da base comum: a parte 8 monta a tela sobre api.nps.painel e api.nps.comentarios.
 */
export const AdminNps: React.FC<{ context: AdminContextResponse | null }> = () => {
  return (
    <section className="pulso-page" aria-labelledby="nps-titulo">
      <h1 id="nps-titulo">Satisfação (NPS)</h1>
    </section>
  );
};
