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

/**
 * Regra do PRD₀ (R1 a R19) que cada Regra de Negócio do conjunto refinado cobre, pela fonte da
 * regra (PRD₀, Regras de negócio, Rn). CA67: o nome de cada teste novo cita a regra do PRD₀.
 */
export const PRD0_POR_RN = {
  RN1: "R1", RN2: "R2", RN4: "R3", RN41: "R3", RN5: "R4", RN6: "R5", RN7: "R6", RN10: "R7",
  RN11: "R8", RN12: "R8", RN13: "R9", RN14: "R9", RN15: "R9", RN16: "R10", RN22: "R11",
  RN24: "R12", RN25: "R13", RN29: "R14", RN30: "R15", RN33: "R15", RN34: "R16", RN31: "R17",
  RN32: "R17", RN36: "R18", RN37: "R19",
};

/** Acrescenta ao nome " [PRD₀ Rn]" das regras RN citadas nele; nome sem RN coberta fica igual. */
export function nomeComPrd0(nome) {
  const rs = [];
  for (const m of String(nome).matchAll(/\bRN\d+\b/g)) {
    const r = PRD0_POR_RN[m[0]];
    if (r && !rs.includes(r)) rs.push(r);
  }
  return rs.length ? `${nome} [PRD₀ ${rs.join(", ")}]` : nome;
}

export async function rodarTestesNps({ test: testOriginal, pasta = PASTA_NPS, log = console } = {}) {
  const test = (nome, ...resto) => testOriginal(nomeComPrd0(nome), ...resto);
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
