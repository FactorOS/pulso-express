/**
 * Parte 7 do NPS (PULSO-NPS-01): página pública da pesquisa /n/:token, telas T2 e T3.
 * Aceite no Chromium a 390 px, sem sessão, sobre as rotas reais API9, API10 e API11 (parte 2);
 * unidade sobre src/lib/pesquisa-nps.ts.
 */
import path from "node:path";
import { abrirNavegador, garantirBuild, prepararPesquisa } from "./_navegador-parte7.mjs";

const TEXTO = `(() => document.body.innerText)()`;

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, importarFront, RAIZ } = ajuda;
  const lib = await importarFront({ entrada: path.join(RAIZ, "src", "lib", "pesquisa-nps.ts") });

  garantirBuild();
  const relogio = criarRelogio("2026-12-17T15:00:00.000Z");
  const ctx = await criarAppNps({ relogio });
  const nav = await abrirNavegador();
  const { pagina } = nav;
  const abrirPesquisa = async (token) => {
    await pagina.abrir(`${ctx.base}/n/${token}`);
    await pagina.esperar(`!document.querySelector('[aria-busy="true"]') && document.querySelector('.pnps-pagina') && !document.querySelector('.pnps-carregando')`, {
      oque: "página da pesquisa carregada",
    });
  };

  try {
    await test("CA15 (R5): o link abre sem login com Clínica Demo, Retorno e 17/12/2026, a pergunta para Maria e 11 botões de 0 a 10", async () => {
      const { token } = prepararPesquisa(ctx.db, {
        clinica: "Clínica Demo",
        paciente: "Maria Souza",
        servico: "Retorno",
        consultaEm: "2026-12-17T12:00:00.000Z",
      });
      await abrirPesquisa(token);
      const t = await pagina.avaliar(`(() => ({
        url: location.pathname,
        cabecalho: document.querySelector('.pnps-cabecalho')?.innerText || '',
        consulta: document.querySelector('.pnps-consulta')?.innerText || '',
        pergunta: document.querySelector('h1')?.innerText || '',
        botoes: [...document.querySelectorAll('fieldset button')].map((b) => b.textContent.trim()),
        senha: !!document.querySelector('input[type=password]'),
      }))()`);
      assert.equal(t.url, `/n/${token}`, "continua na página da pesquisa, sem ir para o login");
      assert.equal(t.senha, false, "não pede login");
      assert.match(t.cabecalho, /Clínica Demo/);
      assert.match(t.consulta, /17\/12\/2026/);
      assert.match(t.consulta, /Retorno/);
      assert.equal(t.pergunta, "Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?");
      assert.deepEqual(t.botoes, ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    });

    await test("CA16 (R5, RNF4): só com Tab os 11 botões recebem foco de 0 a 10, cada um com o número no nome acessível, e Enter na nota 8 mostra a pergunta seguinte", async () => {
      const { token } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
      await abrirPesquisa(token);
      const ordem = [];
      for (let i = 0; i < 25 && ordem.length < 11; i++) {
        await pagina.tecla("Tab");
        const foco = await pagina.avaliar(`(() => {
          const el = document.activeElement;
          return el && el.closest('fieldset') && el.tagName === 'BUTTON' ? el.getAttribute('aria-label') : null;
        })()`);
        if (foco) ordem.push(foco);
      }
      assert.deepEqual(
        ordem,
        lib.NOTAS.map((n) => `Nota ${n} de 10`),
        "foco em ordem de 0 a 10",
      );
      const ax = await pagina.arvoreAcessibilidade();
      const botoesAx = ax.filter((n) => n.papel === "button" && /^Nota \d+ de 10$/.test(n.nome || ""));
      assert.equal(botoesAx.length, 11, "11 botões na árvore de acessibilidade");
      botoesAx.forEach((b, i) => assert.equal(b.nome, `Nota ${i} de 10`));
      const semTabindex = await pagina.avaliar(`[...document.querySelectorAll('fieldset button')].every((b) => b.type === 'button' && b.tabIndex === 0)`);
      assert.ok(semTabindex, "botões nativos type=button sem tabindex positivo");
      // volta o foco até a nota 8 e aciona com Enter
      await pagina.avaliar(`document.querySelector('[aria-label="Nota 8 de 10"]').focus()`);
      await pagina.tecla("Enter");
      await pagina.esperar(`document.querySelector('[aria-label="Nota 8 de 10"]').getAttribute('aria-pressed') === 'true'`, { oque: "nota 8 escolhida" });
      const escolhidos = await pagina.avaliar(`[...document.querySelectorAll('fieldset button[aria-pressed="true"]')].map((b) => b.textContent)`);
      assert.deepEqual(escolhidos, ["8"], "só a nota 8 fica escolhida");
      await pagina.esperar(`document.body.innerText.includes('O que podemos melhorar?')`, { oque: "pergunta seguinte da nota 8" });
    });
  } finally {
    await nav.fechar();
    await ctx.fechar();
  }
}
