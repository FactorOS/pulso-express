/**
 * NPS (PULSO-NPS-01): configurações e envio de teste (parte 3).
 * Montado pela base comum em /api/admin/nps (server/index.mjs); as rotas abaixo são relativas a
 * esse prefixo. Sessão, clínica ativa e acesso por papel (isAllowedByAccess, ADR20) já valem aqui.
 * Toda consulta filtra por req.clinic.id; clínica de que a pessoa não é membro dá 403 (RN29).
 *
 *   API1 GET  /configuracoes   (só gestão; RN30; padrões por tipo de clínica, RN42)
 *   API2 PUT  /configuracoes   (só gestão; cancela agendadas ao desligar com cancelarAgendadas, RN7)
 *   API3 POST /teste           (só gestão; telefone do perfil, D6; ADR8)
 */
import express from "express";
import { createActiveClinicMiddleware, createRequireAuth, hasAccess } from "./auth.mjs";
import { audit, origemDoPainel } from "./security.mjs";
import {
  agoraIso,
  cancelarAgendadas,
  lerConfigNps,
  NPS_LIMITE_TEXTO,
  NPS_QUEM_VE,
  NPS_TEMPOS_ENVIO_MIN,
  NPS_VARIAVEIS,
} from "./nps-comum.mjs";

/** Conta caracteres como o banco (length do SQLite conta caracteres, não unidades UTF-16). */
export function contarCaracteres(texto) {
  return [...String(texto ?? "")].length;
}

// G3.2>>
/**
 * RN39 e RN40: {link} é obrigatório e o texto tem no máximo 600 caracteres.
 * Ter {link} é necessário, mas não basta. Devolve null quando o texto vale.
 */
export function validarTextoMensagem(texto) {
  const t = String(texto ?? "");
  if (!t.trim()) return { code: "MESSAGE_EMPTY", error: "Escreva o texto da mensagem." };
  if (!t.includes("{link}")) {
    return { code: "MESSAGE_LINK_REQUIRED", error: "O texto precisa ter a variável {link}: é por ela que o paciente abre a pesquisa." };
  }
  if (contarCaracteres(t) > NPS_LIMITE_TEXTO) {
    return { code: "MESSAGE_TOO_LONG", error: `O texto passa de ${NPS_LIMITE_TEXTO} caracteres. Encurte para salvar.` };
  }
  return null;
}
// <<G3.2

