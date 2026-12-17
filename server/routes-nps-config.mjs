/**
 * NPS (PULSO-NPS-01): configurações e envio de teste (parte 3).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API1 GET  /configuracoes   (só gestão; RN30)
 *   API2 PUT  /configuracoes   (só gestão; cancela agendadas ao desligar com cancelarAgendadas, RN7)
 *   API3 POST /teste           (só gestão; telefone do perfil, D6; ADR8)
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";

export function createNpsConfigRouter(db, { agora = () => new Date(), wa = null } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  return router;
}
