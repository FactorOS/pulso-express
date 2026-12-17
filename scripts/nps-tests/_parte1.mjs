/**
 * Ajuda dos testes da parte 1 (envio da pesquisa). Preparação pelas rotas da aplicação:
 * paciente (POST /api/admin/patients), consentimento (POST /patients/:id/consents),
 * consulta (POST /appointments), conclusão pelos três caminhos (API14, API15, API16),
 * WhatsApp por um gateway Evolution falso local (PUT /whatsapp/config e POST /whatsapp/provider)
 * e webhook por um receptor local (POST /webhooks).
 * A configuração do NPS vai direto em nps_settings: a rota PUT /configuracoes (API2) é de outra parte.
 */
import http from "node:http";

export async function servidorLocal(responder = (_req, _corpo) => ({ status: 200, json: { ok: true } })) {
  const recebidos = [];
  const server = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", () => {
      let json = null;
      try {
        json = corpo ? JSON.parse(corpo) : null;
      } catch {
        json = null;
      }
      const item = { url: req.url, headers: req.headers, json, corpo };
      recebidos.push(item);
      const r = responder(item) || { status: 200, json: {} };
      res.writeHead(r.status || 200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(r.json || {}));
    });
  });
  server.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const url = `http://127.0.0.1:${server.address().port}`;
  return { url, recebidos, fechar: () => new Promise((r) => server.close(() => r())) };
}

export async function esperar(cond, ms = 3000) {
  const fim = Date.now() + ms;
  while (Date.now() < fim) {
    if (await cond()) return true;
    await new Promise((r) => setTimeout(r, 25));
  }
  return Boolean(await cond());
}

let seq = 0;
/** Telefone único com DDD (11 dígitos). */
export function telefoneNovo() {
  seq += 1;
  return `119${String(70000000 + process.pid * 7 + seq * 13).slice(-8)}`;
}

