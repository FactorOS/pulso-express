/**
 * Parte 7 do NPS (PULSO-NPS-01): página pública da pesquisa /n/:token, telas T2 e T3.
 * Aceite no Chromium a 390 px, sem sessão, sobre as rotas reais API9, API10 e API11 (parte 2);
 * unidade sobre src/lib/pesquisa-nps.ts.
 */
import path from "node:path";
import { abrirNavegador, garantirBuild, prepararPesquisa } from "./_navegador-parte7.mjs";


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

    await test("CA18 (R6, RN21, RN14): nota 9 mostra \"O que você mais gostou?\", nota 5 \"O que podemos melhorar?\"; duas opções marcadas juntas; limite de 1.000 no comentário; envio com comentário vazio", async () => {
      for (const [nota, pergunta] of [
        [9, "O que você mais gostou?"],
        [5, "O que podemos melhorar?"],
      ]) {
        const { token, surveyId } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
        await abrirPesquisa(token);
        await pagina.clicar(`[aria-label="Nota ${nota} de 10"]`);
        await pagina.esperar(`document.querySelector('.pnps-cartao-titulo')?.innerText.includes(${JSON.stringify(pergunta)})`, { oque: `pergunta da nota ${nota}` });
        await pagina.clicar(".pnps-opcao:nth-of-type(1)");
        await pagina.clicar(".pnps-opcao:nth-of-type(2)");
        const marcadas = await pagina.avaliar(`[...document.querySelectorAll('.pnps-opcao[aria-pressed="true"]')].length`);
        assert.equal(marcadas, 2, `nota ${nota}: as duas opções marcadas ao mesmo tempo`);
        const campo = await pagina.avaliar(`(() => {
          const t = document.querySelector('.pnps-comentario textarea');
          return { max: t.maxLength, valor: t.value, contador: document.querySelector('.pnps-contador').innerText };
        })()`);
        assert.equal(campo.max, 1000, "o campo aceita até 1.000 caracteres");
        assert.equal(campo.valor, "", "comentário vazio");
        assert.match(campo.contador, /1\.000/, "o campo mostra o limite de 1.000 caracteres");
        await pagina.clicar(".pnps-enviar");
        await pagina.esperar(`document.body.innerText.includes('Obrigado')`, { oque: `agradecimento após enviar a nota ${nota} sem comentário` });
        const r = ctx.db.prepare("SELECT nota, comentario, opcoes_json FROM nps_responses WHERE survey_id = ?").get(surveyId);
        assert.ok(r, "resposta gravada");
        assert.equal(r.nota, nota);
        assert.ok(!r.comentario, "sem comentário");
        assert.equal(JSON.parse(r.opcoes_json).length, 2, "as duas opções gravadas");
      }
    });

    await test("CA19 (R7, RN17): nota 9 com pontualidade e \"Ótimo atendimento\" deixa a pesquisa respondida com tudo gravado e a resposta nos comentários do painel da gestão", async () => {
      const { token, surveyId } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
      await abrirPesquisa(token);
      await pagina.clicar('[aria-label="Nota 9 de 10"]');
      await pagina.esperar(`[...document.querySelectorAll('.pnps-opcao')].some((b) => b.innerText === 'Pontualidade')`, { oque: "opção Pontualidade" });
      await pagina.avaliar(`[...document.querySelectorAll('.pnps-opcao')].find((b) => b.innerText === 'Pontualidade').click()`);
      await pagina.avaliar(`document.querySelector('.pnps-comentario textarea').focus()`);
      await pagina.digitar("Ótimo atendimento");
      await pagina.esperar(`document.querySelector('.pnps-contador').innerText.startsWith('17/')`, { oque: "contador com 17 caracteres" });
      await pagina.clicar(".pnps-enviar");
      await pagina.esperar(`document.body.innerText.includes('Obrigado')`, { oque: "agradecimento" });
      const s = ctx.db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(surveyId);
      assert.equal(s.status, "respondida", "pesquisa respondida");
      const r = ctx.db.prepare("SELECT id, nota, comentario, opcoes_json FROM nps_responses WHERE survey_id = ?").get(surveyId);
      assert.equal(r.nota, 9);
      assert.equal(r.comentario, "Ótimo atendimento");
      const pub = await ctx.http(`/api/public/nps/${token}`);
      const pontualidade = (pub.json?.opcoes?.promotor || []).find((o) => o.rotulo === "Pontualidade");
      assert.ok(pontualidade, "API9 traz a opção Pontualidade nas notas 9 e 10");
      assert.deepEqual(JSON.parse(r.opcoes_json), [pontualidade.codigo], "a opção pontualidade gravada");
      const gestao = await ctx.entrar();
      const c = await ctx.http("/api/admin/nps/comentarios?filtro=com_comentario", { headers: gestao.H });
      assert.equal(c.status, 200, "comentários do painel (API5) para a gestão");
      const item = (c.json?.itens || []).find((i) => i.id === r.id || i.comentario === "Ótimo atendimento");
      assert.ok(item, "a resposta aparece nos comentários do painel");
      assert.equal(item.nota, 9);
    });

    await test("RN21 (R6): pergunta seguinte de 9 a 10 \"O que você mais gostou?\" e de 0 a 8 \"O que podemos melhorar?\", com a lista de opções da faixa", () => {
      const opcoes = { promotor: [{ codigo: "pontualidade", rotulo: "Pontualidade" }], melhorar: [{ codigo: "tempo_espera", rotulo: "Tempo de espera" }] };
      for (const n of [9, 10]) {
        assert.equal(lib.perguntaSeguinte(n), "O que você mais gostou?");
        assert.equal(lib.tituloCartao(n), "Que bom! O que você mais gostou?");
        assert.deepEqual(lib.opcoesDaNota(n, opcoes), opcoes.promotor);
      }
      for (let n = 0; n <= 8; n++) {
        assert.equal(lib.perguntaSeguinte(n), "O que podemos melhorar?");
        assert.deepEqual(lib.opcoesDaNota(n, opcoes), opcoes.melhorar);
      }
      assert.throws(() => lib.perguntaSeguinte(11), RangeError);
      assert.deepEqual(lib.alternarOpcao(["a"], "b", [{ codigo: "a" }, { codigo: "b" }]), ["a", "b"], "múltipla escolha");
      assert.deepEqual(lib.alternarOpcao(["a", "b"], "a", [{ codigo: "a" }, { codigo: "b" }]), ["b"]);
      assert.deepEqual(lib.corpoResposta(5, ["a"], "   "), { nota: 5, opcoes: ["a"] }, "comentário vazio não vai no corpo");
      assert.equal(lib.corpoResposta(5, [], "x".repeat(1001)).comentario.length, 1000, "comentário cortado em 1.000");
    });

    await test("CA26 (R8, RN10): token que o sistema nunca gerou mostra link inválido, diferente de encerrada e de já respondida, sem nome de clínica, paciente ou serviço", async () => {
      const nomes = { clinica: "Clínica Demo", paciente: "Maria Souza", servico: "Retorno" };
      // encerrada: enviada há 16 dias com validade de 7 (RN12)
      const encerrada = prepararPesquisa(ctx.db, { ...nomes, enviadaEm: "2026-12-01T13:00:00.000Z", validadeDias: 7 });
      // já respondida: respondida pela rota real antes de abrir (RN11)
      const respondida = prepararPesquisa(ctx.db, { ...nomes });
      const post = await ctx.http(`/api/public/nps/${respondida.token}/resposta`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nota: 8, opcoes: [] }),
      });
      assert.equal(post.status, 201, "resposta gravada pela API10");
      const ler = async (token) => {
        await abrirPesquisa(token);
        return pagina.avaliar(`(() => ({
          estado: document.querySelector('.pnps-aviso')?.dataset.estado || null,
          titulo: document.querySelector('.pnps-aviso-titulo')?.innerText || '',
          texto: document.body.innerText,
        }))()`);
      };
      const invalido = await ler("nuncaGeradoXXXXXXXXXXXXX");
      const exp = await ler(encerrada.token);
      const resp = await ler(respondida.token);
      assert.equal(invalido.estado, "invalido");
      assert.equal(invalido.titulo, "Link inválido");
      assert.equal(exp.estado, "encerrada");
      assert.equal(resp.estado, "respondida");
      assert.equal(new Set([invalido.titulo, exp.titulo, resp.titulo]).size, 3, "três mensagens diferentes");
      for (const proibido of ["Clínica Demo", "Helena", "Maria", "Souza", "Retorno"]) {
        assert.ok(!invalido.texto.includes(proibido), `link inválido sem "${proibido}"`);
      }
      assert.ok(!(await pagina.avaliar(`!!document.querySelector('fieldset button')`)), "já respondida não mostra os botões de nota");
    });

    const GOOGLE = { ativo: true, link: "https://g.page/r/clinica-demo/review" };
    const responderNaTela = async (nota) => {
      const { token, surveyId } = prepararPesquisa(ctx.db, { paciente: "Maria Souza", google: GOOGLE });
      await abrirPesquisa(token);
      await pagina.clicar(`[aria-label="Nota ${nota} de 10"]`);
      await pagina.clicar(".pnps-enviar");
      await pagina.esperar(`!!document.querySelector('.pnps-obrigado')`, { oque: `agradecimento da nota ${nota}` });
      const tela = await pagina.avaliar(`(() => ({
        variacao: document.querySelector('.pnps-obrigado').dataset.variacao,
        texto: document.body.innerText,
        google: [...document.querySelectorAll('a,button')].filter((b) => b.innerText.trim() === 'Avaliar no Google').map((b) => b.getAttribute('href')),
      }))()`);
      return { token, surveyId, ...tela };
    };
    const conferirAgradecimento = (t, nota) => {
      if (nota >= 9) {
        assert.equal(t.variacao, "google", `nota ${nota}: agradecimento com o Google`);
        assert.equal(t.google.length, 1, `nota ${nota}: botão Avaliar no Google`);
      } else {
        assert.equal(t.google.length, 0, `nota ${nota}: sem botão do Google`);
        if (nota <= 6) {
          assert.equal(t.variacao, "contato");
          assert.match(t.texto, /A clínica vai entrar em contato/, `nota ${nota}: diz que a clínica vai entrar em contato`);
        } else {
          assert.equal(t.variacao, "simples");
          assert.ok(!/entrar em contato/.test(t.texto), `nota ${nota}: agradecimento simples`);
        }
      }
      assert.match(t.texto, /Obrigado, Maria!/);
    };

    await test("CA27 (R9, RN17, RN18, RN19): nota 10 vê Avaliar no Google, nota 8 o agradecimento simples sem botão e nota 4 o aviso de contato sem botão", async () => {
      for (const nota of [10, 8, 4]) conferirAgradecimento(await responderNaTela(nota), nota);
    });

    await test("CA15 (R9, RN15): com o Google ligado, nota 8 agradecimento simples, nota 3 aviso de contato e nota 9 o botão Avaliar no Google", async () => {
      for (const nota of [8, 3, 9]) conferirAgradecimento(await responderNaTela(nota), nota);
    });

    await test("CA16 (R10, RN15): nota 10 e clique em Avaliar no Google abre o link do Google da clínica e registra o clique na pesquisa", async () => {
      const t = await responderNaTela(10);
      conferirAgradecimento(t, 10);
      assert.equal(t.google[0], `/api/public/nps/${encodeURIComponent(t.token)}/google`, "o botão passa pela API11");
      const alvo = await pagina.avaliar(`document.querySelector('.pnps-google').target`);
      assert.equal(alvo, "_blank", "abre em outra aba e o agradecimento fica");
      const clique = await ctx.http(t.google[0]);
      assert.equal(clique.status, 302, "API11 redireciona");
      assert.equal(clique.headers.get("location"), GOOGLE.link, "para o link configurado pela clínica");
      const r = ctx.db.prepare("SELECT google_cliques FROM nps_responses WHERE survey_id = ?").get(t.surveyId);
      assert.ok(r.google_cliques >= 1, "clique registrado para essa pesquisa");
      // Agora não: o cartão some e o botão não fica na tela
      await pagina.clicar(".pnps-link");
      await pagina.esperar(`!document.querySelector('.pnps-google-cartao')`, { oque: "cartão do Google fechado por Agora não" });
    });

    await test("RN18 (R9): depois de enviar, 9 e 10 veem Avaliar no Google se configurado, 7 e 8 o simples e 0 a 6 o aviso de contato", () => {
      for (const n of [9, 10]) {
        assert.equal(lib.variacaoAgradecimento(n, true), "google");
        assert.equal(lib.variacaoAgradecimento(n, false), "simples", "sem Google configurado, simples");
      }
      for (const n of [7, 8]) for (const g of [true, false]) assert.equal(lib.variacaoAgradecimento(n, g), "simples");
      for (let n = 0; n <= 6; n++) for (const g of [true, false]) assert.equal(lib.variacaoAgradecimento(n, g), "contato");
      assert.match(lib.AVISO_CONTATO, /clínica vai entrar em contato/);
      const f = lib.fraseNota(9, "Dra. Helena Vilar", true);
      assert.equal(f.antes + f.nota + f.depois, "Sua nota 9 e seu comentário já chegaram para a equipe da Dra. Helena Vilar.");
      const g = lib.fraseNota(7, "Dr. Rafael Nogueira", false);
      assert.equal(g.antes + g.nota + g.depois, "Sua nota 7 já chegou para a equipe do Dr. Rafael Nogueira.");
    });
  } finally {
    await nav.fechar();
    await ctx.fechar();
  }
}
