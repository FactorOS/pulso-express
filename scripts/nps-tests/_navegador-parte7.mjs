/**
 * Apoio dos testes de aceite da página da pesquisa (PULSO-NPS-01, parte 7, telas T2 e T3).
 *
 *   garantirBuild()             roda `vite build` se dist/index.html não existe (a página é servida do dist)
 *   abrirNavegador()            Chromium headless (só o Chromium, Setup) pelo protocolo do DevTools,
 *                               com o WebSocket nativo do Node 22; devolve { pagina, fechar }
 *   pagina.abrir(url, { largura, altura })   viewport de celular (390 x 844 por padrão)
 *   pagina.avaliar(expr) / esperar(expr) / tecla(nome) / clicar(seletor) / digitar(texto) / captura(arquivo)
 *   prepararPesquisa(db, dados) grava a pesquisa enviada (o envio é da parte 1) sobre linhas copiadas da
 *                               clínica demo: paciente, serviço e consulta do caso; devolve o token
 *
 * O arquivo começa com "_": o carregador não o roda como teste.
 */
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { RAIZ } from "./_ajuda.mjs";

export function garantirBuild() {
  const indice = path.join(RAIZ, "dist", "index.html");
  if (fs.existsSync(indice)) return indice;
  execFileSync(process.execPath, [path.join(RAIZ, "node_modules", "vite", "bin", "vite.js"), "build"], {
    cwd: RAIZ,
    stdio: "ignore",
  });
  return indice;
}

export function acharChromium() {
  const candidatos = [
    process.env.PULSO_CHROMIUM,
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/usr/lib/chromium/chromium",
    "/usr/bin/google-chrome",
  ].filter(Boolean);
  const achado = candidatos.find((c) => fs.existsSync(c));
  if (!achado) throw new Error("Chromium não encontrado (defina PULSO_CHROMIUM); a conferência é só no Chromium");
  return achado;
}

function esperarEndereco(proc) {
  return new Promise((resolve, reject) => {
    let buf = "";
    const t = setTimeout(() => reject(new Error("Chromium não abriu o DevTools em 20 s")), 20000);
    proc.stderr.on("data", (d) => {
      buf += d.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(t);
        resolve(m[1]);
      }
    });
    proc.once("exit", (c) => {
      clearTimeout(t);
      reject(new Error(`Chromium saiu com código ${c}`));
    });
  });
}

function conectar(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pendentes = new Map();
  const ouvintes = new Set();
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(typeof ev.data === "string" ? ev.data : Buffer.from(ev.data).toString());
    if (msg.id && pendentes.has(msg.id)) {
      const { resolve, reject } = pendentes.get(msg.id);
      pendentes.delete(msg.id);
      if (msg.error) reject(new Error(`${msg.error.message}`));
      else resolve(msg.result);
    } else if (msg.method) {
      for (const f of ouvintes) f(msg);
    }
  });
  const aberto = new Promise((r, j) => {
    ws.addEventListener("open", () => r());
    ws.addEventListener("error", () => j(new Error("falha ao conectar no DevTools")));
  });
  return {
    aberto,
    enviar(method, params = {}) {
      return new Promise((resolve, reject) => {
        const n = ++id;
        pendentes.set(n, { resolve, reject });
        ws.send(JSON.stringify({ id: n, method, params }));
      });
    },
    ouvir(f) {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    fechar() {
      try {
        ws.close();
      } catch {
        /* já fechado */
      }
    },
  };
}

const TECLAS = {
  Tab: { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 },
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  " ": { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " },
};

export async function abrirNavegador() {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-chromium-"));
  const proc = spawn(
    acharChromium(),
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--hide-scrollbars",
      "--no-first-run",
      "--remote-debugging-port=0",
      `--user-data-dir=${perfil}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  const wsNavegador = await esperarEndereco(proc);
  const porta = new URL(wsNavegador).port;
  const alvos = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json();
  const alvo = alvos.find((a) => a.type === "page");
  const cdp = conectar(alvo.webSocketDebuggerUrl);
  await cdp.aberto;
  await cdp.enviar("Page.enable");
  await cdp.enviar("Runtime.enable");

  async function avaliar(expr) {
    const r = await cdp.enviar("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`avaliar: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result.value;
  }

  const pagina = {
    cdp,
    avaliar,
    async abrir(url, { largura = 390, altura = 844 } = {}) {
      await cdp.enviar("Emulation.setDeviceMetricsOverride", {
        width: largura,
        height: altura,
        deviceScaleFactor: 1,
        mobile: true,
      });
      const carregou = new Promise((r) => {
        const sair = cdp.ouvir((m) => {
          if (m.method === "Page.loadEventFired") {
            sair();
            r();
          }
        });
      });
      await cdp.enviar("Page.navigate", { url });
      await carregou;
    },
    async esperar(expr, { ms = 8000, oque = expr } = {}) {
      const fim = Date.now() + ms;
      let ultimo;
      while (Date.now() < fim) {
        try {
          ultimo = await avaliar(expr);
          if (ultimo) return ultimo;
        } catch (e) {
          ultimo = e.message;
        }
        await new Promise((r) => setTimeout(r, 50));
      }
      throw new Error(`esperou ${ms} ms por: ${oque} (último: ${JSON.stringify(ultimo)})`);
    },
    async tecla(nome) {
      const k = TECLAS[nome];
      if (!k) throw new Error(`tecla desconhecida: ${nome}`);
      await cdp.enviar("Input.dispatchKeyEvent", { type: "keyDown", ...k });
      await cdp.enviar("Input.dispatchKeyEvent", { type: "keyUp", key: k.key, code: k.code, windowsVirtualKeyCode: k.windowsVirtualKeyCode });
    },
    async clicar(seletor) {
      const ponto = await avaliar(`(() => {
        const el = document.querySelector(${JSON.stringify(seletor)});
        if (!el) return null;
        el.scrollIntoView({ block: "center" });
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })()`);
      if (!ponto) throw new Error(`clicar: não achou ${seletor}`);
      for (const type of ["mousePressed", "mouseReleased"]) {
        await cdp.enviar("Input.dispatchMouseEvent", { type, x: ponto.x, y: ponto.y, button: "left", clickCount: 1 });
      }
    },
    async digitar(texto) {
      await cdp.enviar("Input.insertText", { text: texto });
    },
    async captura(arquivo) {
      const r = await cdp.enviar("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
      fs.mkdirSync(path.dirname(arquivo), { recursive: true });
      fs.writeFileSync(arquivo, Buffer.from(r.data, "base64"));
      return arquivo;
    },
    /** Nós da árvore de acessibilidade com papel e nome (CA16). */
    async arvoreAcessibilidade() {
      await cdp.enviar("Accessibility.enable");
      const { nodes } = await cdp.enviar("Accessibility.getFullAXTree");
      return nodes
        .filter((n) => !n.ignored)
        .map((n) => ({ papel: n.role?.value, nome: n.name?.value, pressionado: n.properties?.find((p) => p.name === "pressed")?.value?.value }));
    },
  };

  async function fechar() {
    cdp.fechar();
    proc.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 100));
    fs.rmSync(perfil, { recursive: true, force: true });
  }

  return { pagina, fechar };
}

