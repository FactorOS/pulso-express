/**
 * Integração (Gint.1): o que só se prova com todas as partes juntas.
 * Unidade: RN29 (isolamento entre clínicas nas leituras do NPS) e RN47 (limite das rotas públicas que gravam).
 * Aceite (pelas rotas): CA65 (clínica B não lê nem altera a clínica A) e CA68 (confirmar, triagem e
 * proposta como no commit 54512f2; dos 21 POST somados, só o 21º recusado).
 * CA67 e CA69 são conferidos no resumo [OK]/[FAIL] da saída de npm test (ver o log da integração).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { prepararParte1, telefoneNovo } from "./_parte1.mjs";

const REF = "54512f2";
const SENHA_B = "senha-gestao-b-integracao-1";

/** Sem PULSO_PUBLIC_RATE_MAX (padrão 20) enquanto `fn` roda; devolve o valor anterior no fim. */
async function semLimiteConfigurado(fn, valor) {
  const antes = process.env.PULSO_PUBLIC_RATE_MAX;
  if (valor === undefined) delete process.env.PULSO_PUBLIC_RATE_MAX;
  else process.env.PULSO_PUBLIC_RATE_MAX = valor;
  try {
    return await fn();
  } finally {
    if (antes === undefined) delete process.env.PULSO_PUBLIC_RATE_MAX;
    else process.env.PULSO_PUBLIC_RATE_MAX = antes;
  }
}

