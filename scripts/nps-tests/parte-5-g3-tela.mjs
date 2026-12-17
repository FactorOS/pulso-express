/**
 * Parte 5, G5.3: aba Detratores (NPS) na Recuperação, no Chromium a 1280 px (tela T5).
 * CA47, CA48 (indicador, R29) e CA54 na tela, para gestão e recepção.
 */
import { abrirNavegador, temBuild } from "./_parte5-navegador.mjs";
import { consultasLivres, contarWa, criarDetrator, limparFila, vestirConsulta } from "./_parte5.mjs";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, RAIZ } = ajuda;
  const AGORA = "2026-12-17T13:00:00.000Z"; // quinta-feira 17/12/2026, 10:00 em São Paulo
  const relogio = criarRelogio(AGORA);
  const ctx = await criarAppNps({ relogio });
  const { db, http, base, entrar } = ctx;
  const textoDaPagina = (nav) => nav.avaliar("document.querySelector('main')?.innerText || document.body.innerText");
  let nav;
  try {
    assert.ok(temBuild(RAIZ || process.cwd()), "build do front em dist/ (npm run build)");
    nav = await abrirNavegador({ base, largura: 1280, altura: 1000, agoraIso: AGORA });

    await test("CA47 (aceite, RN33): a aba fica ao lado das outras e o item mostra nota, paciente, consulta, comentário, há quanto tempo e Novo", async () => {
      limparFila(db);
      const ap = consultasLivres(db)[0];
      criarDetrator(db, { consulta: ap, enviadaEm: "2026-12-17T09:30:00.000Z", respondidaEm: "2026-12-17T10:00:00.000Z", nota: 4, pacienteNome: "Maria Souza", comentario: "Demorou muito" });
      vestirConsulta(db, ap, { servico: "Retorno", profissional: "Dr. Paulo", inicio: "2026-12-16T17:00:00.000Z" });

      await nav.entrar(undefined, "/admin/recuperacao");
      await nav.aguardar("document.querySelector('button.nps-det-tab')", 20000, "aba Detratores (NPS)");
      const abas = await nav.avaliar("[...document.querySelectorAll('.seg-tabs [role=tab]')].map((b) => b.childNodes[0].textContent.trim())");
      assert.deepEqual(abas, ["Anti-No-Show 24h", "Orçamentos Parados", "Retornos Vencidos", "Detratores (NPS)", "Histórico"]);
      await nav.clicar("button.nps-det-tab");
      await nav.aguardar("document.querySelector('.nps-det-item')", 10000, "item da fila");
      const item = await nav.avaliar("document.querySelector('.nps-det-item').innerText");
      for (const esperado of ["4", "Maria Souza", "Retorno", "Dr. Paulo", "16/12/2026", "“Demorou muito”", "Respondeu há 3 horas", "Novo"]) {
        assert.ok(item.includes(esperado), `o item mostra ${esperado}: ${item}`);
      }
      assert.equal(await nav.avaliar("document.querySelector('.nps-det-score b').textContent"), "4");
    });

    await test("CA48 (aceite, R29, RN27): com 3 Novo, 1 Contatado e 1 Resolvido o indicador mostra 3, e o dinheiro do card não muda", async () => {
      limparFila(db);
      await nav.ir("/admin/recuperacao");
      await nav.aguardar("document.querySelector('[data-indicador=detratores-sem-contato]') && document.querySelector('.radar-big-num')", 20000, "card");
      const dinheiro = "[...document.querySelectorAll('.radar-impact-grid .radar-big-num, .radar-impact-grid .cpill:not(.nps-det-indicador) .cpill-val, .radar-impact-grid .radar-saved-meta')].map((e) => e.innerText.trim())";
      const antes = await nav.avaliar(dinheiro);
      assert.ok(antes.length >= 5 && antes.every((v) => v.includes("R$")), `valores do card antes: ${antes}`);
      const l = consultasLivres(db);
      for (let i = 0; i < 3; i++) criarDetrator(db, { consulta: l[i], respondidaEm: "2026-12-17T11:00:00.000Z", nota: 3 });
      criarDetrator(db, { consulta: l[3], respondidaEm: "2026-12-16T11:00:00.000Z", status: "contatado", contatadoEm: "2026-12-16T12:00:00.000Z" });
      criarDetrator(db, { consulta: l[4], respondidaEm: "2026-12-15T11:00:00.000Z", status: "resolvido", resolvidoEm: "2026-12-15T12:00:00.000Z" });
      await nav.ir("/admin/recuperacao");
      await nav.aguardar("document.querySelector('[data-indicador=detratores-sem-contato]')?.innerText.includes('3 de 4')", 20000, "indicador 3 de 4");
      const ind = await nav.avaliar("document.querySelector('[data-indicador=detratores-sem-contato]').innerText");
      assert.ok(ind.includes("Detratores sem contato") && ind.includes("3 de 4 pacientes"), ind);
      const depois = await nav.avaliar(dinheiro);
      assert.deepEqual(depois, antes, "os valores em dinheiro do card são os mesmos de antes dos detratores");
    });

    await test("CA54 (aceite, RN28): na tela, gestão e recepção veem X no topo com o selo âmbar Atrasado; Y e Z sem o selo; nenhuma notificação", async () => {
      limparFila(db);
      const l = consultasLivres(db);
      const X = criarDetrator(db, { consulta: l[0], respondidaEm: "2026-12-14T13:00:00.000Z", pacienteNome: "Xavier Prado" });
      const Y = criarDetrator(db, { consulta: l[1], respondidaEm: "2026-12-17T12:00:00.000Z", pacienteNome: "Yara Campos" });
      const Z = criarDetrator(db, { consulta: l[2], respondidaEm: "2026-12-14T13:30:00.000Z", status: "contatado", contatadoEm: "2026-12-15T13:00:00.000Z", pacienteNome: "Zeca Moura" });
      const wa0 = contarWa(db);
      const ler = `[...document.querySelectorAll('.nps-det-item')].map((a) => ({ id: a.dataset.item, atrasado: Boolean(a.querySelector('.nps-det-st-atrasado')), cor: a.querySelector('.nps-det-st-atrasado') ? getComputedStyle(a.querySelector('.nps-det-st-atrasado')).backgroundColor : null, texto: a.querySelector('.nps-det-st-atrasado')?.textContent || '' }))`;
      for (const [como, caminho] of [[undefined, "/admin/recuperacao"], ["recepcao", "/admin/detratores"]]) {
        await nav.entrar(como, caminho);
        if (!como) {
          await nav.aguardar("document.querySelector('button.nps-det-tab')", 20000, "aba");
          await nav.clicar("button.nps-det-tab");
        }
        await nav.aguardar("document.querySelectorAll('.nps-det-item').length === 3", 20000, "três itens");
        const itens = await nav.avaliar(ler);
        const quem = como || "gestao";
        assert.deepEqual(itens.map((i) => i.id), [X.itemId, Y.itemId, Z.itemId], `${quem}: X no topo`);
        assert.equal(itens[0].atrasado, true, `${quem}: X com selo`);
        assert.equal(itens[0].texto, "Atrasado");
        assert.equal(itens[0].cor, "rgb(255, 243, 207)", `${quem}: selo âmbar`);
        assert.equal(itens[1].atrasado, false, `${quem}: Y sem selo`);
        assert.equal(itens[2].atrasado, false, `${quem}: Z sem selo`);
      }
      assert.equal(contarWa(db), wa0, "nenhuma mensagem enviada");
      assert.equal(await nav.avaliar("window.__abertos.length"), 0, "nada foi aberto");
    });

    await test("T5 (gestão): os rótulos novos da tela batem com a Especificação (aba, indicador, painel)", async () => {
      await nav.entrar(undefined, "/admin/recuperacao");
      await nav.aguardar("document.querySelector('button.nps-det-tab')", 20000, "aba");
      await nav.clicar("button.nps-det-tab");
      await nav.aguardar("document.querySelector('.nps-det-drawer')", 10000, "painel");
      const t = await textoDaPagina(nav);
      for (const r of ["Detratores (NPS)", "Detratores sem contato", "Contato com Xavier Prado", "Mensagem pronta para o WhatsApp", "Enviar pelo WhatsApp", "Copiar script", "Anotação do contato", "visível só para a equipe"]) {
        assert.ok(t.toLowerCase().includes(r.toLowerCase()), `mostra ${r}`);
      }
      const r = await http("/api/admin/nps/detratores", { headers: (await entrar()).H });
      assert.equal(await nav.avaliar("document.querySelector('.nps-det-tab .seg-tab-count').textContent"), String(r.json.contagem.abertos));
    });
  } finally {
    if (nav) await nav.fechar();
    await ctx.fechar();
  }
}
