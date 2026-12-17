#!/usr/bin/env node
/**
 * Só os testes do NPS (scripts/nps-tests/*.mjs), com o mesmo formato [OK]/[FAIL] da suíte.
 * A suíte inteira (npm test) também roda esta pasta no fim.
 * Uso: node scripts/run-nps-tests.mjs
 */
import { rodarTestesNps } from "./nps-tests/_carregador.mjs";

let passed = 0;
let failed = 0;
const failures = [];

async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    passed++;
    console.log(`  [OK] ${name} (${Date.now() - t0}ms)`);
  } catch (err) {
    failed++;
    failures.push({ name, err });
    console.error(`  [FAIL] ${name}: ${err?.message || err}`);
  }
}

await rodarTestesNps({ test });

console.log(`\nResultado: ${passed} passou, ${failed} falhou.\n`);
if (failed > 0) {
  for (const f of failures) console.error(`DETALHE [${f.name}]:`, f.err);
  process.exit(1);
}
process.exit(0);