/** Duas clínicas com pesquisa enviada, resposta de detrator, item na fila e configuração, tudo pelas rotas. */
async function montarDuasClinicas(ajuda, assert) {
  const relogio = ajuda.criarRelogio("2026-12-17T13:00:00.000Z"); // 10:00 em São Paulo
  const c = await prepararParte1(ajuda, { relogio });
  const A = c.clinicId;
  const HA = { ...c.H, "X-Clinic-Id": A };

  // Clínica A: configuração pela rota, WhatsApp conectado no gateway falso, paciente, consulta e conclusão.
  const cfgA = await c.req("/api/admin/nps/configuracoes", "PUT", { ativo: true, googleAtivo: false }, HA);
  assert.equal(cfgA.status, 200, `config A: ${cfgA.text.slice(0, 200)}`);
  const gw = await c.conectarWhatsApp();

  async function pesquisaRespondida(H, clinicId, { nome, nota, comentario }) {
    const pac = await c.req("/api/admin/patients", "POST", { name: nome, phone: telefoneNovo() }, H);
    assert.equal(pac.status, 201, `paciente ${nome}: ${pac.text.slice(0, 200)}`);
    const pid = pac.json.patient.id;
    const cons = await c.req(`/api/admin/patients/${pid}/consents`, "POST", { category: "communication_whatsapp", status: "granted" }, H);
    assert.equal(cons.status, 201, `consentimento ${nome}: ${cons.text.slice(0, 200)}`);
    const prof = c.db.prepare("SELECT id FROM professionals WHERE clinic_id = ? AND active = 1 ORDER BY created_at, id LIMIT 1").get(clinicId);
    const serv = c.db.prepare("SELECT id FROM services WHERE clinic_id = ? AND active = 1 ORDER BY created_at, id LIMIT 1").get(clinicId);
    const data = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(relogio.agora());
    const ap = await c.req("/api/admin/appointments", "POST", {
      professionalId: prof.id,
      serviceId: serv?.id,
      patientId: pid,
      startsAt: `${data}T08:00:00-03:00`,
      allowOverlap: true,
    }, H);
    assert.equal(ap.status, 201, `consulta ${nome}: ${ap.text.slice(0, 200)}`);
    const st = await c.req(`/api/admin/appointments/${ap.json.appointment.id}/status`, "POST", { status: "completed" }, H);
    assert.equal(st.status, 200, `concluir ${nome}: ${st.text.slice(0, 200)}`);
    relogio.avancar({ horas: 2, minutos: 5 });
    await c.varrer();
    const s = c.db.prepare("SELECT * FROM nps_surveys WHERE appointment_id = ?").get(ap.json.appointment.id);
    assert.equal(s?.status, "enviada", `pesquisa de ${nome} enviada: ${JSON.stringify(s)}`);
    const r = await c.http(`/api/public/nps/${s.token}/resposta`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nota, opcoes: [], comentario }),
    });
    assert.equal(r.status, 201, `resposta ${nome}: ${r.text.slice(0, 200)}`);
    const det = c.db.prepare("SELECT * FROM nps_detractors WHERE survey_id = ?").get(s.id);
    assert.ok(det, `item de detrator de ${nome}`);
    return { pacienteId: pid, survey: s, detrator: det };
  }

  const a = await pesquisaRespondida(HA, A, { nome: "Alícia Isolamento", nota: 3, comentario: "Comentário que só a clínica A pode ver" });

  // Clínica B: criada pela rota de clonar; gestão só da B, com login pela rota real.
  const clone = await c.req("/api/admin/agency/clinics/clone", "POST", { name: "Clínica B Isolamento", specialty: "Odontologia", city: "Curitiba", state: "PR" }, HA);
  assert.equal(clone.status, 201, `clonar: ${clone.text.slice(0, 200)}`);
  const B = clone.json.clinic.id;
  assert.notEqual(B, A);
  const { hashPassword } = await import("../../server/db.mjs");
  const uid = `usr_int_b_${Date.now().toString(36)}`;
  const email = `${uid}@integracao.teste`;
  const agoraIso = new Date().toISOString();
  c.db.prepare("INSERT INTO users (id, name, email, password_hash, role, default_clinic_id, active, created_at) VALUES (?, 'Gestão B', ?, ?, 'owner', ?, 1, ?)").run(uid, email, hashPassword(SENHA_B), B, agoraIso);
  c.db.prepare("INSERT INTO clinic_members (user_id, clinic_id, role, accesses, created_at) VALUES (?, ?, 'owner', 'gestao', ?)").run(uid, B, agoraIso);
  const login = await c.http("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: SENHA_B }) });
  assert.equal(login.status, 200, `login B: ${login.text.slice(0, 200)}`);
  const cookieB = (login.headers.get("set-cookie") || "").split(";")[0];
  const HB = { "Content-Type": "application/json", Cookie: cookieB, "X-Clinic-Id": B };
  const HBemA = { ...HB, "X-Clinic-Id": A };

  const cfgB = await c.req("/api/admin/nps/configuracoes", "PUT", { ativo: true }, HB);
  assert.equal(cfgB.status, 200, `config B: ${cfgB.text.slice(0, 200)}`);
  const wcfg = await c.req("/api/admin/whatsapp/config", "PUT", { provider: "evolution", fields: { url: gw.url, instancia: "teste-b", apiKey: "chave-b" } }, HB);
  assert.equal(wcfg.status, 200, `whatsapp B: ${wcfg.text.slice(0, 200)}`);
  const wprov = await c.req("/api/admin/whatsapp/provider", "POST", { provider: "evolution" }, HB);
  assert.equal(wprov.status, 200, `whatsapp provider B: ${wprov.text.slice(0, 200)}`);

  const b = await pesquisaRespondida(HB, B, { nome: "Bruna Isolamento", nota: 2, comentario: "Comentário da clínica B" });
  return { c, relogio, A, B, HA, HB, HBemA, a, b };
}

/** Extrai o servidor do commit 54512f2 numa pasta temporária só da integração, com o node_modules do repositório. */
function prepararReferencia(raiz) {
  const dir = path.join(os.tmpdir(), `pulso-ref-${REF}-integracao`);
  if (!fs.existsSync(path.join(dir, "server", "index.mjs"))) {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const tar = execFileSync("git", ["-C", raiz, "archive", REF, "server", "package.json"], { maxBuffer: 64 * 1024 * 1024 });
    execFileSync("tar", ["-x", "-C", dir], { input: tar });
    fs.symlinkSync(path.join(raiz, "node_modules"), path.join(dir, "node_modules"));
  }
  return dir;
}

