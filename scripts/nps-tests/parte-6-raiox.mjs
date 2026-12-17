/**
 * Testes da parte 6 do NPS: resumo do Raio-X (API6, RN27, CA44), card e chip no Raio-X do Dia
 * (CA43, CA44, CA45) e dados de exemplo da clínica demo (CA66).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { criarMes, criarResposta, idsDaClinica, limparNps } from "./_parte6-dados.mjs";

const REF = "54512f2";

/** Empacota um arquivo do front para o Node, com CSS e imagens vazios (o teste olha o HTML). */
async function empacotar(RAIZ, { entrada, contents, resolveDir }) {
  const esbuild = await import("esbuild");
  const opts = {
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    external: ["react", "react-dom", "react/jsx-runtime", "lucide-react"],
    loader: { ".css": "empty", ".png": "empty", ".webp": "empty", ".svg": "empty" },
    logLevel: "silent",
  };
  const r = contents
    ? await esbuild.build({ ...opts, stdin: { contents, resolveDir, loader: "tsx", sourcefile: "entrada.tsx" } })
    : await esbuild.build({ ...opts, entryPoints: [entrada] });
  const js = r.outputFiles.find((f) => f.path.endsWith(".js") || !f.path.endsWith(".css")) || r.outputFiles[0];
  const pasta = path.join(RAIZ, "node_modules", ".cache", "nps-tests");
  fs.mkdirSync(pasta, { recursive: true });
  const arquivo = path.join(pasta, `p6-${process.pid}-${Math.random().toString(36).slice(2)}.mjs`);
  fs.writeFileSync(arquivo, js.text);
  try {
    return await import(arquivo);
  } finally {
    fs.rmSync(arquivo, { force: true });
  }
}

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const raiox = await import("../../server/routes-nps-raiox.mjs");
  const comum = await import("../../server/nps-comum.mjs");

  const relogio = criarRelogio("2026-12-17T13:00:00.000Z"); // quinta-feira, 10:00 em São Paulo
  const ctx = await criarAppNps({ relogio });
  const { db, http, entrar } = ctx;
  const ids = idsDaClinica(db);
  const diasAtras = (d, h = 0) => new Date(relogio.agora().getTime() - (d * 24 + h) * 3600_000).toISOString();

  try {
    // ------------------------------------------------------------------ G6.1
    await test("RN27 (NPS, R20): o número do Raio-X conta todos os Novo, sem janela de 7 dias; Contatado e Resolvido não contam", async () => {
      limparNps(db);
      const antigo = criarResposta(db, ids, { nota: 2, respondidaEm: diasAtras(20), comentario: "Ninguém retornou", status: "novo" });
      criarResposta(db, ids, { nota: 5, respondidaEm: diasAtras(1), status: "novo" });
      criarResposta(db, ids, { nota: 6, respondidaEm: diasAtras(0, 2), status: "novo" });
      const contatado = criarResposta(db, ids, { nota: 4, respondidaEm: diasAtras(2), status: "contatado" });
      const resolvido = criarResposta(db, ids, { nota: 1, respondidaEm: diasAtras(3), status: "resolvido" });

      const r = raiox.resumoRaioX(db, ids.clinicId, relogio.agora());
      assert.equal(r.detratores.novos, 3, "3 itens Novo, qualquer que seja a data da resposta");
      assert.equal(r.detratores.abertos, 4, "abertos = Novo + Contatado (D9)");
      assert.equal(r.itens.length, r.detratores.novos, "a lista tem os mesmos itens contados");
      const idsLista = r.itens.map((i) => i.id);
      assert.ok(idsLista.includes(antigo.detId), "o item respondido há 20 dias continua na contagem");
      assert.ok(!idsLista.includes(contatado.detId), "Contatado não conta");
      assert.ok(!idsLista.includes(resolvido.detId), "Resolvido não conta");
      // Igual à aba Detratores: os Novo da fila, na ordem da aba (ADR10).
      const fila = db.prepare("SELECT id, status, entrou_em, contatado_em, resolvido_em FROM nps_detractors WHERE clinic_id = ?").all(ids.clinicId);
      const novosDaAba = comum.ordenarFilaDetratores(fila, relogio.agora()).filter((i) => i.status === "novo").map((i) => i.id);
      assert.deepEqual(idsLista, novosDaAba, "mesmos itens e ordem dos Novo da aba Detratores");
    });

    await test("CA44 (NPS, R21; API6): com 13 Novo e 1 Contatado, GET /api/admin/nps/resumo-raio-x devolve detratores.novos 13 e os 13 itens, sem o Contatado", async () => {
      limparNps(db);
      const novos = [];
      // 4 atrasados (mais de 1 dia útil na fila) e 9 recentes, com comentários longos e curtos.
      const horas = [200, 150, 120, 80, 20, 18, 12, 10, 8, 6, 4, 2, 1];
      horas.forEach((h, k) => {
        novos.push(
          criarResposta(db, ids, {
            nota: k % 7,
            respondidaEm: diasAtras(0, h),
            comentario: k === 0 ? "Esperei muito tempo na recepção e ninguém me avisou do atraso. ".repeat(4) : k % 3 ? `Comentário ${k}` : null,
            status: "novo",
            i: k,
          }),
        );
      });
      const contatado = criarResposta(db, ids, { nota: 3, respondidaEm: diasAtras(1), status: "contatado" });

      const { H } = await entrar();
      const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.detratores.novos, 13, "o chip mostra Detratores (13)");
      assert.equal(r.json.itens.length, 13, "itens.length = detratores.novos, sem limite de 12");
      assert.equal(r.json.detratores.abertos, 14);
      const idsLista = r.json.itens.map((i) => i.id);
      assert.ok(!idsLista.includes(contatado.detId), "o item Contatado não aparece");
      assert.deepEqual([...idsLista].sort(), novos.map((n) => n.detId).sort(), "todos os 13 Novo");
      for (const item of r.json.itens) {
        assert.equal(typeof item.nota, "number", "cada item tem a nota");
        assert.ok(item.nota >= 0 && item.nota <= 6);
        assert.ok(item.servico, "cada item tem o serviço");
        assert.equal(typeof item.trecho, "string", "cada item tem o trecho do comentário");
        assert.ok(item.trecho.length <= 120, "trecho até 120 caracteres");
        assert.match(item.telefone, /^\d{10,13}$/, "telefone em dígitos para o wa.me do botão WhatsApp");
        assert.ok(item.pacientePrimeiroNome && !item.pacientePrimeiroNome.includes(" "));
        assert.ok(!Number.isNaN(Date.parse(item.respondidaEm)) && !Number.isNaN(Date.parse(item.consultaEm)) && !Number.isNaN(Date.parse(item.entrouEm)));
      }
      // Ordem dos Novo da aba (ADR10): atrasados por entrou_em crescente, depois os demais por entrou_em decrescente.
      const atrasados = r.json.itens.filter((i) => i.atrasado);
      const recentes = r.json.itens.filter((i) => !i.atrasado);
      assert.ok(atrasados.length >= 3, "há atrasados no cenário");
      assert.deepEqual(r.json.itens.slice(0, atrasados.length).map((i) => i.atrasado), atrasados.map(() => true), "atrasados primeiro");
      for (let k = 1; k < atrasados.length; k += 1) assert.ok(atrasados[k - 1].entrouEm <= atrasados[k].entrouEm, "atrasados: mais antigo primeiro");
      for (let k = 1; k < recentes.length; k += 1) assert.ok(recentes[k - 1].entrouEm >= recentes[k].entrouEm, "Novo: mais recente primeiro");
      // O chip é extra: o contrato de /overview não ganha detratores (R41).
      const ov = await http("/api/admin/overview", { headers: H });
      assert.equal(ov.status, 200);
      assert.ok(ov.json.immediateActions.length <= 12);
      assert.ok(ov.json.immediateActions.every((a) => ["pending_deposit", "unconfirmed_24h", "waiting_room", "stalled_proposal", "overdue_return"].includes(a.kind)));
    });

    await test("API6 (NPS, RN46): só a gestão lê o resumo do Raio-X; recepção e profissional recebem 403", async () => {
      for (const como of ["recepcao", "medico"]) {
        const { H, status } = await entrar(como);
        assert.equal(status, 200, `login ${como}`);
        const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
        assert.equal(r.status, 403, `${como}: ${r.text}`);
      }
    });

    await test("API6 (NPS, D10): NPS do mês por respondida_em no fuso, variação contra o mês anterior e classificação por zona", async () => {
      limparNps(db);
      criarMes(db, ids, "2026-12-10T15:00:00.000Z", { p: 7, n: 2, d: 1 });
      criarMes(db, ids, "2026-11-10T15:00:00.000Z", { p: 5, n: 3, d: 2 });
      // 30/11 22:30 em São Paulo (01/12 01:30 UTC) é de novembro no fuso.
      criarResposta(db, ids, { nota: 10, respondidaEm: "2026-12-01T01:30:00.000Z", status: "novo" });
      const r = raiox.resumoRaioX(db, ids.clinicId, relogio.agora());
      assert.deepEqual(r.mes.distribuicao, { promotores: 7, neutros: 2, detratores: 1 });
      assert.equal(r.mes.respostas, 10);
      assert.equal(r.mes.nps, 60);
      assert.equal(r.mes.variacao, 60 - Math.round(((6 - 2) * 100) / 11));
      assert.equal(r.mes.classificacao, "qualidade");
      assert.deepEqual([-100, 0, 1, 49, 50, 74, 75, 100].map(raiox.classificarNps), [
        "critica",
        "critica",
        "aperfeicoamento",
        "aperfeicoamento",
        "qualidade",
        "qualidade",
        "excelencia",
        "excelencia",
      ]);
      limparNps(db);
      const vazio = raiox.resumoRaioX(db, ids.clinicId, relogio.agora());
      assert.equal(vazio.mes.nps, null, "sem respostas no mês, NPS —");
      assert.equal(vazio.mes.classificacao, null, "sem respostas, sem classificação");
      assert.equal(vazio.mes.variacao, null);
      assert.deepEqual(vazio.detratores, { novos: 0, abertos: 0 });
      assert.deepEqual(vazio.itens, []);
    });

    // ------------------------------------------------------------------ G6.2
    const { RAIZ } = ajuda;
    const React = (await import("react")).default;
    const { renderToStaticMarkup } = await import("react-dom/server");
    const git = (arquivo) => execFileSync("git", ["show", `${REF}:${arquivo}`], { cwd: RAIZ, encoding: "utf8" });
    const novoDash = await empacotar(RAIZ, { entrada: path.join(RAIZ, "src", "pages", "AdminDashboard.tsx") });
    const antigoDash = await empacotar(RAIZ, { contents: git("src/pages/AdminDashboard.tsx"), resolveDir: path.join(RAIZ, "src", "pages") });
    const componentes = await empacotar(RAIZ, { entrada: path.join(RAIZ, "src", "components", "RaioXNps.tsx") });
    const semEspacos = (html) => html.replace(/<!-- -->/g, "");
    const texto = (html) => semEspacos(html).replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");

    async function telaRaioX(H, resumo) {
      const ov = await http("/api/admin/overview", { headers: H });
      const cx = await http("/api/admin/context", { headers: H });
      assert.equal(ov.status, 200);
      assert.equal(cx.status, 200);
      const props = { ctx: cx.json, overview: ov.json, refreshing: false, onRefresh: () => {} };
      return {
        novo: renderToStaticMarkup(React.createElement(novoDash.AdminDashboard, { ...props, npsResumoInicial: resumo })),
        novoSemNps: renderToStaticMarkup(React.createElement(novoDash.AdminDashboard, { ...props, npsResumoInicial: null })),
        antigo: renderToStaticMarkup(React.createElement(antigoDash.AdminDashboard, props)),
        overview: ov.json,
      };
    }

    await test("CA43 (NPS, R20; RN27, RN22): o card Satisfação do mês mostra NPS 60, +30, barra 70/20/10, 3 detratores com o subtítulo Nota 0–6 aguardando contato e os dois atalhos", async () => {
      limparNps(db);
      criarMes(db, ids, "2026-12-10T15:00:00.000Z", { p: 7, n: 2 });
      criarResposta(db, ids, { nota: 5, respondidaEm: "2026-12-16T21:10:00.000Z", comentario: "Esperei 40 minutos", status: "novo" });
      criarMes(db, ids, "2026-11-10T15:00:00.000Z", { p: 5, n: 3 });
      criarResposta(db, ids, { nota: 2, respondidaEm: diasAtras(20), comentario: "Ninguém retornou", status: "novo" }); // 27/11
      criarResposta(db, ids, { nota: 4, respondidaEm: "2026-11-12T15:00:00.000Z", status: "contatado" });
      criarResposta(db, ids, { nota: 3, respondidaEm: "2026-10-20T15:00:00.000Z", status: "novo" });
      criarResposta(db, ids, { nota: 1, respondidaEm: "2026-10-21T15:00:00.000Z", status: "resolvido" });

      const { H } = await entrar();
      const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.mes.nps, 60);
      assert.equal(r.json.mes.variacao, 30);
      assert.deepEqual(r.json.mes.distribuicao, { promotores: 7, neutros: 2, detratores: 1 });
      assert.equal(r.json.detratores.novos, 3);

      const { novo } = await telaRaioX(H, r.json);
      const card = semEspacos(novo).match(/<section class="bento-card raiox-nps-card"[\s\S]*?<\/section>/);
      assert.ok(card, "o card Satisfação do mês está na coluna direita");
      const t = texto(card[0]);
      assert.match(t, /Satisfação do mês 10 respostas/);
      assert.match(card[0], /data-testid="raiox-nps-valor">60</, "NPS 60");
      assert.match(t, /\+30 vs\. mês anterior/, "variação +30");
      assert.match(t, /NPS · zona de qualidade/, "classificação do D10");
      assert.match(card[0], /width:70%[\s\S]*width:20%[\s\S]*width:10%/, "barra 70/20/10");
      assert.match(t, /70% promotores 20% neutros 10% detratores/);
      assert.match(t, /3 detratores aguardando contato Nota 0–6 aguardando contato/);
      assert.doesNotMatch(t, /últimos 7 dias/, "sem janela de tempo (D9)");
      assert.match(card[0], /<a href="\/admin\/nps" class="raiox-nps-link">Abrir painel NPS/, "atalho para o painel NPS");
      assert.match(card[0], /<button type="button" class="raiox-nps-btn">Ver na Recuperação<\/button>/);
      assert.ok(semEspacos(novo).indexOf("Agenda de hoje") < semEspacos(novo).indexOf("Satisfação do mês"), "depois de Agenda de hoje");
      // Os atalhos levam à aba Detratores da Recuperação e ao painel NPS.
      const fonte = fs.readFileSync(path.join(RAIZ, "src", "pages", "AdminDashboard.tsx"), "utf8");
      assert.match(fonte, /onAbrirPainel=\{\(\) => navigate\(adminPathFor\("nps"\)\)\}/);
      assert.match(fonte, /onVerRecuperacao=\{\(\) => navigate\(`\$\{adminPathFor\("radar"\)\}\?aba=detratores`\)\}/);
    });

    await test("CA44 (NPS, R21; RN27, RN15): o chip mostra Detratores (13) e cada linha da lista mostra nota, serviço, trecho e WhatsApp, sem o Contatado", async () => {
      limparNps(db);
      const novos = [];
      for (let k = 0; k < 13; k += 1) {
        novos.push(criarResposta(db, ids, { nota: k % 7, respondidaEm: diasAtras(0, 1 + k * 7), comentario: `Problema ${k} na consulta`, status: "novo", i: k }));
      }
      const contatado = criarResposta(db, ids, { nota: 3, respondidaEm: diasAtras(1), status: "contatado" });
      const { H } = await entrar();
      const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
      const { novo } = await telaRaioX(H, r.json);
      const chip = semEspacos(novo).match(/<button[^>]*class="bento-filter-pill is-det"[^>]*>([\s\S]*?)<\/button>/);
      assert.ok(chip, "chip Detratores existe");
      assert.equal(texto(chip[1]).trim(), "Detratores 13", "Detratores (13)");
      assert.doesNotMatch(chip[1], /NOVO/, "sem o selo NOVO do protótipo");
      const chips = [...semEspacos(novo).matchAll(/<button[^>]*class="bento-filter-pill[^"]*"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => texto(m[1]).trim().split(" ")[0]);
      assert.deepEqual(chips, ["Todas", "Sinal", "Recepção", "Orçamentos", "Retornos", "Detratores"], "último chip, depois de Retornos");

      const lista = renderToStaticMarkup(React.createElement(componentes.ListaDetratores, { itens: r.json.itens, agora: relogio.agora() }));
      const linhas = [...semEspacos(lista).matchAll(/<div class="bento-action-row raiox-nps-row"[^>]*data-id="([^"]+)">([\s\S]*?)<\/a><\/div><\/div>/g)];
      assert.equal(linhas.length, 13, "13 linhas com 13 Novo, igual ao número do chip");
      assert.deepEqual(linhas.map((l) => l[1]), r.json.itens.map((i) => i.id), "na ordem dos Novo da aba");
      assert.ok(!linhas.some((l) => l[1] === contatado.detId), "o Contatado não aparece");
      for (const [, id, html] of linhas) {
        const item = r.json.itens.find((i) => i.id === id);
        const t = texto(html);
        assert.ok(t.includes(`Nota ${item.nota}`), "nota");
        assert.ok(t.includes(item.servico), "serviço");
        assert.ok(t.includes(`“${item.trecho}”`), "trecho do comentário");
        assert.match(t, /Detrator respondeu (hoje|ontem|\d\d\/\d\d), \d\d:\d\d/);
        assert.match(html, new RegExp(`href="https://wa.me/${item.telefone}"[^>]*>[\\s\\S]*WhatsApp`), "botão WhatsApp");
      }
      assert.equal(componentes.quandoRespondeu("2026-12-16T21:10:00.000Z", relogio.agora()), "ontem, 18:10");
      assert.equal(componentes.quandoRespondeu("2026-12-17T12:05:00.000Z", relogio.agora()), "hoje, 09:05");
      assert.equal(novos.length, 13);
    });

    await test("CA45 (NPS, R41): GET /api/admin/overview não muda e os cartões, os cinco chips e a lista de ações são os mesmos de 54512f2", async () => {
      const atual = fs.readFileSync(path.join(RAIZ, "server", "routes-admin.mjs"), "utf8");
      const antigo = git("server/routes-admin.mjs");
      const handler = (src) => {
        const i = src.indexOf('router.get("/overview"');
        const j = src.indexOf("\n  router.", i + 10);
        return src.slice(i, j);
      };
      assert.ok(handler(antigo).includes("immediateActions: immediateActions.slice(0, 12)"));
      assert.equal(handler(atual), handler(antigo), "o handler de /overview é o mesmo de 54512f2");

      const { H } = await entrar();
      const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
      const tela = await telaRaioX(H, r.json);
      assert.ok(tela.overview.immediateActions.length <= 12, "immediateActions tem no máximo 12 itens");
      assert.equal(tela.novoSemNps, tela.antigo, "sem o resumo do NPS, a tela é igual à de 54512f2");
      const semNps = semEspacos(tela.novo)
        .replace(/<section class="bento-card raiox-nps-card"[\s\S]*?<\/section>/, "")
        .replace(/<button[^>]*class="bento-filter-pill is-det"[^>]*>[\s\S]*?<\/button>/, "");
      assert.equal(semNps, semEspacos(tela.antigo), "fora do card e do chip Detratores, tudo igual a 54512f2");
    });

    // ------------------------------------------------------------------ G6.3
    await test("CA66 (NPS, R35; ADR18): na demo com banco em arquivo, o login grava os dados de exemplo e o Raio-X mostra NPS e detratores aguardando contato", async () => {
      const os = await import("node:os");
      const { createApp } = await import("../../server/index.mjs");
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-demo-nps-"));
      // O login demo usa a hora do servidor; o relógio do teste acompanha a hora real.
      const relogioDemo = criarRelogio(new Date().toISOString());
      const pm = comum.partesNoFuso(relogioDemo.agora());
      const inicioMes = comum.instanteNoFuso(pm.ano, pm.mes, 1).toISOString();
      const inicioJanela = comum.instanteNoFuso(pm.ano, pm.mes - 5, 1).toISOString();
      const { app, db: dbDemo } = createApp({
        dbPath: path.join(dir, "pulso.sqlite"),
        silent: true,
        whatsappDir: path.join(dir, "wa"),
        examesDir: path.join(dir, "exames"),
        midiaDir: path.join(dir, "midia"),
        agora: relogioDemo.agora,
      });
      const server = app.listen(0, "127.0.0.1");
      await new Promise((r) => server.once("listening", r));
      const base = `http://127.0.0.1:${server.address().port}`;
      try {
        assert.equal(dbDemo.prepare("SELECT COUNT(*) AS n FROM nps_surveys").get().n, 0, "ambiente limpo");
        const login = await fetch(`${base}/api/auth/demo-login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        assert.equal(login.status, 200);
        const H = { Cookie: (login.headers.get("set-cookie") || "").split(";")[0] };
        const clinica = dbDemo.prepare("SELECT id FROM clinics WHERE is_demo = 1").get().id;
        const conta = (sql, ...a) => dbDemo.prepare(sql).get(clinica, ...a).n;
        assert.equal(dbDemo.prepare("SELECT ativo, google_ativo FROM nps_settings WHERE clinic_id = ?").get(clinica).ativo, 1, "NPS ligado na clínica demo");
        assert.ok(conta("SELECT COUNT(*) AS n FROM nps_responses WHERE clinic_id = ?") >= 55, "cerca de 60 respondidas");
        assert.equal(conta("SELECT COUNT(*) AS n FROM nps_surveys WHERE clinic_id = ? AND status = 'enviada'"), 15, "15 enviadas sem resposta");
        const meses = dbDemo
          .prepare("SELECT respondida_em AS m FROM nps_responses WHERE clinic_id = ? AND respondida_em >= ?")
          .all(clinica, inicioJanela)
          .map((r) => { const q = comum.partesNoFuso(r.m); return { m: `${q.ano}-${q.mes}` }; })
          .filter((v, i, arr) => arr.findIndex((x) => x.m === v.m) === i);
        assert.ok(meses.length >= 6, `respostas nos 6 meses (${meses.map((m) => m.m).join(", ")})`);
        const naoEnviadas = dbDemo
          .prepare("SELECT motivo, COUNT(*) AS n FROM nps_surveys WHERE clinic_id = ? AND status = 'nao_enviada' AND nao_enviada_em >= ? GROUP BY motivo ORDER BY motivo")
          .all(clinica, inicioMes)
          .map((r) => `${r.motivo}:${r.n}`);
        assert.deepEqual(naoEnviadas, ["sem_consentimento:1", "sem_telefone_valido:1", "whatsapp_desconectado:2"], "4 não enviadas no mês, por motivo");
        const prom = conta("SELECT COUNT(*) AS n FROM nps_responses WHERE clinic_id = ? AND faixa = 'promotor'");
        const tot = conta("SELECT COUNT(*) AS n FROM nps_responses WHERE clinic_id = ?");
        assert.ok(prom * 2 > tot, "maioria de promotores");

        const r = await fetch(`${base}/api/admin/nps/resumo-raio-x`, { headers: H });
        assert.equal(r.status, 200);
        const resumo = await r.json();
        assert.equal(typeof resumo.mes.nps, "number", "o card Satisfação do mês mostra NPS (não —)");
        assert.ok(resumo.mes.respostas > 0);
        assert.equal(resumo.detratores.novos, 2, "um número de detratores aguardando contato");
        assert.equal(resumo.detratores.abertos, 3);
        assert.equal(resumo.itens.length, 2);
        assert.equal(resumo.itens[0].atrasado, true, "o Novo de 3 dias úteis atrás vem primeiro, Atrasado");
        assert.equal(resumo.itens[1].atrasado, false, "o Novo de hoje");
        assert.equal(conta("SELECT COUNT(*) AS n FROM nps_detractors WHERE clinic_id = ?"), 3, "a fila de detratores tem itens");
        const contatado = dbDemo.prepare("SELECT id, anotacao FROM nps_detractors WHERE clinic_id = ? AND status = 'contatado'").get(clinica);
        assert.ok(contatado.anotacao, "Contatado com anotação");
        assert.ok(dbDemo.prepare("SELECT COUNT(*) AS n FROM nps_detractor_events WHERE detractor_id = ?").get(contatado.id).n >= 2, "e histórico");

        // Rodar de novo não duplica.
        const { ensureDemoNps } = await import("../../server/nps-demo.mjs");
        const antes = dbDemo.prepare("SELECT COUNT(*) AS n FROM nps_surveys").get().n;
        assert.equal(ensureDemoNps(dbDemo, relogioDemo.agora()), 0);
        const outro = await fetch(`${base}/api/auth/demo-login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        assert.equal(outro.status, 200);
        assert.equal(dbDemo.prepare("SELECT COUNT(*) AS n FROM nps_surveys").get().n, antes, "idempotente");
        assert.equal(dbDemo.prepare("SELECT COUNT(*) AS n FROM nps_surveys WHERE clinic_id != ?").get(clinica).n, 0, "só a clínica demo é tocada");
      } finally {
        await new Promise((r) => server.close(() => r()));
        dbDemo.close();
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });

    await test("CA66 (NPS, ADR18): no banco em memória dos testes, o login demo não grava dados de exemplo do NPS", async () => {
      limparNps(db);
      await entrar();
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_surveys").get().n, 0);
    });
  } finally {
    await ctx.fechar();
  }
}