function copiarLinha(db, tabela, id, mudancas) {
  const linha = db.prepare(`SELECT * FROM ${tabela} WHERE id = ?`).get(id);
  if (!linha) throw new Error(`${tabela}: ${id} não existe`);
  const nova = { ...linha };
  for (const [k, v] of Object.entries(mudancas)) if (k in linha) nova[k] = v;
  const cols = Object.keys(nova);
  db.prepare(`INSERT INTO ${tabela} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(...cols.map((c) => nova[c]));
  return nova;
}

/**
 * Pesquisa enviada à paciente do caso, sobre a clínica demo cli_helena.
 * dados: { paciente, servico, consultaEm (ISO), enviadaEm (ISO), validadeDias, status, clinica, google: { ativo, link } }
 */
export function prepararPesquisa(db, dados = {}) {
  const {
    clinicId = "cli_helena",
    paciente = "Maria Souza",
    servico = "Retorno",
    consultaEm = "2026-12-17T12:00:00.000Z",
    enviadaEm = "2026-12-17T13:00:00.000Z",
    validadeDias = 7,
    status = "enviada",
    clinica,
    google = { ativo: false, link: "" },
  } = dados;
  const sufixo = crypto.randomBytes(4).toString("hex");
  if (clinica) db.prepare("UPDATE clinics SET name = ? WHERE id = ?").run(clinica, clinicId);
  const base = db.prepare("SELECT * FROM appointments WHERE clinic_id = ? AND patient_id IS NOT NULL ORDER BY starts_at LIMIT 1").get(clinicId);
  const pac = copiarLinha(db, "patients", base.patient_id, {
    id: `pac_p7_${sufixo}`,
    name: paciente,
    phone: "11987654321",
    cpf: "",
    email: "",
  });
  const servicoBase = db.prepare("SELECT id FROM services WHERE clinic_id = ? ORDER BY id LIMIT 1").get(clinicId);
  const srv = copiarLinha(db, "services", servicoBase.id, { id: `srv_p7_${sufixo}`, name: servico });
  const fim = new Date(new Date(consultaEm).getTime() + 30 * 60000).toISOString();
  const ag = copiarLinha(db, "appointments", base.id, {
    id: `apt_p7_${sufixo}`,
    patient_id: pac.id,
    service_id: srv.id,
    title: servico,
    starts_at: consultaEm,
    ends_at: fim,
    status: "completed",
    confirm_token: null,
    triage_token: null,
    pix_txid: `p7${sufixo}`,
  });
  const token = crypto.randomBytes(18).toString("base64url").slice(0, 24);
  const expira = new Date(new Date(enviadaEm).getTime() + validadeDias * 86400000).toISOString();
  db.prepare(
    `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status,
       concluida_em, agendada_para, enviada_em, expira_em, telefone_destino, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(`nps_p7_${sufixo}`, clinicId, ag.id, pac.id, ag.professional_id, srv.id, token, status, fim, enviadaEm, enviadaEm, expira, "5511987654321", enviadaEm);
  {
    if (!db.prepare("SELECT 1 FROM nps_settings WHERE clinic_id = ?").get(clinicId)) {
      db.prepare("INSERT INTO nps_settings (clinic_id, texto_mensagem, updated_at) VALUES (?, ?, ?)").run(
        clinicId,
        "Olá {paciente}! Como foi sua consulta na {clinica}? Responda em 20 segundos: {link}",
        enviadaEm,
      );
    }
    db.prepare("UPDATE nps_settings SET ativo = 1, validade_dias = ?, google_ativo = ?, google_link = ? WHERE clinic_id = ?").run(
      validadeDias,
      google.ativo ? 1 : 0,
      google.link || "",
      clinicId,
    );
  }
  return { token, surveyId: `nps_p7_${sufixo}`, profissionalId: ag.professional_id };
}