/** App do commit 54512f2 com banco em memória, no mesmo formato de criarAppNps. */
async function appReferencia(raiz) {
  const dir = prepararReferencia(raiz);
  const { createApp } = await import(pathToFileURL(path.join(dir, "server", "index.mjs")).href);
  const { openDatabase } = await import(pathToFileURL(path.join(dir, "server", "db.mjs")).href);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-ref-int-"));
  const db = openDatabase(":memory:");
  const { app } = createApp({ db, silent: true, whatsappDir: path.join(tmp, "wa"), examesDir: path.join(tmp, "exames"), midiaDir: path.join(tmp, "midia") });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function http(url, opts = {}) {
    const res = await fetch(base + url, { redirect: "manual", ...opts });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { status: res.status, headers: res.headers, json, text };
  }
  async function entrar() {
    const r = await http("/api/auth/demo-login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    return { json: r.json, H: { "Content-Type": "application/json", Cookie: (r.headers.get("set-cookie") || "").split(";")[0] } };
  }
  return { db, http, entrar, fechar: () => new Promise((r) => server.close(() => { try { db.close(); } catch { /* já fechado */ } r(); })) };
}

const ISO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
const ISO_EM_TEXTO = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})/g;
const ID = /^[a-z]{2,8}_[0-9a-z]{8,}$/i;
const ALEATORIO = /token|txid|payload|qr|hash|secret|code$/i;
function normalizar(row) {
  const out = {};
  for (const [k, v] of Object.entries(row || {})) {
    if (ALEATORIO.test(k) && v) out[k] = "<aleatorio>";
    else if (typeof v === "string" && ISO.test(v)) out[k] = "<instante>";
    else if (typeof v === "string" && ID.test(v)) out[k] = "<id>";
    else if (typeof v === "string") out[k] = v.replace(ISO_EM_TEXTO, "<instante>");
    else out[k] = v;
  }
  return out;
}
function caminhos(v, pre = "") {
  if (Array.isArray(v)) return [`${pre}:array`];
  if (v && typeof v === "object") return Object.keys(v).sort().flatMap((k) => caminhos(v[k], pre ? `${pre}.${k}` : k));
  return [`${pre}:${v === null ? "null" : typeof v}`];
}

/**
 * Agenda pelo site, abre e grava confirmação, triagem e proposta; devolve o que cada passo respondeu
 * (código e forma) e o que ficou gravado (normalizado), e quantos POST públicos fez.
 */
