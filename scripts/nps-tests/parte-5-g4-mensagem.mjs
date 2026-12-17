/**
 * Parte 5, G5.4: mensagem pronta (modelo fixo, wa.me) e a visão da recepção.
 * RN44 (unidade), CA49, CA55, CA56 (tela) e RN31, no Chromium a 1280 px.
 */
import fs from "node:fs";
import path from "node:path";
import { abrirNavegador } from "./_parte5-navegador.mjs";
import { consultasLivres, contarWa, criarDetrator, limparFila, nomear, vestirConsulta } from "./_parte5.mjs";

async function carregarLibTela(raiz) {
  const ts = (await import("typescript")).default;
  const fonte = fs.readFileSync(path.join(raiz, "src", "lib", "nps-detratores.ts"), "utf8");
  const js = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
}

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const RAIZ = ajuda.RAIZ || process.cwd();
  const lib = await carregarLibTela(RAIZ);

  await test("RN44 (unidade): o mesmo modelo fixo para todo detrator, com primeiro nome e clínica; wa.me com o texto editado", async () => {
    const m = lib.mensagemInicial("Maria", "Clínica Demo");
    const a = lib.mensagemInicial("Ana", "Clínica Demo");
    assert.equal(m, "Olá Maria, aqui é da Clínica Demo. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar?");
    assert.equal(a.replace("Ana", "Maria"), m, "só o nome muda");
    assert.equal(lib.MODELO_MENSAGEM_DETRATOR.includes("{paciente}") && lib.MODELO_MENSAGEM_DETRATOR.includes("{clinica}"), true);
    const editado = m.replace("conversar", "falar");
    const url = lib.linkWhatsApp("(11) 90000-0000", editado);
    assert.equal(url, "https://wa.me/5511900000000?text=" + encodeURIComponent(editado));
    assert.equal(lib.linkWhatsApp("5511900000000", "x"), "https://wa.me/5511900000000?text=x");
    assert.equal(lib.formatarTelefone("5511900000000"), "(11) 90000-0000");
    assert.equal(lib.tempoDesde("2026-12-17T10:00:00.000Z", Date.parse("2026-12-17T13:00:00.000Z")), "3 horas");
    assert.equal(lib.dataHoraConsulta("2026-12-16T17:00:00.000Z"), "16/12/2026 às 14:00");
  });

  const AGORA = "2026-12-17T13:00:00.000Z";
  const relogio = criarRelogio(AGORA);
  const ctx = await criarAppNps({ relogio });
  const { db, http, base, entrar } = ctx;
  let nav;
  try {
    nav = await abrirNavegador({ base, largura: 1280, altura: 1000, agoraIso: AGORA });
    const textoMsg = () => nav.avaliar("document.querySelector('#nps-det-msg').value");
    const doItem = (id) => `document.querySelector('.nps-det-item[data-item="${id}"]')`;

    await test("CA49 (aceite, RN44): os dois textos iniciais são o mesmo modelo com Clínica Demo; o WhatsApp abre com o texto editado de Maria; nada é enviado", async () => {
      limparFila(db);
      db.prepare("UPDATE clinics SET name = 'Clínica Demo' WHERE id = 'cli_helena'").run();
      const l = consultasLivres(db);
      const M = criarDetrator(db, { consulta: l[0], respondidaEm: "2026-12-17T11:00:00.000Z", pacienteNome: "Maria Souza", telefone: "5511911112222" });
      const A = criarDetrator(db, { consulta: l[1], respondidaEm: "2026-12-17T10:00:00.000Z", pacienteNome: "Ana Lima", telefone: "5511933334444" });
      const wa0 = contarWa(db);
      await nav.entrar(undefined, "/admin/recuperacao");
      await nav.aguardar("document.querySelector('button.nps-det-tab')", 20000, "aba");
      await nav.clicar("button.nps-det-tab");
      await nav.aguardar(doItem(M.itemId), 10000, "item de Maria");
      await nav.avaliar(`${doItem(M.itemId)}.querySelector('.nps-det-btn-pri').click()`);
      await nav.aguardar("document.querySelector('.nps-det-drawer h2')?.textContent === 'Contato com Maria Souza'", 5000, "painel de Maria");
      const inicialM = await textoMsg();
      const editadoM = inicialM.replace("conversar", "falar");
      await nav.escrever("#nps-det-msg", editadoM);
      assert.equal(await nav.avaliar("window.__abertos.length"), 0, "nada abre antes do clique");
      await nav.clicar(".nps-det-drawer .nps-det-btn-pri", "Enviar pelo WhatsApp");
      const abertos = await nav.avaliar("window.__abertos");
      assert.equal(abertos.length, 1);
      assert.equal(abertos[0], "https://wa.me/5511911112222?text=" + encodeURIComponent(editadoM), "abre a conversa com o texto editado de Maria");
      await nav.avaliar(`${doItem(A.itemId)}.querySelector('.nps-det-btn-pri').click()`);
      await nav.aguardar("document.querySelector('.nps-det-drawer h2')?.textContent === 'Contato com Ana Lima'", 5000, "painel de Ana");
      const inicialA = await textoMsg();
      assert.ok(inicialM.includes("Maria") && inicialM.includes("Clínica Demo"), inicialM);
      assert.ok(inicialA.includes("Ana") && inicialA.includes("Clínica Demo"), inicialA);
      assert.equal(inicialA.replace("Ana", "Maria"), inicialM, "mesmo modelo, só o nome muda");
      assert.equal(inicialA, lib.mensagemInicial("Ana", "Clínica Demo"));
      assert.equal(contarWa(db), wa0, "o Pulso não enviou mensagem ao paciente");
    });

    await test("CA55 (aceite, RN31): Ana vê os dados, abre o WhatsApp, marca Contatado, anota Liguei, marca Resolvido e, ao recarregar, tudo ficou", async () => {
      limparFila(db);
      const ana = await entrar("recepcao");
      await nomear(ctx, ana, "Ana");
      const ap = consultasLivres(db)[0];
      const it = criarDetrator(db, { consulta: ap, respondidaEm: "2026-12-17T10:00:00.000Z", nota: 4, pacienteNome: "Maria Souza", comentario: "Demorou muito", telefone: "5511900000000" });
      vestirConsulta(db, ap, { servico: "Retorno", profissional: "Dr. Paulo", inicio: "2026-12-16T17:00:00.000Z" });
      await nav.entrar("recepcao", "/admin/detratores");
      await nav.aguardar(doItem(it.itemId), 20000, "item de Maria para a recepção");
      const tudo = await nav.avaliar(`${doItem(it.itemId)}.innerText + '\\n' + document.querySelector('.nps-det-drawer').innerText`);
      for (const v of ["Maria Souza", "(11) 90000-0000", "4", "Demorou muito", "Retorno", "Dr. Paulo", "16/12/2026"]) assert.ok(tudo.includes(v), `Ana vê ${v}`);
      await nav.avaliar(`${doItem(it.itemId)}.querySelector('.nps-det-btn-pri').click()`);
      await nav.clicar(".nps-det-drawer .nps-det-btn-pri", "Enviar pelo WhatsApp");
      const ab = await nav.avaliar("window.__abertos");
      assert.equal(ab.at(-1), "https://wa.me/5511900000000?text=" + encodeURIComponent(lib.mensagemInicial("Maria", ctx.db.prepare("SELECT name FROM clinics WHERE id='cli_helena'").get().name)));
      await nav.clicar(".nps-det-drawer .nps-det-btn", "Marcar como contatado");
      await nav.aguardar(`${doItem(it.itemId)}.querySelector('.nps-det-st-contatado')`, 8000, "Contatado");
      await nav.avaliar("document.querySelector('#nps-det-nota').focus()");
      await nav.escrever("#nps-det-nota", "Liguei");
      await nav.avaliar("document.querySelector('#nps-det-nota').blur()");
      await nav.aguardar("document.querySelector('[data-evento=anotacao]')", 8000, "anotação salva");
      await nav.clicar(".nps-det-drawer .nps-det-btn-ok", "Resolvido");
      await nav.aguardar(`${doItem(it.itemId)}.querySelector('.nps-det-st-resolvido')`, 8000, "Resolvido");
      await nav.ir("/admin/detratores");
      await nav.aguardar(doItem(it.itemId), 20000, "item após recarregar");
      assert.ok(await nav.avaliar(`Boolean(${doItem(it.itemId)}.querySelector('.nps-det-st-resolvido'))`), "Resolvido após recarregar");
      assert.equal(await nav.avaliar("document.querySelector('#nps-det-nota').value"), "Liguei");
      const tl = await nav.avaliar("document.querySelector('.nps-det-tl').innerText");
      assert.ok(tl.includes("Contatado por Ana"), tl);
      assert.ok(tl.includes("Resolvido por Ana"), tl);
    });

    await test("CA56 (aceite, tela, RN32): Ana vê só a aba Detratores (NPS), sem as outras filas, sem o card Dinheiro em risco e sem R$; o item não traz prontuário", async () => {
      for (const caminho of ["/admin/recuperacao", "/admin/detratores"]) {
        await nav.entrar("recepcao", caminho);
        await nav.aguardar("document.querySelector('main') && document.querySelector('main').innerText.length > 20", 20000, "página");
        const t = await nav.avaliar("document.querySelector('main').innerText");
        // /admin/recuperacao não é seção da recepção e cai em Atendimentos (comportamento existente, com preços): ali só o Radar não pode aparecer.
        const proibidos = caminho === "/admin/detratores" ? ["Anti-No-Show", "Orçamentos Parados", "Retornos Vencidos", "Dinheiro em risco", "Recuperado pelo Radar", "R$"] : ["Anti-No-Show", "Orçamentos Parados", "Retornos Vencidos", "Dinheiro em risco", "Recuperado pelo Radar"];
        for (const nao of proibidos) {
          assert.ok(!t.includes(nao), `${caminho}: não aparece ${nao}`);
        }
        if (caminho === "/admin/detratores") for (const nao of ["Prontuário", "Alergia", "Medicamento", "CPF", "Queixa"]) assert.ok(!t.includes(nao), `${caminho}: sem ${nao}`);
      }
      const abas = await nav.avaliar("[...document.querySelectorAll('[role=tab]')].map((b) => b.childNodes[0].textContent.trim())");
      assert.deepEqual(abas.filter(Boolean), ["Detratores (NPS)"]);
    });

    await test("RN31 (tela): na recepção, Resolvido não reabre (Marcar como contatado desabilitado); a gestão reabre", async () => {
      const itens = (await http("/api/admin/nps/detratores", { headers: (await entrar()).H })).json.itens;
      const res = itens.find((i) => i.status === "resolvido");
      await nav.entrar("recepcao", "/admin/detratores");
      await nav.aguardar(doItem(res.id), 20000, "item resolvido");
      const desab = await nav.avaliar(`[...${doItem(res.id)}.querySelectorAll('.nps-det-btn')].find((b) => b.textContent.includes('Marcar como contatado')).disabled`);
      assert.equal(desab, true);
      await nav.entrar(undefined, "/admin/recuperacao");
      await nav.aguardar("document.querySelector('button.nps-det-tab')", 20000, "aba");
      await nav.clicar("button.nps-det-tab");
      await nav.aguardar(doItem(res.id), 10000, "item");
      const desabG = await nav.avaliar(`[...${doItem(res.id)}.querySelectorAll('.nps-det-btn')].find((b) => b.textContent.includes('Marcar como contatado')).disabled`);
      assert.equal(desabG, false, "a gestão pode reabrir");
    });
  } finally {
    if (nav) await nav.fechar();
    await ctx.fechar();
  }
}
