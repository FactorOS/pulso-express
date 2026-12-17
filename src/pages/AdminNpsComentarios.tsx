import React from "react";
import type { AdminContextResponse } from "../lib/api";
import type { Access } from "../lib/spaces";

/**
 * Comentários NPS, seção comentarios-nps dos espaços profissional e recepção (T7, sem print; ADR1).
 * Placeholder da base comum: a parte 8 monta a lista sobre api.nps.comentarios.
 */
export const AdminNpsComentarios: React.FC<{ context: AdminContextResponse | null; space: Access }> = () => {
  return (
    <section className="pulso-page" aria-labelledby="nps-comentarios-titulo">
      <h1 id="nps-comentarios-titulo">Comentários NPS</h1>
    </section>
  );
};