async function fluxoPublico(ctx, assert) {
  const cli = ctx.db.prepare("SELECT id, slug FROM clinics ORDER BY created_at, id LIMIT 1").get();
  const pub = await ctx.http(`/api/public/clinic/${cli.slug}`);
  assert.equal(pub.status, 200, `clínica pública: ${pub.text.slice(0, 200)}`);
  const svc = pub.json.services.find((s) => !(s.depositCents > 0)) || pub.json.services[0];
  const prof = pub.json.professionals[0];
  const slots = await ctx.http(`/api/public/clinic/${cli.slug}/slots?serviceId=${svc.id}&professionalId=${prof.id}&days=14`);
  const livre = (slots.json.slots || []).find((s) => s.available !== false);
  assert.ok(livre, "há horário livre");
  const J = { "Content-Type": "application/json" };
  const passos = {};
  const anotar = (nome, r) => {
    passos[nome] = { status: r.status, forma: caminhos(r.json) };
  };
  const book = await ctx.http(`/api/public/clinic/${cli.slug}/book`, {
    method: "POST",
    headers: J,
    body: JSON.stringify({ serviceId: svc.id, professionalId: prof.id, startsAt: livre.startsAt, patientName: "Paciente Rotas Publicas", patientPhone: "11988770011", patientEmail: "rotas@pulso.test", chiefComplaint: "Dor nas costas" }),
  });
  assert.equal(book.status, 201, `book: ${book.text.slice(0, 200)}`);
  anotar("book", book);
  const aptId = book.json.appointment.id;
  const ct = book.json.appointment.confirmToken;
  const tt = book.json.appointment.triageToken;
  anotar("confirm GET", await ctx.http(`/api/public/confirm/${ct}`));
  anotar("confirm POST", await ctx.http(`/api/public/confirm/${ct}`, { method: "POST", headers: J, body: JSON.stringify({ action: "confirm" }) }));
  anotar("triage GET", await ctx.http(`/api/public/triage/${tt}`));
  anotar("triage POST", await ctx.http(`/api/public/triage/${tt}`, {
    method: "POST",
    headers: J,
    body: JSON.stringify({ chiefComplaint: "Dor lombar intensa", allergies: "Dipirona", medications: "Nenhum", consentLgpd: true }),
  }));
  const g = await ctx.entrar();
  const HG = { ...g.H, "X-Clinic-Id": cli.id };
  const prop = await ctx.http(`/api/admin/patients/${book.json.patient.id}/proposals`, {
    method: "POST",
    headers: HG,
    body: JSON.stringify({ title: "Plano Rotas Publicas", totalCents: 120000, depositCents: 20000, items: [{ name: svc.name, qty: 2, unitPriceCents: 60000 }] }),
  });
  assert.equal(prop.status, 201, `proposta: ${prop.text.slice(0, 200)}`);
  const pt = prop.json.proposal?.token || prop.json.proposal?.publicToken;
  anotar("proposal GET", await ctx.http(`/api/public/proposal/${pt}`));
  anotar("proposal POST", await ctx.http(`/api/public/proposal/${pt}`, { method: "POST", headers: J, body: JSON.stringify({ action: "accept" }) }));
  const gravado = {
    consulta: normalizar(ctx.db.prepare("SELECT * FROM appointments WHERE id = ?").get(aptId)),
    proposta: normalizar(ctx.db.prepare("SELECT * FROM proposals WHERE id = ?").get(prop.json.proposal.id)),
  };
  return { passos, gravado, tokens: { ct, tt, pt }, slug: cli.slug, postsPublicos: 4 };
}

