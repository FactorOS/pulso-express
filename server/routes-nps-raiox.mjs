/**
 * NPS (PULSO-NPS-01): resumo do Raio-X do Dia (parte 6).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; id de outra clínica devolve 404 (RN29).
 *
 *   API6 GET /resumo-raio-x    (só gestão; itens na ordem de ordenarNovos, ADR19)
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth } from "./auth.mjs";

export function createNpsRaioxRouter(db, { agora = () => new Date() } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  return router;
}
