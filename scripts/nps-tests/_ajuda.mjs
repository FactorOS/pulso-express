/**
 * Base de testes do NPS (PULSO-NPS-01, R36): o que todo arquivo de scripts/nps-tests usa.
 *
 *   criarRelogio(iso)      relógio injetado: agora(), definir(iso), avancar({ dias, horas, minutos }), iso()
 *   criarAppNps({ relogio }) createApp com banco em memória e o relógio injetado, já ouvindo numa porta;
 *                          devolve { app, db, wa, base, http, entrar, fechar }
 *   entrar(como)           demo-login: undefined = gestão; "recepcao", "enfermagem" ou "medico";
 *                          devolve { status, json, H } com H = cabeçalhos com o cookie da sessão
 *
 * Cada parte escreve os próprios testes em scripts/nps-tests/<arquivo>.mjs, com
 * `export default async function ({ test, assert, ajuda }) { ... }` e o código da regra no nome.
 * Arquivos que começam com "_" não são carregados como testes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-nps-"));
process.env.PULSO_SECRET_KEY_FILE ||= path.join(TMP, ".secret.key");
process.env.PULSO_DEMO ||= "1";
process.env.PULSO_QUIET_SEED ||= "1";
process.env.PULSO_PUBLIC_RATE_MAX ||= "100000";

export const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");

export function criarRelogio(inicio = "2026-12-17T13:00:00.000Z") {
  let t = new Date(inicio).getTime();
  if (Number.isNaN(t)) throw new Error("relógio: data inválida");
  return {
    agora: () => new Date(t),
    iso: () => new Date(t).toISOString(),
    definir(iso) {
      t = new Date(iso).getTime();
      return new Date(t);
    },
    avancar({ dias = 0, horas = 0, minutos = 0, segundos = 0 } = {}) {
      t += (((dias * 24 + horas) * 60 + minutos) * 60 + segundos) * 1000;
      return new Date(t);
    },
  };
}

let contador = 0;
export async function criarAppNps({ relogio = criarRelogio(), ...opcoes } = {}) {
  const { createApp } = await import("../../server/index.mjs");
  const { openDatabase } = await import("../../server/db.mjs");
  const dir = path.join(TMP, `app-${process.pid}-${++contador}`);
  fs.mkdirSync(dir, { recursive: true });
  const db = openDatabase(":memory:");
  const { app, wa } = createApp({
    db,
    silent: true,
    whatsappDir: path.join(dir, "wa"),
    examesDir: path.join(dir, "exames"),
    midiaDir: path.join(dir, "midia"),
    agora: relogio.agora,
    ...opcoes,
  });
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

  async function entrar(como) {
    const r = await http("/api/auth/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(como ? { as: como } : {}),
    });
    const cookie = (r.headers.get("set-cookie") || "").split(";")[0];
    return { status: r.status, json: r.json, H: { "Content-Type": "application/json", Cookie: cookie } };
  }

  async function fechar() {
    await new Promise((r) => server.close(() => r()));
    try {
      db.close();
    } catch {
      /* já fechado */
    }
  }

  return { app, db, wa, base, relogio, http, entrar, fechar };
}

/**
 * Empacota um módulo do front (TypeScript) para o Node importar nos testes, com o esbuild que
 * já vem com o Vite. react, react-dom e lucide-react ficam de fora (resolvidos em node_modules).
 * `contents` permite empacotar uma versão antiga do arquivo (ex.: git show 54512f2:...).
 */
export async function importarFront({ entrada, contents, resolveDir }) {
  const esbuild = await import("esbuild");
  const opts = {
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    external: ["react", "react-dom", "react/jsx-runtime", "lucide-react"],
    logLevel: "silent",
  };
  const r = contents
    ? await esbuild.build({ ...opts, stdin: { contents, resolveDir, loader: "tsx", sourcefile: "entrada.tsx" } })
    : await esbuild.build({ ...opts, entryPoints: [entrada] });
  const pasta = path.join(RAIZ, "node_modules", ".cache", "nps-tests");
  fs.mkdirSync(pasta, { recursive: true });
  const arquivo = path.join(pasta, `m-${process.pid}-${++contador}.mjs`);
  fs.writeFileSync(arquivo, r.outputFiles[0].text);
  try {
    return await import(arquivo);
  } finally {
    try {
      fs.unlinkSync(arquivo);
    } catch {
      /* ignora */
    }
  }
}