export async function prepararParte1(ajuda, { relogio, nps = {}, ...opcoes } = {}) {
  const ctx = await ajuda.criarAppNps({ relogio, ...opcoes });
  const envio = await import("../../server/nps-envio.mjs");
  const { NPS_TEXTO_PADRAO } = await import("../../server/db.mjs");
  const restaurar = envio.configurarNps({ agora: ctx.relogio.agora, falharGancho: false });
  const gestao = await ctx.entrar();
  const clinicId = gestao.json?.user?.defaultClinicId;
  const H = gestao.H;

  function configurarNpsClinica(o = {}) {
    const c = { ativo: 1, tempo: 120, intervalo: 90, validade: 7, texto: NPS_TEXTO_PADRAO, base: "", ...nps, ...o };
    ctx.db
      .prepare(`INSERT INTO nps_settings (clinic_id, ativo, tempo_envio_min, intervalo_dias, validade_dias, texto_mensagem, public_base_url, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(clinic_id) DO UPDATE SET ativo = excluded.ativo, tempo_envio_min = excluded.tempo_envio_min,
          intervalo_dias = excluded.intervalo_dias, validade_dias = excluded.validade_dias,
          texto_mensagem = excluded.texto_mensagem, public_base_url = excluded.public_base_url, updated_at = excluded.updated_at`)
      .run(clinicId, c.ativo ? 1 : 0, c.tempo, c.intervalo, c.validade, c.texto, c.base, new Date().toISOString());
  }
  configurarNpsClinica();

  async function req(url, metodo = "GET", corpo, cab = H) {
    return ctx.http(url, { method: metodo, headers: cab, ...(corpo !== undefined ? { body: JSON.stringify(corpo) } : {}) });
  }

  /** Paciente pela rota; `consentimentos` é a sequência de eventos communication_whatsapp. */
  async function paciente({ nome = "Paciente Teste", telefone = telefoneNovo(), consentimentos = ["granted"] } = {}) {
    const r = await req("/api/admin/patients", "POST", { name: nome, phone: telefone });
    if (r.status !== 201) throw new Error(`paciente: ${r.status} ${r.text.slice(0, 200)}`);
    const id = r.json.patient.id;
    for (const status of consentimentos) {
      const c = await req(`/api/admin/patients/${id}/consents`, "POST", { category: "communication_whatsapp", status });
      if (c.status !== 201) throw new Error(`consentimento: ${c.status} ${c.text.slice(0, 200)}`);
    }
    return r.json.patient;
  }

  /** Consulta agendada pela rota, no dia do relógio. */
  async function consulta(patientId, { professionalId = "prof_helena", hora = "09:00" } = {}) {
    const data = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(ctx.relogio.agora());
    const servico = ctx.db.prepare("SELECT id FROM services WHERE clinic_id = ? ORDER BY id LIMIT 1").get(clinicId);
    const r = await req("/api/admin/appointments", "POST", {
      professionalId,
      serviceId: servico?.id,
      patientId,
      startsAt: `${data}T${hora}:00-03:00`,
      allowOverlap: true,
    });
    if (r.status !== 201) throw new Error(`consulta: ${r.status} ${r.text.slice(0, 200)}`);
    return r.json.appointment;
  }

  /** Muda o status por um dos três caminhos: "status" (API14), "patch" (API15) ou "fila" (API16). */
  async function mudarStatus(id, status, via = "status", cab = H) {
    if (via === "status") return req(`/api/admin/appointments/${id}/status`, "POST", { status }, cab);
    if (via === "patch") return req(`/api/admin/appointments/${id}`, "PATCH", { status }, cab);
    if (via === "fila") return req(`/api/admin/fila/${id}/finalizar`, "POST", { tipo: "liberar" }, cab);
    throw new Error(`caminho desconhecido: ${via}`);
  }

  function pesquisasDa(appointmentId) {
    return ctx.db.prepare("SELECT * FROM nps_surveys WHERE appointment_id = ?").all(appointmentId);
  }

  function mensagensNpsPara(patientPhone) {
    return ctx.db
      .prepare(`SELECT m.* FROM wa_messages m JOIN wa_contacts c ON c.id = m.contact_id
        WHERE m.clinic_id = ? AND m.direction = 'out' AND m.author = 'Pulso NPS' AND c.phone = ?`)
      .all(clinicId, patientPhone);
  }

  function todasMensagensNps() {
    return ctx.db.prepare("SELECT * FROM wa_messages WHERE clinic_id = ? AND direction = 'out' AND author = 'Pulso NPS'").all(clinicId);
  }

  let gateway = null;
  /** WhatsApp da clínica conectado por um gateway Evolution falso local (getStatus devolve connected). */
  async function conectarWhatsApp(responder) {
    gateway = await servidorLocal(responder);
    const c = await req("/api/admin/whatsapp/config", "PUT", { provider: "evolution", fields: { url: gateway.url, instancia: "teste", apiKey: "chave-teste" } });
    if (c.status !== 200) throw new Error(`whatsapp config: ${c.status} ${c.text.slice(0, 200)}`);
    const p = await req("/api/admin/whatsapp/provider", "POST", { provider: "evolution" });
    if (p.status !== 200) throw new Error(`whatsapp provider: ${p.status} ${p.text.slice(0, 200)}`);
    return gateway;
  }

  async function desconectarWhatsApp() {
    const p = await req("/api/admin/whatsapp/provider", "POST", { provider: "baileys" });
    if (p.status !== 200) throw new Error(`whatsapp baileys: ${p.status} ${p.text.slice(0, 200)}`);
  }

  async function varrer() {
    return envio.varrerEnvios(ctx.db, ctx.wa, ctx.relogio.agora());
  }

  async function fechar() {
    restaurar();
    if (gateway) await gateway.fechar();
    await ctx.fechar();
  }

  return {
    ...ctx,
    envio,
    clinicId,
    H,
    req,
    configurarNpsClinica,
    paciente,
    consulta,
    mudarStatus,
    pesquisasDa,
    mensagensNpsPara,
    todasMensagensNps,
    conectarWhatsApp,
    desconectarWhatsApp,
    varrer,
    fechar,
    gateway: () => gateway,
  };
}

/** Hora local hh:mm em America/Sao_Paulo. */
export function horaSp(iso) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}
export function dataSp(iso) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}
