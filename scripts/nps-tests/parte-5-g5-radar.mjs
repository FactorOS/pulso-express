/**
 * Parte 5, G5.5: o Radar existente preservado (CA57, RN45).
 * A mesma base, semeada pelo commit 54512f2 (antes do NPS), servida pelo código de 54512f2 e pela
 * entrega; na entrega, 3 detratores Novo e 1 Resolvido a mais. As três filas, o histórico e os totais
 * Dinheiro em risco e Recuperado pelo Radar têm de ser iguais; recovery-send continua só da gestão
 * e só das três filas.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { consultasLivres, criarDetrator } from "./_parte5.mjs";

const COMMIT_ANTES = "54512f2";

async function servir(createApp, db, dir) {
  const { app } = createApp({ db, silent: true, whatsappDir: path.join(dir, "wa"), examesDir: path.join(dir, "exames"), midiaDir: path.join(dir, "midia") });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const http = async (url, opts = {}) => {
    const res = await fetch(base + url, opts);
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* não é JSON */
    }
    return { status: res.status, json, headers: res.headers };
  };
  const entrar = async (como) => {
    const r = await fetch(base + "/api/auth/demo-login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(como ? { as: como } : {}) });
    return { "Content-Type": "application/json", Cookie: (r.headers.get("set-cookie") || "").split(";")[0] };
  };
  return { base, http, entrar, fechar: () => new Promise((r) => server.close(() => r())) };
}

// O endereço da aplicação entra nos links de confirmação; cada versão ouve numa porta, então a porta vira BASE.
const semPorta = (j, base) => JSON.parse(JSON.stringify(j).split(base).join("BASE").split(encodeURIComponent(base)).join("BASE"));
const semHora = (j) => {
  const c = JSON.parse(JSON.stringify(j));
  delete c.generatedAt;
  return c;
};

export default async function ({ test, assert, ajuda }) {
  const RAIZ = ajuda.RAIZ || process.cwd();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-p5-radar-"));
  const antigo = path.join(tmp, "antes");
  fs.mkdirSync(antigo);
  // Código do commit de antes do NPS, com as mesmas dependências instaladas.
  const tar = execFileSync("git", ["-C", RAIZ, "archive", "--format=tar", COMMIT_ANTES, "server", "package.json"], { maxBuffer: 256 * 1024 * 1024 });
  fs.writeFileSync(path.join(tmp, "antes.tar"), tar);
  execFileSync("tar", ["-xf", path.join(tmp, "antes.tar"), "-C", antigo]);
  fs.symlinkSync(path.join(RAIZ, "node_modules"), path.join(antigo, "node_modules"), "dir");

  const arqAntes = path.join(tmp, "base-antes.sqlite");
  const arqDepois = path.join(tmp, "base-depois.sqlite");
  const velho = await import(path.join(antigo, "server", "db.mjs"));
  const velhoApp = await import(path.join(antigo, "server", "index.mjs"));
  const novo = await import(path.join(RAIZ, "server", "db.mjs"));
  const novoApp = await import(path.join(RAIZ, "server", "index.mjs"));

  // A base semeada pelo código de antes, fechada e copiada para a entrega.
  const dbSemente = velho.openDatabase(arqAntes);
  const semente = await servir(velhoApp.createApp, dbSemente, path.join(tmp, "s"));
  // O dia demo (apt_demo_*, ids aleatórios) nasce no primeiro login: nasce aqui, antes da cópia, para as duas versões lerem o mesmo.
  await semente.entrar();
  await semente.fechar();
  dbSemente.close();
  fs.copyFileSync(arqAntes, arqDepois);

  const dbA = velho.openDatabase(arqAntes);
  const A = await servir(velhoApp.createApp, dbA, path.join(tmp, "a"));
  const dbB = novo.openDatabase(arqDepois);
  const B = await servir(novoApp.createApp, dbB, path.join(tmp, "b"));
  try {
    const l = consultasLivres(dbB);
    for (let i = 0; i < 3; i++) criarDetrator(dbB, { consulta: l[i], respondidaEm: new Date(Date.now() - (i + 1) * 3600_000).toISOString(), nota: 3 });
    criarDetrator(dbB, { consulta: l[3], respondidaEm: new Date(Date.now() - 50 * 3600_000).toISOString(), status: "resolvido", resolvidoEm: new Date().toISOString() });
    const gA = await A.entrar();
    const gB = await B.entrar();

    await test("CA57 (RN45): três filas, histórico, Dinheiro em risco e Recuperado pelo Radar iguais em 54512f2 e na entrega", async () => {
      const ra = await A.http("/api/admin/recovery", { headers: gA });
      const rb = await B.http("/api/admin/recovery", { headers: gB });
      ra.json = semPorta(ra.json, A.base);
      rb.json = semPorta(rb.json, B.base);
      assert.equal(ra.status, 200);
      assert.equal(rb.status, 200);
      const fila = (await B.http("/api/admin/nps/detratores", { headers: gB })).json;
      assert.deepEqual(fila.contagem, { novos: 3, abertos: 3 }, "a entrega tem os 3 Novo e o Resolvido a mais");
      assert.ok(ra.json.queues.antiNoshow.length + ra.json.queues.stalledProposals.length + ra.json.queues.overdueReturns.length > 0, "há itens nas três filas");
      assert.deepEqual(rb.json.queues, ra.json.queues, "as três filas");
      assert.deepEqual(rb.json.history, ra.json.history, "o histórico");
      assert.equal(rb.json.summary.totalAtRiskCents, ra.json.summary.totalAtRiskCents, "Dinheiro em risco");
      assert.equal(rb.json.summary.recovered30dCents, ra.json.summary.recovered30dCents, "Recuperado pelo Radar (30d)");
      assert.equal(rb.json.summary.recoveredTotalCents, ra.json.summary.recoveredTotalCents, "Recuperado total");
      assert.deepEqual(semHora(rb.json), semHora(ra.json), "a resposta inteira, fora o horário de geração");
    });

    await test("CA57 (RN45): recovery-send dá 403 FORBIDDEN para a recepção e recusa a fila fora das três, nas duas versões", async () => {
      for (const [nome, V] of [["54512f2", A], ["entrega", B]]) {
        const rec = await V.entrar("recepcao");
        const item = (await V.http("/api/admin/recovery", { headers: await V.entrar() })).json.queues.antiNoshow[0];
        const corpo = { patientId: item.patientId, queueType: "anti_noshow", itemId: item.id, text: "Olá" };
        const r1 = await V.http("/api/admin/whatsapp/recovery-send", { method: "POST", headers: rec, body: JSON.stringify(corpo) });
        assert.equal(r1.status, 403, `${nome}: recepção`);
        assert.equal(r1.json.code, "FORBIDDEN", `${nome}: código`);
        const g = await V.entrar();
        const r2 = await V.http("/api/admin/whatsapp/recovery-send", { method: "POST", headers: g, body: JSON.stringify({ ...corpo, queueType: "nps_detractor" }) });
        assert.equal(r2.status, 400, `${nome}: fila fora das três`);
        assert.equal(r2.json.code, "INVALID_QUEUE_TYPE");
        const r3 = await V.http("/api/admin/whatsapp/recovery-send", { method: "POST", headers: { ...g, "X-Pulso-Ver-Como": "recepcao" }, body: JSON.stringify(corpo) });
        assert.equal(r3.status, 403, `${nome}: modo visitante`);
      }
    });
  } finally {
    await A.fechar();
    await B.fechar();
    dbA.close();
    dbB.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
