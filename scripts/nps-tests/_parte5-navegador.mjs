/**
 * Chromium para os testes de aceite da tela T5 (parte 5), pelo protocolo DevTools e o WebSocket do
 * próprio Node 22, sem dependência nova. O relógio da página é o do teste (Date fixado) e
 * window.open é registrado em window.__abertos, para conferir o link do WhatsApp sem sair da página.
 * Precisa do build do front (npm run build) e do Chromium (CHROME_PATH ou /usr/bin/chromium).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CANDIDATOS = [process.env.CHROME_PATH, "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"].filter(Boolean);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export async function abrirNavegador({ base, largura = 1280, altura = 1000, agoraIso }) {
  const exe = CANDIDATOS.find((p) => fs.existsSync(p));
  if (!exe) throw new Error("Chromium não encontrado (defina CHROME_PATH)");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-p5-chr-"));
  const proc = spawn(exe, ["--headless", "--no-sandbox", "--disable-gpu", "--no-zygote", "--disable-dev-shm-usage", "--remote-debugging-port=0", `--user-data-dir=${dir}`, `--window-size=${largura},${altura}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const wsUrl = await new Promise((ok, falha) => {
    let buf = "";
    const t = setTimeout(() => falha(new Error("Chromium não abriu: " + buf.slice(-300))), 30000);
    proc.stderr.on("data", (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) {
        clearTimeout(t);
        ok(m[1]);
      }
    });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, falha) => ((ws.onopen = ok), (ws.onerror = falha)));
  let seq = 0;
  const pendentes = new Map();
  const ouvintes = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pendentes.has(m.id)) {
      const { ok, falha } = pendentes.get(m.id);
      pendentes.delete(m.id);
      m.error ? falha(new Error(m.error.message)) : ok(m.result);
    } else if (m.method) ouvintes.forEach((f) => f(m));
  };
  const cmd = (method, params = {}, sessionId) =>
    new Promise((ok, falha) => {
      const id = ++seq;
      pendentes.set(id, { ok, falha });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  const { targetId } = await cmd("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cmd("Target.attachToTarget", { targetId, flatten: true });
  const s = (method, params) => cmd(method, params, sessionId);
  await s("Page.enable");
  await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  if (agoraIso) {
    await s("Page.addScriptToEvaluateOnNewDocument", {
      source: `(() => { const fixo = new Date(${JSON.stringify(agoraIso)}).getTime(); const D = Date; const t0 = D.now();
        class F extends D { constructor(...a) { if (a.length === 0) super(fixo + (D.now() - t0)); else super(...a); } static now() { return fixo + (D.now() - t0); } }
        window.Date = F; })();`,
    });
  }
  await s("Page.addScriptToEvaluateOnNewDocument", { source: "window.__abertos = []; window.open = (u) => { window.__abertos.push(String(u)); return null; };" });

  async function avaliar(expressao) {
    const r = await s("Runtime.evaluate", { expression: expressao, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("JS: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async function aguardar(expressao, ms = 15000, nome = expressao) {
    const fim = Date.now() + ms;
    while (Date.now() < fim) {
      try {
        if (await avaliar(`Boolean(${expressao})`)) return true;
      } catch {
        /* página ainda carregando */
      }
      await esperar(150);
    }
    throw new Error("não apareceu: " + nome);
  }
  async function ir(caminho) {
    const carregou = new Promise((ok) => {
      const f = (m) => {
        if (m.method === "Page.loadEventFired") {
          ouvintes.splice(ouvintes.indexOf(f), 1);
          ok();
        }
      };
      ouvintes.push(f);
    });
    await s("Page.navigate", { url: base + caminho });
    await carregou;
    await esperar(400);
  }
  async function entrar(como, caminho) {
    await ir("/");
    const st = await avaliar(`fetch("/api/auth/demo-login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(${JSON.stringify(como ? { as: como } : {})}) }).then((r) => r.status)`);
    if (st !== 200) throw new Error("demo-login " + st);
    await ir(caminho);
    // A tela de Novidades aparece por cima no primeiro acesso: pular e voltar à rota.
    await esperar(600);
    const pulou = await avaliar(`(() => { const b = [...document.querySelectorAll("button")].find((e) => /Pular para o painel/.test(e.textContent)); if (b) { b.click(); return true; } return false; })()`);
    if (pulou) {
      await esperar(500);
      await ir(caminho);
    }
  }
  /** Clica no primeiro elemento do seletor cujo texto contém `texto` (ou no primeiro, sem texto). */
  async function clicar(seletor, texto = "") {
    const ok = await avaliar(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(seletor)})].find((e) => e.textContent.includes(${JSON.stringify(texto)})); if (!el) return false; el.click(); return true; })()`);
    if (!ok) throw new Error(`sem ${seletor} ${texto}`);
    await esperar(300);
  }
  /** Escreve num textarea controlado pelo React (dispara o evento de entrada). */
  async function escrever(seletor, valor) {
    await avaliar(`(() => { const el = document.querySelector(${JSON.stringify(seletor)}); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set; set.call(el, ${JSON.stringify(valor)}); el.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await esperar(200);
  }
  async function capturar(arquivo) {
    const m = await s("Page.getLayoutMetrics");
    const h = Math.ceil(m.cssContentSize?.height || altura);
    await s("Emulation.setDeviceMetricsOverride", { width: largura, height: h, deviceScaleFactor: 1, mobile: false });
    const { data } = await s("Page.captureScreenshot", { format: "png" });
    await s("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    fs.writeFileSync(arquivo, Buffer.from(data, "base64"));
  }
  async function fechar() {
    try {
      ws.close();
    } catch {
      /* já fechado */
    }
    proc.kill("SIGKILL");
    await esperar(200);
    fs.rmSync(dir, { recursive: true, force: true });
  }
  return { avaliar, aguardar, ir, entrar, clicar, escrever, capturar, fechar };
}

/** Garante o build do front (dist/index.html) para a aplicação servir a tela. */
export function temBuild(raiz) {
  return fs.existsSync(path.join(raiz, "dist", "index.html"));
}
