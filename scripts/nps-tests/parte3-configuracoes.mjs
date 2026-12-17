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
    // Integração: os dados de exemplo da demo (parte 6, CA66) ligam o NPS da clínica demo num banco em
    // arquivo; aqui a clínica demo faz o papel de uma clínica real de antes da entrega, então ficam desligados.
    const demoNpsAntes = process.env.PULSO_DEMO_NPS;
    process.env.PULSO_DEMO_NPS = "0";
    const restaurarDemoNps = () => {
      if (demoNpsAntes === undefined) delete process.env.PULSO_DEMO_NPS;
      else process.env.PULSO_DEMO_NPS = demoNpsAntes;
    };
    const dir = path.join(RAIZ, "node_modules", ".cache", "nps-parte3");
    fs.mkdirSync(dir, { recursive: true });
    const arquivo = path.join(dir, `antiga-${process.pid}.sqlite`);
    for (const f of [arquivo, `${arquivo}-wal`, `${arquivo}-shm`]) fs.rmSync(f, { force: true });
    // Instalação de antes da entrega: a clínica demo nasce, e as tabelas do NPS ainda não existiam.
    // createApp recebe o banco pronto; o ctx.db da ajuda é outro, então o teste guarda o seu.
    const dbAntes = openDatabase(arquivo);
    const antes = await criarAppNps({ db: dbAntes });
    const g0 = await antes.entrar();
    assert.equal(g0.status, 200);
    const clinicaAntiga = dbAntes.prepare("SELECT id FROM clinics ORDER BY created_at LIMIT 1").get().id;
    dbAntes.exec("PRAGMA foreign_keys = OFF");
    for (const t of ["nps_detractor_events", "nps_detractors", "nps_responses", "nps_surveys", "nps_settings"]) dbAntes.exec(`DROP TABLE IF EXISTS ${t}`);
    await antes.fechar();
    dbAntes.close();
    // A entrega sobe sobre o banco antigo; depois a gestão cria uma clínica nova.
    const dbDepois = openDatabase(arquivo);
    const ctx = await criarAppNps({ db: dbDepois });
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
      restaurarDemoNps();
      await ctx.fechar();
      try {
        dbDepois.close();
      } catch {
        /* já fechado */
      }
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
      const clinicaA = ctx.db.prepare("SELECT id FROM clinics ORDER BY created_at LIMIT 1").get()?.id;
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

  // G3.2>>
  await test("RN39: texto sem {link} é recusado com mensagem e o texto anterior continua valendo", async () => {
    assert.equal(cfgMod.validarTextoMensagem("Oi {paciente}, responda!").code, "MESSAGE_LINK_REQUIRED");
    assert.equal(cfgMod.validarTextoMensagem(`${"x".repeat(601)}`).code, "MESSAGE_LINK_REQUIRED");
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const anterior = (await ctx.http(URL_CFG, { headers: g.H })).json.textoMensagem;
      const r = await put(ctx, g.H, { textoMensagem: "Olá {paciente}, como foi a consulta?" });
      assert.equal(r.status, 400);
      assert.equal(r.json.code, "MESSAGE_LINK_REQUIRED");
      assert.ok(/\{link\}/.test(r.json.error), "a mensagem fala do {link}");
      assert.equal((await ctx.http(URL_CFG, { headers: g.H })).json.textoMensagem, anterior);
    } finally {
      await ctx.fechar();
    }
  });

  await test("RN40: texto com {link} e 601 caracteres não é salvo; com {link} e 600 é salvo", async () => {
    const com600 = "{link} " + "a".repeat(600 - 7);
    const com601 = com600 + "b";
    assert.equal(cfgMod.contarCaracteres(com600), 600);
    assert.equal(cfgMod.validarTextoMensagem(com601).code, "MESSAGE_TOO_LONG");
    assert.equal(cfgMod.validarTextoMensagem(com600), null);
    // emoji conta como um caractere, como no banco
    assert.equal(cfgMod.contarCaracteres("👉 {link}"), 8);
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const anterior = (await ctx.http(URL_CFG, { headers: g.H })).json.textoMensagem;
      const r1 = await put(ctx, g.H, { textoMensagem: com601 });
      assert.equal(r1.status, 400);
      assert.equal(r1.json.code, "MESSAGE_TOO_LONG");
      assert.equal((await ctx.http(URL_CFG, { headers: g.H })).json.textoMensagem, anterior);
      const r2 = await put(ctx, g.H, { textoMensagem: com600 });
      assert.equal(r2.status, 200, r2.text);
      assert.equal((await ctx.http(URL_CFG, { headers: g.H })).json.textoMensagem, com600);
    } finally {
      await ctx.fechar();
    }
  });

  async function agendarDuas(ctx, relogio) {
    // As duas consultas da clínica da gestão (a demo tem mais de uma clínica).
    const clinica = ctx.db.prepare("SELECT id FROM clinics ORDER BY created_at LIMIT 1").get().id;
    const ap = ctx.db.prepare("SELECT id, clinic_id, patient_id, professional_id FROM appointments WHERE clinic_id = ? AND patient_id IS NOT NULL ORDER BY starts_at LIMIT 2").all(clinica);
    assert.equal(ap.length, 2, "a clínica demo tem consultas");
    const agora = relogio.iso();
    const daqui2h = new Date(relogio.agora().getTime() + 2 * 3600_000).toISOString();
    for (const [i, a] of ap.entries()) {
      ctx.db.prepare(`INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, token, status, concluida_em, agendada_para, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'agendada', ?, ?, ?)`).run(`nps_p3_${i}`, a.clinic_id, a.id, a.patient_id, a.professional_id, `tok_p3_${i}_${process.pid}`, agora, daqui2h, agora);
    }
    return ap;
  }

  await test("RN7: desligar o NPS cancela as pesquisas agendadas na mesma transação do salvar", async () => {
    const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
    const ctx = await criarAppNps({ relogio });
    try {
      const g = await ctx.entrar();
      await agendarDuas(ctx, relogio);
      const r = await put(ctx, g.H, { ativo: false });
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.canceladas, 2);
      const linhas = ctx.db.prepare("SELECT status, motivo, cancelada_em FROM nps_surveys WHERE id LIKE 'nps_p3_%'").all();
      assert.deepEqual(linhas.map((l) => [l.status, l.motivo, l.cancelada_em]), [
        ["cancelada", "nps_desligado", relogio.iso()],
        ["cancelada", "nps_desligado", relogio.iso()],
      ]);
      // Salvar inválido não cancela nada (nada é gravado).
      ctx.db.prepare("UPDATE nps_surveys SET status = 'agendada', motivo = NULL, cancelada_em = NULL WHERE id LIKE 'nps_p3_%'").run();
      const ruim = await put(ctx, g.H, { ativo: false, textoMensagem: "sem link" });
      assert.equal(ruim.status, 400);
      assert.equal(ctx.db.prepare("SELECT COUNT(*) AS n FROM nps_surveys WHERE status = 'agendada' AND id LIKE 'nps_p3_%'").get().n, 2);
    } finally {
      await ctx.fechar();
    }
  });

  await test("CA14: com duas pesquisas agendadas para daqui a 2 h, a gestão desliga e salva; passada a hora, as duas estão canceladas e nenhuma mensagem de pesquisa é enviada", async () => {
    const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
    const ctx = await criarAppNps({ relogio });
    try {
      const g = await ctx.entrar();
      assert.equal((await ctx.http(URL_CFG, { headers: g.H })).json.ativo, true, "NPS ligado");
      await agendarDuas(ctx, relogio);
      const msgsAntes = ctx.db.prepare("SELECT COUNT(*) AS n FROM wa_messages WHERE direction = 'out'").get().n;
      const r = await put(ctx, g.H, { ativo: false });
      assert.equal(r.status, 200, r.text);
      relogio.avancar({ horas: 2, minutos: 5 });
      const { varrerEnvios } = await import("../../server/nps-envio.mjs");
      await varrerEnvios(ctx.db, ctx.wa, relogio.agora());
      const linhas = ctx.db.prepare("SELECT status, enviada_em FROM nps_surveys WHERE id LIKE 'nps_p3_%'").all();
      assert.deepEqual(linhas.map((l) => l.status), ["cancelada", "cancelada"]);
      assert.ok(linhas.every((l) => l.enviada_em === null), "nenhuma enviada");
      assert.equal(ctx.db.prepare("SELECT COUNT(*) AS n FROM wa_messages WHERE direction = 'out'").get().n, msgsAntes, "nenhuma mensagem sai");
    } finally {
      await ctx.fechar();
    }
  });
  // <<G3.2

  // G3.3>>
  await test("API12 e API13 (ADR8): Meu perfil lê e salva o telefone; inválido dá 400; sem o campo não muda", async () => {
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const P = "/api/admin/me/perfil";
      const putP = (b) => ctx.http(P, { method: "PUT", headers: g.H, body: JSON.stringify(b) });
      assert.equal((await ctx.http(P, { headers: g.H })).json.user.phone, "");
      const ruim = await putP({ phone: "123" });
      assert.equal(ruim.status, 400);
      assert.equal(ruim.json.code, "INVALID_PHONE");
      const ok = await putP({ phone: "(11) 98888-7777" });
      assert.equal(ok.status, 200, ok.text);
      assert.equal(ok.json.user.phone, "11988887777");
      assert.equal((await putP({ name: "Dra. Helena Vilar" })).json.user.phone, "11988887777", "sem o campo, não muda");
      assert.equal((await putP({ phone: "" })).json.user.phone, "", "vazio apaga");
    } finally {
      await ctx.fechar();
    }
  });

  await test("CA63: Enviar teste para meu WhatsApp manda o texto configurado ao telefone da gestão pelo WhatsApp da clínica; nenhum paciente recebe", async () => {
    const recebidas = [];
    const gateway = http.createServer((req, res) => {
      let corpo = "";
      req.on("data", (c) => (corpo += c));
      req.on("end", () => {
        try {
          recebidas.push({ url: req.url, ...JSON.parse(corpo || "{}") });
        } catch {
          recebidas.push({ url: req.url });
        }
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ key: { id: `msg_${recebidas.length}` } }));
      });
    });
    await new Promise((r) => gateway.listen(0, "127.0.0.1", r));
    const anterior = process.env.PULSO_ALLOW_PRIVATE_GATEWAYS;
    process.env.PULSO_ALLOW_PRIVATE_GATEWAYS = "1";
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const T = (b) => ctx.http("/api/admin/nps/teste", { method: "POST", headers: g.H, body: JSON.stringify(b || {}) });
      const texto = "Teste {paciente} com {profissional} na {clinica}: {link}";
      assert.equal((await put(ctx, g.H, { textoMensagem: texto })).status, 200);
      const semTel = await T();
      assert.equal(semTel.status, 400);
      assert.equal(semTel.json.code, "USER_PHONE_MISSING");
      assert.equal((await ctx.http("/api/admin/nps/configuracoes", { headers: g.H })).json.usuarioTemTelefone, false);
      await ctx.http("/api/admin/me/perfil", { method: "PUT", headers: g.H, body: JSON.stringify({ phone: "11977776666" }) });
      const desconectado = await T();
      assert.equal(desconectado.status, 409);
      assert.equal(desconectado.json.code, "WHATSAPP_DISCONNECTED");
      const con = await ctx.http("/api/admin/whatsapp/config", {
        method: "PUT",
        headers: g.H,
        body: JSON.stringify({ provider: "evolution", fields: { url: `http://127.0.0.1:${gateway.address().port}`, instancia: "clinica", apiKey: "chave-de-teste" } }),
      });
      assert.equal(con.status, 200, con.text);
      const cfg = (await ctx.http("/api/admin/nps/configuracoes", { headers: g.H })).json;
      assert.equal(cfg.whatsappConectado, true);
      assert.equal(cfg.usuarioTemTelefone, true);
      const r = await T();
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.enviado, true);
      assert.equal(recebidas.length, 1, "uma mensagem só");
      assert.match(String(recebidas[0].number), /11977776666$/, "para o telefone da gestão");
      const nome = ctx.db.prepare("SELECT u.name FROM users u WHERE u.phone = '11977776666'").get().name;
      assert.ok(recebidas[0].text.startsWith(`Teste ${nome} com `), recebidas[0].text);
      assert.ok(recebidas[0].text.includes("/n/teste"), "link de exemplo no lugar do {link}");
      assert.ok(!/\{(paciente|profissional|clinica|link)\}/.test(recebidas[0].text), "variáveis trocadas");
      const pacientes = ctx.db.prepare("SELECT phone FROM patients WHERE phone IS NOT NULL AND phone != ''").all().map((p) => String(p.phone).replace(/\D/g, ""));
      assert.ok(!recebidas.some((m) => pacientes.some((p) => p && String(m.number).endsWith(p.slice(-8)))), "nenhum paciente recebe");
    } finally {
      await ctx.fechar();
      await new Promise((r) => gateway.close(() => r()));
      if (anterior === undefined) delete process.env.PULSO_ALLOW_PRIVATE_GATEWAYS;
      else process.env.PULSO_ALLOW_PRIVATE_GATEWAYS = anterior;
    }
  });
  // <<G3.3
  void comum;
}
