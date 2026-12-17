/**
 * NPS (PULSO-NPS-01): fila de detratores da Recuperação (parte 5).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API7 GET   /detratores     (gestão e recepção; ordem de ordenarFilaDetratores, ADR10)
 *   API8 PATCH /detratores/:id (gestão e recepção; reabrir só gestão, D8)
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";

export function createNpsDetratoresRouter(db, { agora = () => new Date() } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  return router;
}
