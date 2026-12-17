/**
 * Parte 3 do NPS: configurações (API1, API2), envio de teste (API3) e telefone no Meu perfil
 * (API12, API13). Unidade: uma por regra (RN7, RN30, RN39, RN40, RN41, RN42). Aceite pelas rotas:
 * CA14, CA61 e CA63. Os critérios de tela (CA59, CA60, CA62, CA64) estão em parte3-tela.mjs.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, RAIZ } = ajuda;
  const { openDatabase, NPS_TEXTO_PADRAO } = await import("../../server/db.mjs");
  const comum = await import("../../server/nps-comum.mjs");
  const cfgMod = await import("../../server/routes-nps-config.mjs");
  const URL_CFG = "/api/admin/nps/configuracoes";
  const comClinica = (H, id) => ({ ...H, "X-Clinic-Id": id });
  const put = (ctx, H, body) => ctx.http(URL_CFG, { method: "PUT", headers: H, body: JSON.stringify(body) });

  // ------------------------------- G3.1 -------------------------------
  await test("RN42: clínica que já existia fica com o NPS desligado e a nova ligada; nas duas 2 h, 90 dias, 7 dias e Gestão e profissional avaliado", async () => {
    const dir = path.join(RAIZ, "node_modules", ".cache", "nps-parte3");
    fs.mkdirSync(dir, { recursive: true });
    const arquivo = path.join(dir, `antiga-${process.pid}.sqlite`);
    for (const f of [arquivo, `${arquivo}-wal`, `${arquivo}-shm`]) fs.rmSync(f, { force: true });
    // Instalação de antes da entrega: a clínica demo nasce, e as tabelas do NPS ainda não existiam.
    const antes = await criarAppNps({ db: openDatabase(arquivo) });
    const g0 = await antes.entrar();
    assert.equal(g0.status, 200);
    const clinicaAntiga = g0.json?.clinic?.id || antes.db.prepare("SELECT id FROM clinics ORDER BY created_at LIMIT 1").get().id;
    antes.db.exec("PRAGMA foreign_keys = OFF");
    for (const t of ["nps_detractor_events", "nps_detractors", "nps_responses", "nps_surveys", "nps_settings"]) antes.db.exec(`DROP TABLE IF EXISTS ${t}`);
    await antes.fechar();
    // A entrega sobe sobre o banco antigo; depois a gestão cria uma clínica nova.
    const ctx = await criarAppNps({ db: openDatabase(arquivo) });
    try {
      const g = await ctx.entrar();
      const nova = await ctx.http("/api/admin/agency/clinics", { method: "POST", headers: g.H, body: JSON.stringify({ name: "Clínica Nova Depois" }) });
      assert.equal(nova.status, 201, nova.text);
      const velha = await ctx.http(URL_CFG, { headers: comClinica(g.H, clinicaAntiga) });
      const novaCfg = await ctx.http(URL_CFG, { headers: comClinica(g.H, nova.json.clinic.id) });
      assert.equal(velha.status, 200, velha.text);
      assert.equal(novaCfg.status, 200, novaCfg.text);
      assert.equal(velha.json.ativo, false, "clínica que já existia: desligado");
      assert.equal(novaCfg.json.ativo, true, "clínica criada depois: ligado");
      for (const c of [velha.json, novaCfg.json]) {
        assert.equal(c.tempoEnvioMin, 120);
        assert.equal(c.intervaloDias, 90);
        assert.equal(c.validadeDias, 7);
        assert.equal(c.quemVeComentarios, "gestao_e_profissional");
        assert.equal(c.consentimentoObrigatorio, true);
        assert.equal(c.textoMensagem, NPS_TEXTO_PADRAO);
      }
    } finally {
      await ctx.fechar();
      for (const f of [arquivo, `${arquivo}-wal`, `${arquivo}-shm`]) fs.rmSync(f, { force: true });
    }
  });

  await test("RN41: o consentimento continua obrigatório mesmo quando o salvar pede para desligá-lo", async () => {
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const r = await put(ctx, g.H, { consentimentoObrigatorio: false, intervaloDias: 45 });
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.config.consentimentoObrigatorio, true);
      assert.equal(r.json.config.intervaloDias, 45);
      const lido = await ctx.http(URL_CFG, { headers: g.H });
      assert.equal(lido.json.consentimentoObrigatorio, true);
      const colunas = ctx.db.prepare("PRAGMA table_info(nps_settings)").all().map((c) => c.name);
      assert.ok(!colunas.some((c) => /consent/i.test(c)), "o consentimento não é gravável");
    } finally {
      await ctx.fechar();
    }
  });

  await test("RN30: recepção, enfermagem e profissional recebem 403 ao ler e ao salvar; só a gestão mexe", async () => {
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const antes = (await ctx.http(URL_CFG, { headers: g.H })).json;
      for (const papel of ["recepcao", "enfermagem", "medico"]) {
        const u = await ctx.entrar(papel);
        assert.equal(u.status, 200, `login ${papel}`);
        assert.equal((await ctx.http(URL_CFG, { headers: u.H })).status, 403, `GET ${papel}`);
        assert.equal((await put(ctx, u.H, { ativo: false, intervaloDias: 10 })).status, 403, `PUT ${papel}`);
      }
      const depois = (await ctx.http(URL_CFG, { headers: g.H })).json;
      assert.equal(depois.ativo, antes.ativo);
      assert.equal(depois.intervaloDias, antes.intervaloDias);
    } finally {
      await ctx.fechar();
    }
  });

  await test("CA61: gestão da clínica B e recepção, enfermagem e profissional da A recebem 403 e a configuração da A não muda; a gestão da A lê e salva", async () => {
    const ctx = await criarAppNps();
    try {
      const gA = await ctx.entrar();
      const clinicaA = gA.json?.clinic?.id || ctx.db.prepare("SELECT clinic_id FROM clinic_members WHERE user_id = ? LIMIT 1").get(gA.json?.user?.id)?.clinic_id;
      assert.ok(clinicaA, "clínica A");
      const b = await ctx.http("/api/admin/agency/clinics", { method: "POST", headers: gA.H, body: JSON.stringify({ name: "Clínica B" }) });
      assert.equal(b.status, 201, b.text);
      const clinicaB = b.json.clinic.id;
      const email = `gestao.b.${process.pid}@teste.pulso`;
      const senha = "senha-da-gestao-b-123";
      const cad = await ctx.http("/api/admin/acessos", {
        method: "POST",
        headers: comClinica(gA.H, clinicaB),
        body: JSON.stringify({ name: "Gestora da Clínica B", email, password: senha, accesses: ["gestao"] }),
      });
      assert.equal(cad.status, 201, cad.text);
      const login = await ctx.http("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: senha }) });
      assert.equal(login.status, 200, login.text);
      const HB = { "Content-Type": "application/json", Cookie: (login.headers.get("set-cookie") || "").split(";")[0] };

      const antes = ctx.db.prepare("SELECT * FROM nps_settings WHERE clinic_id = ?").get(clinicaA) || null;
      const tentativas = [["gestão da B", comClinica(HB, clinicaA)]];
      for (const papel of ["recepcao", "enfermagem", "medico"]) tentativas.push([papel, comClinica((await ctx.entrar(papel)).H, clinicaA)]);
      for (const [quem, H] of tentativas) {
        assert.equal((await ctx.http(URL_CFG, { headers: H })).status, 403, `GET ${quem}`);
        assert.equal((await put(ctx, H, { ativo: false, tempoEnvioMin: 30 })).status, 403, `PUT ${quem}`);
      }
      const depois = ctx.db.prepare("SELECT * FROM nps_settings WHERE clinic_id = ?").get(clinicaA) || null;
      assert.deepEqual(depois && { ...depois }, antes && { ...antes }, "a configuração da clínica A não muda");

      const lido = await ctx.http(URL_CFG, { headers: comClinica(gA.H, clinicaA) });
      assert.equal(lido.status, 200, lido.text);
      const salvo = await put(ctx, comClinica(gA.H, clinicaA), { tempoEnvioMin: 30 });
      assert.equal(salvo.status, 200, salvo.text);
      assert.equal(salvo.json.config.tempoEnvioMin, 30);
      assert.equal(ctx.db.prepare("SELECT tempo_envio_min FROM nps_settings WHERE clinic_id = ?").get(clinicaA).tempo_envio_min, 30);
    } finally {
      await ctx.fechar();
    }
  });
  // <<G3.1


  void comum;
}
