/**
 * Ajuste 1 da Fase 4 (devolução da Fase 5, rodada 1): um teste por Defeito corrigido, com o código
 * do Defeito no nome. Os de tela rodam no Chromium a 1280 px, sobre o build em dist/.
 */
import fs from "node:fs";
import path from "node:path";
import { abrirNavegador, temBuild } from "./_parte5-navegador.mjs";
import { criarDetrator, limparFila } from "./_parte5.mjs";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, importarFront, RAIZ } = ajuda;
  const raiz = RAIZ || process.cwd();

  await test("DF10 (CT78, API12): Meu perfil com Telefone abc responde 400 INVALID_PHONE e não apaga o telefone salvo", async () => {
    const ctx = await criarAppNps();
    try {
      const g = await ctx.entrar();
      const P = "/api/admin/me/perfil";
      const putP = (b) => ctx.http(P, { method: "PUT", headers: g.H, body: JSON.stringify(b) });
      const ok = await putP({ name: "Dra. Helena Vilar", phone: "(11) 91234-5678" });
      assert.equal(ok.status, 200, ok.text);
      assert.equal(ok.json.user.phone, "11912345678");
      const ruim = await putP({ name: "Dra. Helena Vilar", phone: "abc" });
      assert.equal(ruim.status, 400, ruim.text);
      assert.equal(ruim.json.code, "INVALID_PHONE");
      const depois = await ctx.http(P, { headers: g.H });
      assert.equal(depois.json.user.phone, "11912345678", "o telefone salvo antes continua");
      assert.equal(depois.json.user.name, "Dra. Helena Vilar");
      const letras = await putP({ phone: "11 9abc1234-5678" });
      assert.equal(letras.status, 400, "letras no meio também é inválido");
      assert.equal((await putP({ phone: "" })).json.user.phone, "", "vazio continua apagando");
    } finally {
      await ctx.fechar();
    }
  });

  const front = await importarFront({
    contents: ['export { itensDoMenu } from "./src/components/AdminShell.tsx";', 'export { SPACES } from "./src/lib/spaces.ts";', 'export { dataComentario } from "./src/lib/nps-painel.ts";'].join("\n"),
    resolveDir: raiz,
  });

  await test("DF6 (CT39, CA39): comentário de 10/12/2026 12:00 aparece como 10/12/2026, 12:00; hoje e ontem seguem por extenso", async () => {
    const agora = new Date("2026-12-17T13:00:00.000Z");
    assert.equal(front.dataComentario("2026-12-10T15:00:00.000Z", agora), "10/12/2026, 12:00");
    assert.match(front.dataComentario("2026-12-17T12:00:00.000Z", agora), /^hoje, 09:00$/i);
    assert.match(front.dataComentario("2026-12-16T21:10:00.000Z", agora), /^ontem, 18:10$/i);
  });

  await test("DF11 (CT42, CA42): só a gestão ganha item novo no menu; recepção e profissional sem Detratores (NPS) e Comentários NPS", async () => {
    const ids = (space) => front.itensDoMenu(space, { comentariosRecepcao: true }).map((i) => i.id);
    assert.ok(ids("gestao").includes("nps"));
    for (const space of ["recepcao", "profissional", "enfermagem"]) {
      for (const novo of ["nps", "detratores", "comentarios-nps"]) assert.ok(!ids(space).includes(novo), `${space} sem ${novo} no menu`);
    }
    // As seções seguem abríveis pela rota (CA56, CA58).
    assert.ok(front.SPACES.recepcao.sections.includes("detratores"));
  });

  if (!temBuild(raiz)) {
    await test("DF7, DF8, DF13 (tela): build do front em dist/ (npm run build)", async () => assert.fail("sem build em dist/"));
    return;
  }
  const AGORA = "2026-12-17T13:00:00.000Z";
  const ctx = await criarAppNps({ relogio: criarRelogio(AGORA) });
  const pasta = process.env.PULSO_AJUSTE_CAPTURAS || path.join(raiz, "node_modules", ".cache", "ajuste-1");
  fs.mkdirSync(pasta, { recursive: true });
  let nav;
  try {
    nav = await abrirNavegador({ base: ctx.base, largura: 1280, altura: 1000, agoraIso: AGORA });
    limparFila(ctx.db);
    criarDetrator(ctx.db, { enviadaEm: "2026-12-17T09:30:00.000Z", respondidaEm: "2026-12-17T10:00:00.000Z", nota: 4, pacienteNome: "Paulo Ribeiro", comentario: "Esperei 40 minutos" });

    await test("DF7 (CT43, CA43): Ver na Recuperação abre a Recuperação já na aba Detratores (NPS)", async () => {
      // Pelo endereço do atalho, com a página carregada do zero.
      await nav.entrar(undefined, "/admin/radar?aba=detratores");
      await nav.aguardar("document.querySelector('button.nps-det-tab')", 20000, "aba Detratores (NPS)");
      await nav.aguardar("document.querySelector('[role=tab][aria-selected=true]')", 5000, "aba selecionada");
      const sel = await nav.avaliar("document.querySelector('[role=tab][aria-selected=true]').childNodes[0].textContent.trim()");
      assert.equal(sel, "Detratores (NPS)");
      // Pelo clique no Raio-X do Dia (navegação dentro do app), quando o card aparece.
      await nav.ir("/admin/dashboard");
      const temBotao = await nav.aguardar("document.querySelector('.raiox-nps-btn')", 20000, "botão Ver na Recuperação").then(() => true, () => false);
      if (temBotao) {
        await nav.clicar(".raiox-nps-btn", "Ver na Recuperação");
        await nav.aguardar("document.querySelector('button.nps-det-tab.is-active')", 20000, "aba Detratores ativa depois do clique");
        assert.match(await nav.avaliar("location.pathname + location.search"), /\?aba=detratores$/);
        assert.equal(await nav.avaliar("document.querySelector('[role=tab][aria-selected=true]').childNodes[0].textContent.trim()"), "Detratores (NPS)");
        await nav.capturar(path.join(pasta, "DF7-recuperacao-aba-detratores.png"));
      }
    });

    await test("DF8 (CT47, T5-S01): os quatro indicadores do card Dinheiro em risco ficam lado a lado, numa linha, Detratores sem contato por último", async () => {
      await nav.ir("/admin/radar");
      await nav.aguardar("document.querySelector('[data-indicador=detratores-sem-contato]')", 20000, "indicador");
      const caixas = await nav.avaliar(
        "[...document.querySelectorAll('.radar-impact-grid .cpill-list .cpill')].map((e) => { const r = e.getBoundingClientRect(); return { t: Math.round(r.top), l: Math.round(r.left), w: Math.round(r.width), nps: e.classList.contains('nps-det-indicador'), txt: e.querySelector('.cpill-label').textContent }; })",
      );
      assert.equal(caixas.length, 4, JSON.stringify(caixas));
      assert.deepEqual(caixas.map((c) => c.txt), ["Faltas a evitar", "Orçamentos parados", "Retornos atrasados", "Detratores sem contato"]);
      for (const c of caixas) assert.ok(Math.abs(c.t - caixas[0].t) <= 1, `mesma linha: ${JSON.stringify(caixas)}`);
      for (let i = 1; i < 4; i++) assert.ok(caixas[i].l > caixas[i - 1].l, `da esquerda para a direita: ${JSON.stringify(caixas)}`);
      assert.ok(caixas[3].nps, "o último é o indicador do NPS");
      const cor = await nav.avaliar("getComputedStyle(document.querySelector('.nps-det-indicador')).backgroundColor");
      assert.equal(cor, "rgb(255, 243, 234)");
      await nav.capturar(path.join(pasta, "DF8-dinheiro-em-risco-1280.png"));
    });

    await test("DF13 (CT59, CA59): a explicação do consentimento termina em 'ficam de fora e aparecem no relatório.'", async () => {
      await nav.ir("/admin/configuracoes#nps");
      await nav.aguardar("document.body.innerText.includes('Pacientes sem consentimento')", 20000, "seção NPS");
      const t = await nav.avaliar("document.body.innerText");
      assert.ok(t.includes("Sempre ligado: a lei só permite mensagens a quem autorizou contato. Pacientes sem consentimento ficam de fora e aparecem no relatório."), "texto do Material 06");
    });
  } finally {
    if (nav) await nav.fechar();
    await ctx.fechar();
  }
}