/** ADR16: vazio, ou https de um endereço do Google (g.page, maps.app.goo.gl, search.google.com, google.com[.br], goo.gl/maps). */
export function linkGoogleValido(link) {
  const s = String(link ?? "").trim();
  if (!s) return true;
  let u;
  try {
    u = new URL(s);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" || u.username || u.password) return false;
  const h = u.hostname.toLowerCase();
  if (h === "g.page" || h === "maps.app.goo.gl" || h === "search.google.com") return true;
  if (h === "google.com" || h.endsWith(".google.com") || h === "google.com.br" || h.endsWith(".google.com.br")) return true;
  if (h === "goo.gl" && (u.pathname === "/maps" || u.pathname.startsWith("/maps/"))) return true;
  return false;
}

const inteiroEntre = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

/** Valida o corpo do PUT sobre a configuração atual. Devolve { erro } ou { proximo }. */
export function montarProximaConfig(atual, body) {
  const b = body && typeof body === "object" ? body : {};
  const prox = {
    ativo: b.ativo === undefined ? atual.ativo : b.ativo,
    tempoEnvioMin: b.tempoEnvioMin === undefined ? atual.tempoEnvioMin : Number(b.tempoEnvioMin),
    intervaloDias: b.intervaloDias === undefined ? atual.intervaloDias : Number(b.intervaloDias),
    validadeDias: b.validadeDias === undefined ? atual.validadeDias : Number(b.validadeDias),
    googleAtivo: b.googleAtivo === undefined ? atual.googleAtivo : b.googleAtivo,
    googleLink: b.googleLink === undefined ? atual.googleLink : String(b.googleLink ?? "").trim(),
    quemVeComentarios: b.quemVeComentarios === undefined ? atual.quemVeComentarios : b.quemVeComentarios,
    textoMensagem: b.textoMensagem === undefined ? atual.textoMensagem : String(b.textoMensagem ?? ""),
  };
  // RN41: consentimentoObrigatorio não é gravável; qualquer valor enviado é ignorado.
  if (typeof prox.ativo !== "boolean") return { erro: { code: "INVALID_ACTIVE", error: "Diga se a pesquisa fica ligada ou desligada." } };
  if (!NPS_TEMPOS_ENVIO_MIN.includes(prox.tempoEnvioMin)) {
    return { erro: { code: "INVALID_SEND_DELAY", error: "Escolha enviar após 30 min, 2 horas ou 24 horas." } };
  }
  if (!inteiroEntre(prox.intervaloDias, 1, 365)) {
    return { erro: { code: "INVALID_INTERVAL", error: "O intervalo para não enviar de novo vai de 1 a 365 dias." } };
  }
  if (!inteiroEntre(prox.validadeDias, 1, 365)) {
    return { erro: { code: "INVALID_VALIDITY", error: "A validade do link vai de 1 a 365 dias." } };
  }
  if (typeof prox.googleAtivo !== "boolean") return { erro: { code: "INVALID_GOOGLE", error: "Diga se pede avaliação no Google." } };
  if (!linkGoogleValido(prox.googleLink)) {
    return { erro: { code: "INVALID_GOOGLE_URL", error: "Use o link da página da clínica no Google (https://g.page/…, maps.app.goo.gl/… ou google.com/…)." } };
  }
  if (prox.googleAtivo && !prox.googleLink) {
    return { erro: { code: "GOOGLE_LINK_REQUIRED", error: "Cole o link da página da clínica no Google para pedir a avaliação." } };
  }
  if (!NPS_QUEM_VE.includes(prox.quemVeComentarios)) {
    return { erro: { code: "INVALID_COMMENTS_VISIBILITY", error: "Escolha quem vê os comentários." } };
  }
  // G3.2>>
  const erroTexto = validarTextoMensagem(prox.textoMensagem);
  if (erroTexto) return { erro: erroTexto };
  // <<G3.2
  return { proximo: prox };
}

export function createNpsConfigRouter(db, { agora = () => new Date(), wa = null } = {}) {
  const router = express.Router();
  router.use(createRequireAuth(db));
  router.use(createActiveClinicMiddleware(db));

  // RN30: só a gestão lê e salva (o roleGuard já barra; aqui é a segunda trava, por rota).
  const soGestao = (req, res, next) => {
    if (!hasAccess(req)) {
      return res.status(403).json({ error: "Só a gestão mexe nas configurações do NPS.", code: "ROLE_FORBIDDEN" });
    }
    return next();
  };

  const nomeDe = (userId) => (userId ? db.prepare("SELECT name FROM users WHERE id = ?").get(userId)?.name || "" : "");
  const telefoneDe = (userId) => String(db.prepare("SELECT phone FROM users WHERE id = ?").get(userId)?.phone || "").replace(/\D/g, "");
  const whatsappConectado = (clinicId) => {
    try {
      return wa?.getStatus?.(clinicId)?.status === "connected";
    } catch {
      return false;
    }
  };

  function saida(req) {
    const c = lerConfigNps(db, req.clinic.id);
    return {
      ativo: c.ativo,
      tempoEnvioMin: c.tempoEnvioMin,
      intervaloDias: c.intervaloDias,
      validadeDias: c.validadeDias,
      consentimentoObrigatorio: true,
      googleAtivo: c.googleAtivo,
      googleLink: c.googleLink,
      quemVeComentarios: c.quemVeComentarios,
      textoMensagem: c.textoMensagem,
      variaveis: [...NPS_VARIAVEIS],
      limiteCaracteres: NPS_LIMITE_TEXTO,
      whatsappConectado: whatsappConectado(req.clinic.id),
      usuarioTemTelefone: telefoneDe(req.user.id).length >= 10,
      updatedAt: c.updatedAt,
      updatedByName: nomeDe(c.updatedBy),
    };
  }

  router.get("/configuracoes", soGestao, (req, res) => {
    // ADR17: guarda a origem do painel para montar o {link}; a linha só nasce no primeiro PUT.
    const origem = origemDoPainel(req);
    if (origem) {
      db.prepare("UPDATE nps_settings SET public_base_url = ? WHERE clinic_id = ? AND public_base_url != ?").run(origem, req.clinic.id, origem);
    }
    return res.json(saida(req));
  });

  router.put("/configuracoes", soGestao, (req, res) => {
    const atual = lerConfigNps(db, req.clinic.id);
    const { erro, proximo } = montarProximaConfig(atual, req.body);
    if (erro) return res.status(400).json(erro);
    const quando = agoraIso(agora);
    const origem = origemDoPainel(req) || atual.publicBaseUrl || "";
    let canceladas = 0;
    db.exec("BEGIN");
    try {
      db.prepare(`
        INSERT INTO nps_settings (clinic_id, ativo, tempo_envio_min, intervalo_dias, validade_dias, google_ativo, google_link,
          quem_ve_comentarios, texto_mensagem, public_base_url, updated_at, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(clinic_id) DO UPDATE SET
          ativo = excluded.ativo, tempo_envio_min = excluded.tempo_envio_min, intervalo_dias = excluded.intervalo_dias,
          validade_dias = excluded.validade_dias, google_ativo = excluded.google_ativo, google_link = excluded.google_link,
          quem_ve_comentarios = excluded.quem_ve_comentarios, texto_mensagem = excluded.texto_mensagem,
          public_base_url = excluded.public_base_url, updated_at = excluded.updated_at, updated_by = excluded.updated_by
      `).run(
        req.clinic.id,
        proximo.ativo ? 1 : 0,
        proximo.tempoEnvioMin,
        proximo.intervaloDias,
        proximo.validadeDias,
        proximo.googleAtivo ? 1 : 0,
        proximo.googleLink,
        proximo.quemVeComentarios,
        proximo.textoMensagem,
        origem,
        quando,
        req.user.id,
      );
      // G3.2>>
      // RN7 (D2): desligar cancela as pesquisas ainda agendadas, na mesma transação do salvar.
      if (!proximo.ativo) canceladas = cancelarAgendadas(db, { clinicId: req.clinic.id, motivo: "nps_desligado", agora });
      // <<G3.2
      db.exec("COMMIT");
    } catch (err) {
      try {
        db.exec("ROLLBACK");
      } catch {
        /* já desfeita */
      }
      throw err;
    }
    audit(db, req, "nps.settings.update", {
      meta: { ativo: proximo.ativo, tempoEnvioMin: proximo.tempoEnvioMin, intervaloDias: proximo.intervaloDias, validadeDias: proximo.validadeDias, quemVeComentarios: proximo.quemVeComentarios, canceladas },
    });
    return res.json({ config: saida(req), canceladas });
  });


  return router;
}
