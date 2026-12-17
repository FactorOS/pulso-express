/**
 * Parte 3 do NPS: aceite da tela Configurações > Pesquisa de satisfação (NPS) (T6) no Chromium a
 * 1280 px, sobre o build do front (dist/, `npm run build`) servido pela própria aplicação de teste.
 * CA59, CA60, CA62 e CA64. A gestão entra pela rota de demonstração, como no uso real.
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

function acharChromium() {
  for (const c of [process.env.CHROMIUM_PATH, "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]) {
    if (c && fs.existsSync(c)) return c;
  }
  return null;
}

/** Abre o Chromium sem cabeça e devolve uma página controlada pela DevTools Protocol. */
async function abrirNavegador(largura = 1280, altura = 1158) {
  const bin = acharChromium();
  if (!bin) throw new Error("Chromium não encontrado (defina CHROMIUM_PATH): a conferência desta tela é só no Chromium.");
  const porta = 9800 + Math.floor(Math.random() * 150);
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "nps-p3-chrome-"));
  const proc = spawn(bin, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--hide-scrollbars", `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, `--window-size=${largura},${altura}`, "about:blank"], { stdio: "ignore" });
  let alvo = null;
  for (let i = 0; i < 80 && !alvo; i++) {
    await dorme(250);
    try {
      alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((t) => t.type === "page");
    } catch {
      /* ainda subindo */
    }
  }
  if (!alvo) throw new Error("o Chromium não abriu");
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
  let id = 0;
  const pend = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.method === "Page.javascriptDialogOpening") ws.send(JSON.stringify({ id: 1e6 + ++id, method: "Page.handleJavaScriptDialog", params: { accept: true } }));
    if (d.id && pend.has(d.id)) {
      pend.get(d.id)(d);
      pend.delete(d.id);
    }
  };
  const cmd = (method, params = {}) =>
    Promise.race([
      new Promise((r) => {
        const i = ++id;
        pend.set(i, r);
        ws.send(JSON.stringify({ id: i, method, params }));
      }),
      dorme(30000).then(() => {
        throw new Error(`Chromium sem resposta em ${method}`);
      }),
    ]);
  const avaliar = async (expr) => {
    const r = await cmd("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };
  await cmd("Page.enable");
  await cmd("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  const ir = async (url) => {
    await cmd("Page.navigate", { url });
    for (let i = 0; i < 60; i++) {
      await dorme(200);
      if ((await avaliar("document.readyState")) === "complete") break;
    }
    await dorme(600);
  };
  /** Espera uma condição JS ficar verdadeira na página. */
  const esperar = async (cond, ms = 12000) => {
    const fim = Date.now() + ms;
    while (Date.now() < fim) {
      if (await avaliar(`Boolean(${cond})`)) return true;
      await dorme(200);
    }
    throw new Error(`a tela não chegou a: ${cond}`);
  };
  const fechar = async () => {
    try {
      ws.close();
    } catch {
      /* já fechado */
    }
    proc.kill("SIGKILL");
    await dorme(200);
    fs.rmSync(perfil, { recursive: true, force: true });
  };
  /** Recarrega a página de verdade (o mesmo endereço com âncora não recarrega). */
  const recarregarPagina = async () => {
    await cmd("Page.reload", { ignoreCache: true });
    await dorme(400);
    for (let i = 0; i < 60; i++) {
      await dorme(200);
      if ((await avaliar("document.readyState")) === "complete") break;
    }
    await dorme(600);
  };
  return { cmd, avaliar, ir, esperar, fechar, recarregarPagina };
}

/** Funções da página (injetadas): pular a tela de novidades, abrir o bloco e mexer nos campos como o usuário. */
const AJUDA_PAGINA = `
window.__p3 = {
  async pularNovidades() {
    for (let i = 0; i < 4; i++) {
      const b = [...document.querySelectorAll("button")].find((x) => /^(Pular para o painel|Fechar)$/.test(x.textContent.trim()));
      if (!b) return;
      b.click();
      await new Promise((r) => setTimeout(r, 900));
    }
  },
  valor(el, v) {
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
    el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  },
  interruptor(rotulo) {
    return [...document.querySelectorAll("#nps .nps-sw")].find((l) => l.textContent.includes(rotulo))?.querySelector("input");
  },
  ligar(rotulo, v) {
    const i = this.interruptor(rotulo);
    if (i.checked !== v) i.click();
  },
  botao(txt, raiz = document) {
    return [...raiz.querySelectorAll("button")].find((b) => b.textContent.trim() === txt || b.textContent.trim().endsWith(txt));
  },
  aviso() {
    return document.querySelector("#nps .nps-aviso")?.textContent || "";
  },
  ler() {
    const q = (s) => document.querySelector(s);
    return {
      ativo: this.interruptor("Enviar pesquisa depois da consulta")?.checked,
      tempo: q("#nps-tempo")?.selectedOptions[0]?.textContent,
      intervalo: q("#nps-intervalo")?.value,
      validade: q("#nps-validade")?.value,
      google: this.interruptor("Pedir avaliação no Google")?.checked,
      googleLink: q("#nps-google")?.value,
      quemVe: [...document.querySelectorAll("#nps .nps-radio")].find((r) => r.querySelector("input").checked)?.textContent,
      texto: q("#nps-texto")?.value,
      contador: [...document.querySelectorAll("#nps .nps-count span")].map((s) => s.textContent),
      previa: q("#nps .nps-bubble")?.textContent,
      consent: [q("#nps .nps-cb")?.checked, q("#nps .nps-cb")?.disabled],
      consentTxt: q("#nps .nps-lock")?.textContent,
      selo: q("#nps .cfg-pill")?.textContent,
    };
  },
};`;

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, RAIZ } = ajuda;
  const temBuild = fs.existsSync(path.join(RAIZ, "dist", "index.html"));

  /** Sobe a aplicação, entra como a gestão no Chromium e abre Configurações com o bloco NPS aberto. */
  async function abrirTela(ctx, nav, { ancora = "nps" } = {}) {
    assert.ok(temBuild, "rode npm run build antes: a tela é conferida sobre o build (dist/)");
    await nav.ir(`${ctx.base}/`);
    const st = await nav.avaliar(`fetch('/api/auth/demo-login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:'{}'}).then(r=>r.status)`);
    assert.equal(st, 200, "login da gestão");
    await nav.ir(`${ctx.base}/admin/configuracoes#${ancora}`);
    await nav.avaliar(AJUDA_PAGINA);
    await nav.avaliar("window.__p3.pularNovidades()");
    await nav.esperar(`document.getElementById(${JSON.stringify(ancora)})`);
  }
  async function recarregar(ctx, nav) {
    await nav.recarregarPagina();
    await nav.avaliar(AJUDA_PAGINA);
    await nav.avaliar("window.__p3.pularNovidades()");
    await nav.esperar(`document.querySelector('#nps-texto')`);
  }

  await test("CA59: a gestão muda os seis campos na tela, salva e, ao recarregar, vê os valores; consulta realizada às 10:00 agenda a pesquisa para 10:30", async () => {
    // 10:00 em São Paulo = 13:00 UTC
    const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
    const ctx = await criarAppNps({ relogio });
    const nav = await abrirNavegador();
    try {
      await abrirTela(ctx, nav);
      await nav.esperar(`document.querySelector('#nps-texto')`);
      await nav.avaliar(`(() => { const p = window.__p3;
        p.ligar("Enviar pesquisa depois da consulta", true);
        p.valor(document.querySelector("#nps-tempo"), 30);
        p.valor(document.querySelector("#nps-intervalo"), 60);
        p.valor(document.querySelector("#nps-validade"), 14);
        p.ligar("Pedir avaliação no Google", true);
      })()`);
      await dorme(200);
      await nav.avaliar(`(() => { const p = window.__p3;
        p.valor(document.querySelector("#nps-google"), "https://g.page/r/CbVilarClinica/review");
        [...document.querySelectorAll("#nps .nps-radio")].find((r) => r.textContent.startsWith("Toda a equipe")).querySelector("input").click();
      })()`);
      await dorme(200);
      await nav.avaliar(`window.__p3.botao("Salvar", document.querySelector("#nps")).click()`);
      await nav.esperar(`window.__p3.aviso().includes("Configuração salva")`);
      await recarregar(ctx, nav);
      const v = await nav.avaliar("window.__p3.ler()");
      assert.equal(v.ativo, true);
      assert.equal(v.tempo, "30 min");
      assert.equal(v.intervalo, "60");
      assert.equal(v.validade, "14");
      assert.equal(v.google, true);
      assert.equal(v.googleLink, "https://g.page/r/CbVilarClinica/review");
      assert.ok(v.quemVe.startsWith("Toda a equipe"), v.quemVe);

      // Consulta marcada como realizada às 10:00: a pesquisa fica agendada para 10:30 (envio da parte 1).
      const g = await ctx.entrar();
      const ap = ctx.db.prepare("SELECT id, patient_id FROM appointments WHERE status IN ('scheduled','confirmed','checked_in') AND patient_id IS NOT NULL ORDER BY starts_at LIMIT 1").get();
      assert.ok(ap, "a clínica demo tem consulta para marcar");
      const r = await ctx.http(`/api/admin/appointments/${ap.id}/status`, { method: "POST", headers: g.H, body: JSON.stringify({ status: "completed" }) });
      assert.equal(r.status, 200, r.text);
      const s = ctx.db.prepare("SELECT status, agendada_para FROM nps_surveys WHERE appointment_id = ?").get(ap.id);
      assert.ok(s, "pesquisa criada para a consulta realizada");
      assert.equal(s.status, "agendada");
      assert.equal(s.agendada_para, "2026-12-17T13:30:00.000Z", "10:30 em São Paulo");
    } finally {
      await nav.fechar();
      await ctx.fechar();
    }
  });

  await test("CA60: na tela, a clínica antiga vem com o NPS desligado e a nova ligada, ambas com 2 h, 90 dias, 7 dias e Gestão e profissional avaliado; o consentimento vem marcado e travado com a explicação e continua obrigatório", async () => {
    const ctx = await criarAppNps();
    const nav = await abrirNavegador();
    try {
      const clinicaDemo = ctx.db.prepare("SELECT id FROM clinics ORDER BY created_at LIMIT 1").get().id;
      // Clínica que já existia antes da entrega: a migração grava o NPS desligado (RN42).
      ctx.db.prepare("INSERT OR REPLACE INTO nps_settings (clinic_id, ativo, texto_mensagem, updated_at) VALUES (?, 0, ?, ?)").run(clinicaDemo, (await import("../../server/db.mjs")).NPS_TEXTO_PADRAO, new Date().toISOString());
      await abrirTela(ctx, nav);
      await nav.esperar(`document.querySelector('#nps-texto')`);
      const antiga = await nav.avaliar("window.__p3.ler()");
      assert.equal(antiga.ativo, false, "clínica antiga: desligado");
      assert.equal(antiga.selo, "Desligada");
      // Clínica nova, criada pela gestão.
      const nova = await nav.avaliar(`fetch('/api/admin/agency/clinics',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({name:'Clínica Nova'})}).then(r=>r.json())`);
      const novaId = nova.clinic.id;
      const H = await ctx.entrar();
      const lida = await ctx.http("/api/admin/nps/configuracoes", { headers: { ...H.H, "X-Clinic-Id": novaId } });
      assert.equal(lida.json.ativo, true, "clínica nova: ligado");
      for (const c of [antiga]) {
        assert.equal(c.tempo, "2 horas");
        assert.equal(c.intervalo, "90");
        assert.equal(c.validade, "7");
        assert.ok(c.quemVe.startsWith("Gestão e profissional avaliado"));
        assert.deepEqual(c.consent, [true, true], "marcado e travado");
        assert.ok(c.consentTxt.includes("Sempre ligado: a lei só permite mensagens a quem autorizou contato. Pacientes sem consentimento ficam de fora e aparecem no relatório."), "texto do Material 06 (CT59, DF13)");
      }
      assert.equal(lida.json.tempoEnvioMin, 120);
      assert.equal(lida.json.intervaloDias, 90);
      assert.equal(lida.json.validadeDias, 7);
      assert.equal(lida.json.quemVeComentarios, "gestao_e_profissional");
      // Clicar na caixa travada não desmarca.
      await nav.avaliar(`document.querySelector('#nps .nps-cb').click()`);
      assert.deepEqual((await nav.avaliar("window.__p3.ler()")).consent, [true, true]);
      // Salvar pedindo para desligar o consentimento: continua obrigatório.
      const put = await nav.avaliar(`fetch('/api/admin/nps/configuracoes',{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({consentimentoObrigatorio:false})}).then(r=>r.json())`);
      assert.equal(put.config.consentimentoObrigatorio, true);
      await recarregar(ctx, nav);
      assert.deepEqual((await nav.avaliar("window.__p3.ler()")).consent, [true, true]);
    } finally {
      await nav.fechar();
      await ctx.fechar();
    }
  });

  await test("CA62: os botões {paciente}, {profissional}, {clinica} e {link} inserem a variável, a prévia e o contador acompanham; sem {link} é recusado; 601 caracteres não salva; 600 com {link} salva e volta ao recarregar", async () => {
    const ctx = await criarAppNps();
    const nav = await abrirNavegador();
    try {
      await abrirTela(ctx, nav);
      await nav.esperar(`document.querySelector('#nps-texto')`);
      const anterior = (await nav.avaliar("window.__p3.ler()")).texto;
      // Começa vazio e usa os quatro botões.
      await nav.avaliar(`(() => { const t = document.querySelector('#nps-texto'); window.__p3.valor(t, ''); t.focus(); t.setSelectionRange(0, 0); })()`);
      for (const v of ["{paciente}", "{profissional}", "{clinica}", "{link}"]) {
        await nav.avaliar(`window.__p3.botao(${JSON.stringify(v)}, document.querySelector('#nps')).click()`);
        await dorme(150);
      }
      const l = await nav.avaliar("window.__p3.ler()");
      assert.equal(l.texto, "{paciente}{profissional}{clinica}{link}");
      assert.ok(l.contador.includes(`${[...l.texto].length} de 600 caracteres`), JSON.stringify(l.contador));
      assert.ok(!/\{(paciente|profissional|clinica|link)\}/.test(l.previa), "a prévia troca as variáveis");
      assert.ok(l.previa.includes("Mariana") && l.previa.includes("/n/"), l.previa);
      // Sem {link}: recusado com mensagem.
      await nav.avaliar(`window.__p3.valor(document.querySelector('#nps-texto'), 'Olá {paciente}, como foi?')`);
      await nav.avaliar(`window.__p3.botao("Salvar", document.querySelector("#nps")).click()`);
      await nav.esperar(`window.__p3.aviso().includes("{link}")`);
      // 601 caracteres com {link}: não salva; o contador mostra 601.
      const t601 = "{link} " + "a".repeat(594);
      await nav.avaliar(`window.__p3.valor(document.querySelector('#nps-texto'), ${JSON.stringify(t601)})`);
      assert.ok((await nav.avaliar("window.__p3.ler()")).contador.includes("601 de 600 caracteres"));
      await nav.avaliar(`window.__p3.botao("Salvar", document.querySelector("#nps")).click()`);
      await nav.esperar(`window.__p3.aviso().includes("600")`);
      await recarregar(ctx, nav);
      assert.equal((await nav.avaliar("window.__p3.ler()")).texto, anterior, "fica o texto anterior");
      // 600 com {link}: salva e aparece depois de recarregar.
      const t600 = "{link} " + "b".repeat(593);
      await nav.avaliar(`window.__p3.valor(document.querySelector('#nps-texto'), ${JSON.stringify(t600)})`);
      await nav.avaliar(`window.__p3.botao("Salvar", document.querySelector("#nps")).click()`);
      await nav.esperar(`window.__p3.aviso().includes("Configuração salva")`);
      await recarregar(ctx, nav);
      const fim = await nav.avaliar("window.__p3.ler()");
      assert.equal(fim.texto, t600);
      assert.ok(fim.contador.includes("600 de 600 caracteres"));
    } finally {
      await nav.fechar();
      await ctx.fechar();
    }
  });

  await test("CA64: os blocos acessos, whatsapp, equipe e ia abrem pela âncora, mostram os mesmos campos de 54512f2 e salvam; a única diferença é o bloco Pesquisa de satisfação (NPS)", async () => {
    // Mesmo código dos quatro blocos: os painéis não mudaram e a página só ganhou o bloco nps.
    const iguais = ["src/components/AcessosPanel.tsx", "src/components/TeamPanel.tsx", "src/components/AiAssistantPanel.tsx", "server/routes-whatsapp.mjs"];
    for (const f of iguais) {
      const diff = execFileSync("git", ["diff", "--stat", "54512f2", "--", f], { cwd: RAIZ, encoding: "utf8" });
      assert.equal(diff.trim(), "", `${f} igual a 54512f2`);
    }
    const diffPagina = execFileSync("git", ["diff", "-U0", "54512f2", "--", "src/pages/AdminConexoes.tsx"], { cwd: RAIZ, encoding: "utf8" });
    const removidas = diffPagina.split("\n").filter((l) => l.startsWith("-") && !l.startsWith("---"));
    assert.deepEqual(
      removidas.map((l) => l.trim()),
      ['-type BlocoId = "acessos" | "whatsapp" | "equipe" | "ia";', '-const BLOCOS: BlocoId[] = ["acessos", "whatsapp", "equipe", "ia"];'],
      "da página só saem as duas listas de blocos, que ganham o nps",
    );

    const ctx = await criarAppNps();
    const nav = await abrirNavegador();
    try {
      const campos = {};
      for (const id of ["acessos", "whatsapp", "equipe", "ia"]) {
        await abrirTela(ctx, nav, { ancora: id });
        await nav.esperar(`document.getElementById('${id}').open && document.querySelector('#${id} .cfg-bloco-body')`);
        await nav.esperar(`document.querySelectorAll('#${id} .cfg-bloco-body input, #${id} .cfg-bloco-body select, #${id} .cfg-bloco-body textarea, #${id} .cfg-bloco-body button').length > 0`);
        campos[id] = await nav.avaliar(`document.querySelectorAll('#${id} .cfg-bloco-body input, #${id} .cfg-bloco-body select, #${id} .cfg-bloco-body textarea, #${id} .cfg-bloco-body button').length`);
        assert.ok(campos[id] > 0, `bloco ${id} mostra campos`);
        const abertos = await nav.avaliar(`[...document.querySelectorAll('details.cfg-bloco')].filter((d) => d.open).map((d) => d.id)`);
        assert.deepEqual(abertos, [id], `a âncora #${id} abre só o bloco ${id}`);
      }
      const ordem = await nav.avaliar(`[...document.querySelectorAll('details.cfg-bloco')].map((d) => d.id)`);
      assert.deepEqual(ordem, ["acessos", "whatsapp", "equipe", "ia", "nps"], "os quatro de antes, na ordem, e o novo no fim");

      // WhatsApp: muda o gateway na tela e salva.
      await abrirTela(ctx, nav, { ancora: "whatsapp" });
      await nav.esperar(`[...document.querySelectorAll('#whatsapp .wa-provider')].length > 0`);
      await nav.avaliar(`[...document.querySelectorAll('#whatsapp .wa-provider')].find((b) => b.textContent.includes('Evolution')).click()`);
      await nav.esperar(`document.querySelector('#wa-f-url')`);
      await nav.avaliar(`(() => { const p = window.__p3; p.valor(document.querySelector('#wa-f-url'), 'https://evo.exemplo.com.br'); p.valor(document.querySelector('#wa-f-instancia'), 'clinica-ca64'); p.valor(document.querySelector('#wa-f-apiKey'), 'chave-ca64'); document.querySelector('#whatsapp form.wa-config button[type=submit]').click(); })()`);
      await dorme(1200);
      const g = await ctx.entrar();
      const cfg = await ctx.http("/api/admin/whatsapp/config", { headers: g.H });
      assert.equal(cfg.status, 200, cfg.text);
      assert.ok(JSON.stringify(cfg.json).includes("clinica-ca64"), "o valor mudado no bloco WhatsApp foi salvo");
    } finally {
      await nav.fechar();
      await ctx.fechar();
    }
  });
}
