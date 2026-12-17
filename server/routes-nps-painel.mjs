/**
 * NPS (PULSO-NPS-01): painel Satisfação (NPS) e Comentários NPS (parte 4).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API4 GET /painel           (só gestão; RN30)
 *   API5 GET /comentarios      (gestão, profissional e recepção; quem_ve_comentarios no handler, ADR1)
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";

export function createNpsPainelRouter(db, { agora = () => new Date() } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  return router;
}
