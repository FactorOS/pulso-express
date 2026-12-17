/**
 * Carregador dos testes do NPS (R36): roda, em ordem alfabética, cada scripts/nps-tests/*.mjs
 * que não começa com "_". Usado por scripts/run-tests.mjs (suíte inteira) e por
 * scripts/run-nps-tests.mjs (só a pasta do NPS).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as ajuda from "./_ajuda.mjs";

export const PASTA_NPS = path.dirname(new URL(import.meta.url).pathname);

export function arquivosDeTesteNps(pasta = PASTA_NPS) {
  return fs
    .readdirSync(pasta)
    .filter((f) => f.endsWith(".mjs") && !f.startsWith("_"))
    .sort();
}

export async function rodarTestesNps({ test, pasta = PASTA_NPS, log = console } = {}) {
  const arquivos = arquivosDeTesteNps(pasta);
  log.log(`\n=== NPS: ${arquivos.length} arquivo(s) em scripts/nps-tests ===\n`);
  for (const arquivo of arquivos) {
    let mod;
    try {
      mod = await import(pathToFileURL(path.join(pasta, arquivo)).href);
    } catch (err) {
      await test(`Carregador NPS: ${arquivo} carrega`, () => {
        throw err;
      });
      continue;
    }
    if (typeof mod.default !== "function") {
      await test(`Carregador NPS: ${arquivo} exporta a função default`, () => {
        throw new Error("o arquivo não exporta default async function ({ test, assert, ajuda })");
      });
      continue;
    }
    await mod.default({ test, assert, ajuda });
  }
  return arquivos.length;
}