export default async function ({ test, assert, ajuda }) {
  // ----------------------------- Unidade -----------------------------
  let cenario = null;
  await test("RN29 (NPS): leituras do NPS da clínica B (painel, comentários, fila, contagem e configuração) não trazem nenhum dado da clínica A", async () => {
    cenario = await montarDuasClinicas(ajuda, assert);
    const { c, A, B, a, b, relogio } = cenario;
    const { montarPainel, listarComentarios } = await import("../../server/routes-nps-painel.mjs");
    const { lerFilaDetratores, contarDetratores } = await import("../../server/routes-nps-detratores.mjs");
    const { lerConfigNps } = await import("../../server/nps-comum.mjs");
    const painelB = montarPainel(c.db, B, {}, relogio.agora());
    assert.equal(painelB.nps.respostas, 1, "o painel da B conta só a resposta da B");
    assert.ok(!JSON.stringify(painelB).includes("clínica A"), "painel da B sem o comentário da A");
    const comB = listarComentarios(c.db, B, { filtro: "todos", limite: 20 });
    const textosB = JSON.stringify(comB);
    assert.ok(textosB.includes("Comentário da clínica B") && !textosB.includes("clínica A pode ver"), "comentários da B só da B");
    const filaB = lerFilaDetratores(c.db, B, { agora: relogio.agora(), gestao: true });
    assert.deepEqual(filaB.map((i) => i.id), [b.detrator.id], "fila da B só com o item da B");
    const filaA = lerFilaDetratores(c.db, A, { agora: relogio.agora(), gestao: true });
    assert.ok(filaA.some((i) => i.id === a.detrator.id) && !filaA.some((i) => i.id === b.detrator.id), "fila da A sem o item da B");
    assert.equal(contarDetratores(c.db, B).novos, 1, "contagem da B só com a B");
    assert.equal(lerConfigNps(c.db, B).ativo, true);
  });

  await test("RN47: limite por IP só nos POST de book, confirm, triage e proposal, com contador compartilhado e PULSO_PUBLIC_RATE_MAX configurável (5 dá 429 no 6º POST; GET não conta)", async () => {
    const ctx = await ajuda.criarAppNps();
    try {
      await semLimiteConfigurado(async () => {
        const J = { "Content-Type": "application/json" };
        const posts = [
          () => ctx.http("/api/public/clinic/nao-existe/book", { method: "POST", headers: J, body: "{}" }),
          () => ctx.http("/api/public/confirm/token-inexistente", { method: "POST", headers: J, body: JSON.stringify({ action: "confirm" }) }),
          () => ctx.http("/api/public/triage/token-inexistente", { method: "POST", headers: J, body: "{}" }),
          () => ctx.http("/api/public/proposal/token-inexistente", { method: "POST", headers: J, body: JSON.stringify({ action: "accept" }) }),
        ];
        for (let i = 0; i < 10; i++) assert.notEqual((await ctx.http("/api/public/confirm/token-inexistente")).status, 429, "GET não conta");
        for (let i = 0; i < 5; i++) {
          const r = await posts[i % 4]();
          assert.notEqual(r.status, 429, `POST ${i + 1} dentro do limite`);
        }
        const sexto = await posts[1]();
        assert.equal(sexto.status, 429, "6º POST somado recusado");
        assert.equal(sexto.json?.code, "RATE_LIMITED");
        assert.ok(Number(sexto.headers.get("retry-after")) > 0, "Retry-After presente");
        assert.notEqual((await ctx.http("/api/public/triage/token-inexistente")).status, 429, "GET segue fora do limite");
      }, "5");
    } finally {
      await ctx.fechar();
    }
  });

  // ----------------------------- Aceite -----------------------------
  await test("CA65 (NPS): gestão da clínica B recebe 403 no painel, na fila, na mudança de status e nas configurações da clínica A; painel e fila dela mostram só a B; item e configuração da A não mudam", async () => {
    if (!cenario) cenario = await montarDuasClinicas(ajuda, assert);
    const { c, A, B, HB, HBemA, a, b } = cenario;
    try {
      const itemA = () => c.db.prepare("SELECT * FROM nps_detractors WHERE id = ?").get(a.detrator.id);
      const eventosA = () => c.db.prepare("SELECT COUNT(*) AS n FROM nps_detractor_events WHERE detractor_id = ?").get(a.detrator.id).n;
      const cfgA = () => c.db.prepare("SELECT * FROM nps_settings WHERE clinic_id = ?").get(A);
      const antes = { item: itemA(), eventos: eventosA(), cfg: cfgA() };

      const rotasA = [
        ["GET", "/api/admin/nps/painel"],
        ["GET", "/api/admin/nps/comentarios"],
        ["GET", "/api/admin/nps/detratores"],
        ["PATCH", `/api/admin/nps/detratores/${a.detrator.id}`, { status: "contatado" }],
        ["GET", "/api/admin/nps/configuracoes"],
        ["PUT", "/api/admin/nps/configuracoes", { ativo: false, textoMensagem: "Mudado pela B {link}" }],
        ["GET", "/api/admin/nps/resumo-raio-x"],
      ];
      for (const [m, url, corpo] of rotasA) {
        const r = await c.req(url, m, corpo, HBemA);
        assert.equal(r.status, 403, `${m} ${url} com a clínica A: ${r.status} ${r.text.slice(0, 120)}`);
        assert.ok(!r.text.includes("Alícia") && !r.text.includes("clínica A pode ver"), `${m} ${url} sem dado da A`);
      }

      const painel = await c.req("/api/admin/nps/painel", "GET", undefined, HB);
      assert.equal(painel.status, 200);
      assert.equal(painel.json.nps.respostas, 1, "painel da B com só a resposta da B");
      assert.ok(!painel.text.includes("clínica A pode ver") && !painel.text.includes("Alícia"), "painel da B sem dado da A");
      const fila = await c.req("/api/admin/nps/detratores", "GET", undefined, HB);
      assert.equal(fila.status, 200);
      assert.deepEqual(fila.json.itens.map((i) => i.id), [b.detrator.id], "fila da B só com o item da B");
      assert.ok(!fila.text.includes("Alícia") && !fila.text.includes("clínica A pode ver"), "fila da B sem dado da A");
      const patchPelaB = await c.req(`/api/admin/nps/detratores/${a.detrator.id}`, "PATCH", { status: "contatado" }, HB);
      assert.equal(patchPelaB.status, 404, "item da A pela clínica B não é achado");

      assert.deepEqual(itemA(), antes.item, "item da A não mudou");
      assert.equal(eventosA(), antes.eventos, "histórico do item da A não mudou");
      assert.deepEqual(cfgA(), antes.cfg, "configuração da A não mudou");
      assert.equal(itemA().status, "novo");
    } finally {
      await c.fechar();
    }
  });

  await test("CA68: /confirmar, /triagem e /p abrem e gravam como no commit 54512f2; dos 21 POST públicos somados (book, confirm, triage, proposal) só o 21º é recusado, com PULSO_PUBLIC_RATE_MAX não definido", async () => {
    const ref = await appReferencia(ajuda.RAIZ);
    const ctx = await ajuda.criarAppNps();
    try {
      const antigo = await fluxoPublico(ref, assert);
      await semLimiteConfigurado(async () => {
        const novo = await fluxoPublico(ctx, assert);
        // Gravam e respondem como no commit 54512f2.
        assert.deepEqual(novo.passos, antigo.passos, "mesmos códigos e campos de resposta do commit 54512f2");
        assert.deepEqual(novo.gravado, antigo.gravado, "mesmos valores gravados na consulta e na proposta");
        for (const [nome, p] of Object.entries(novo.passos)) assert.ok(p.status >= 200 && p.status < 300, `${nome} respondeu ${p.status}`);

        // As três páginas abrem (HTML do front) e o roteador do front as reconhece como antes.
        for (const url of [`/confirmar/${novo.tokens.ct}`, `/triagem/${novo.tokens.tt}`, `/p/${novo.tokens.pt}`]) {
          const r = await ctx.http(url);
          assert.equal(r.status, 200, `${url} abre`);
          assert.match(r.headers.get("content-type") || "", /text\/html/, `${url} é a página do front`);
        }
        const dirRouter = path.join(ajuda.RAIZ, "src", "lib");
        const rotaNova = await ajuda.importarFront({ entrada: path.join(dirRouter, "router.ts") });
        const rotaAntiga = await ajuda.importarFront({
          contents: execFileSync("git", ["-C", ajuda.RAIZ, "show", `${REF}:src/lib/router.ts`], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }),
          resolveDir: dirRouter,
        });
        for (const url of ["/confirmar/abc123", "/triagem/abc123", "/p/abc123"]) {
          assert.deepEqual(rotaNova.parseRoute(url), rotaAntiga.parseRoute(url), `parseRoute(${url}) igual ao commit 54512f2`);
        }

        // Já houve 4 POST públicos do mesmo IP; mais 16 somados entre as quatro rotas passam, o 21º é recusado.
        const J = { "Content-Type": "application/json" };
        const posts = [
          () => ctx.http(`/api/public/clinic/${novo.slug}/book`, { method: "POST", headers: J, body: "{}" }),
          () => ctx.http(`/api/public/confirm/${novo.tokens.ct}`, { method: "POST", headers: J, body: JSON.stringify({ action: "confirm" }) }),
          () => ctx.http(`/api/public/triage/${novo.tokens.tt}`, { method: "POST", headers: J, body: "{}" }),
          () => ctx.http(`/api/public/proposal/${novo.tokens.pt}`, { method: "POST", headers: J, body: JSON.stringify({ action: "accept" }) }),
        ];
        let n = novo.postsPublicos;
        while (n < 20) {
          const r = await posts[n % 4]();
          n += 1;
          assert.notEqual(r.status, 429, `POST ${n} de 21 não é recusado pelo limitador`);
        }
        const r21 = await posts[0]();
        assert.equal(r21.status, 429, "o 21º POST somado é recusado");
        assert.equal(r21.json?.code, "RATE_LIMITED");
      });
    } finally {
      await ctx.fechar();
      await ref.fechar();
    }
  });
}
