/**
 * Testes da parte 4 do NPS: painel Satisfação (API4) e Comentários NPS (API5).
 * Cada cenário monta a própria clínica (sem depender dos dados de demonstração), entra pela rota
 * real /api/auth/login e chama as rotas da aplicação. As pesquisas e respostas são gravadas direto
 * no banco porque quem as cria (envio e página pública) são as partes 1 e 2.
 */
import { CENARIO_RELOGIO, criarCenarios } from "./_parte-4-cenarios.mjs";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const painel = await import("../../server/routes-nps-painel.mjs");
  const relogio = criarRelogio(CENARIO_RELOGIO);
  const ctx = await criarAppNps({ relogio });
  const { http } = ctx;
  const { novaClinica, haDias, comCa30 } = await criarCenarios(ctx, assert);
  const get = (url, H) => http(url, { headers: H });

  try {
    // ------------------------------- G4.1 -------------------------------
    await test("RN22 (NPS): (promotores − detratores) ÷ respondidas × 100, inteiro; sem respostas null (—), nunca 0", () => {
      assert.equal(painel.calcularNps({ promotores: 7, neutros: 2, detratores: 1 }), 60);
      assert.equal(painel.calcularNps({ promotores: 5, neutros: 0, detratores: 1 }), 67);
      assert.equal(painel.calcularNps({ promotores: 0, neutros: 0, detratores: 3 }), -100);
      assert.equal(painel.calcularNps({ promotores: 1, neutros: 0, detratores: 1 }), 0);
      assert.ok(Object.is(painel.calcularNps({ promotores: 1, neutros: 197, detratores: 2 }), -1));
      assert.ok(Object.is(painel.calcularNps({ promotores: 1, neutros: 299, detratores: 2 }), 0), "sem -0");
      assert.equal(painel.calcularNps({ promotores: 0, neutros: 0, detratores: 0 }), null);
      assert.equal(painel.variacaoNps(60, 30), 30);
      assert.equal(painel.variacaoNps(60, null), null);
    });

    await test("RN23 (NPS): aviso poucas respostas de 1 a 9 respostas; sem aviso com 0 ou com 10 ou mais", () => {
      assert.equal(painel.poucasRespostas(0), false);
      assert.equal(painel.poucasRespostas(1), true);
      assert.equal(painel.poucasRespostas(9), true);
      assert.equal(painel.poucasRespostas(10), false);
    });

    await test("RN24 (NPS): cada resposta conta só para o profissional e o serviço da consulta", async () => {
      const c = await novaClinica("RN24");
      const a = c.prof("Dr. A");
      const b = c.prof("Dr. B");
      const consulta = c.serv("Consulta");
      const retorno = c.serv("Retorno");
      c.resposta({ nota: 10, prof: a, serv: consulta, em: haDias(2) });
      c.resposta({ nota: 3, prof: a, serv: retorno, em: haDias(2) });
      c.resposta({ nota: 8, prof: b, serv: consulta, em: haDias(2) });
      const ini = new Date(haDias(30));
      const fim = new Date(haDias(-1));
      assert.deepEqual(painel.contarFaixas(ctx.db, c.clinicId, ini, fim, { profissional: a }), { total: 2, promotores: 1, neutros: 0, detratores: 1 });
      assert.deepEqual(painel.contarFaixas(ctx.db, c.clinicId, ini, fim, { servico: consulta }), { total: 2, promotores: 1, neutros: 1, detratores: 0 });
      assert.deepEqual(painel.contarFaixas(ctx.db, c.clinicId, ini, fim, { profissional: b, servico: retorno }), { total: 0, promotores: 0, neutros: 0, detratores: 0 });
    });

    await test("CA32 (NPS): 0 respostas dá NPS — (não 0); 1 e 9 respostas dão 100 com poucas respostas; 10 dão 100 sem o aviso", async () => {
      const esperado = [
        [0, null, false],
        [1, 100, true],
        [9, 100, true],
        [10, 100, false],
      ];
      for (const [n, valor, aviso] of esperado) {
        const c = await novaClinica(`CA32-${n}`);
        const p = c.prof("Dr. Único");
        const s = c.serv("Consulta");
        c.enviada({ em: haDias(40), prof: p, serv: s }); // a clínica já tem pesquisa: não é o estado vazio
        for (let i = 0; i < n; i++) c.resposta({ nota: 10, prof: p, serv: s, em: haDias(1 + i) });
        const H = await c.usuario("gestao");
        const r = await get("/api/admin/nps/painel?periodo=30", H);
        assert.equal(r.status, 200, r.text);
        assert.equal(r.json.nps.valor, valor, `${n} respostas: NPS`);
        assert.equal(r.json.nps.respostas, n);
        assert.equal(r.json.nps.poucasRespostas, aviso, `${n} respostas: aviso poucas respostas`);
        if (n === 0) assert.notEqual(r.json.nps.valor, 0, "sem respostas nunca 0");
      }
    });

    await test("CA33 (NPS): NPS 60 nos últimos 30 dias e 30 nos 30 anteriores dão card 60 com variação de +30 pontos", async () => {
      const c = await novaClinica("CA33");
      const { p, s } = comCa30(c);
      const anteriores = [10, 10, 9, 9, 10, 8, 7, 8, 3, 5]; // 5 promotores, 3 neutros, 2 detratores
      anteriores.forEach((nota, i) => c.resposta({ nota, prof: p, serv: s, em: haDias(31 + i * 2) }));
      const H = await c.usuario("gestao");
      const r = await get("/api/admin/nps/painel?periodo=30", H);
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.nps.valor, 60);
      assert.equal(r.json.nps.variacao, 30);
      assert.equal(r.json.nps.poucasRespostas, false);
      assert.equal(r.json.distribuicao.pctPromotores, 70);
      assert.equal(r.json.distribuicao.pctNeutros, 20);
      assert.equal(r.json.distribuicao.pctDetratores, 10);
      const ant = Date.parse(r.json.periodo.anteriorFim) - Date.parse(r.json.periodo.anteriorInicio);
      assert.equal(ant, 30 * 86_400_000, "período anterior com os mesmos 30 dias");
      assert.equal(r.json.periodo.anteriorFim, r.json.periodo.inicio);
    });

    await test("CA34 (NPS): filtro Dr. A dá NPS 67 (83%/0%/17%), serviço Retorno dá 50 (50%/50%/0%) e 7 dias dá —", async () => {
      const c = await novaClinica("CA34");
      const { a, b, consulta, retorno } = c.ca34();
      const H = await c.usuario("gestao");
      const ra = await get(`/api/admin/nps/painel?periodo=30&profissional=${a}`, H);
      assert.equal(ra.status, 200, ra.text);
      assert.equal(ra.json.nps.valor, 67);
      assert.deepEqual(
        [ra.json.distribuicao.pctPromotores, ra.json.distribuicao.pctNeutros, ra.json.distribuicao.pctDetratores],
        [83, 0, 17],
      );
      const rr = await get(`/api/admin/nps/painel?periodo=30&servico=${retorno}`, H);
      assert.equal(rr.json.nps.valor, 50);
      assert.deepEqual(
        [rr.json.distribuicao.pctPromotores, rr.json.distribuicao.pctNeutros, rr.json.distribuicao.pctDetratores],
        [50, 50, 0],
      );
      const r7 = await get("/api/admin/nps/painel?periodo=7", H);
      assert.equal(r7.json.nps.valor, null, "7 dias: NPS —");
      assert.equal(r7.json.nps.respostas, 0);
      assert.ok(consulta && b);
      const bad = await get("/api/admin/nps/painel?periodo=15", H);
      assert.equal(bad.status, 400);
      assert.equal(bad.json.code, "INVALID_PERIOD");
      const badMes = await get("/api/admin/nps/painel?periodo=mes&mes=2026-13", H);
      assert.equal(badMes.status, 400);
    });

    // ------------------------------- G4.2 -------------------------------
    await test("RN25 (NPS): taxa = respondidas ÷ enviadas pela data de envio; não enviadas fora do numerador e do denominador", async () => {
      const c = await novaClinica("RN25");
      const p = c.prof("Dr. Taxa");
      c.resposta({ nota: 10, prof: p, em: haDias(2) });
      c.resposta({ nota: 6, prof: p, em: haDias(5) });
      c.enviada({ em: haDias(4), prof: p });
      c.enviada({ em: haDias(6), prof: p });
      c.naoEnviada({ motivo: "sem_consentimento", em: haDias(3), prof: p });
      c.resposta({ nota: 9, prof: p, em: haDias(1), enviadaEm: haDias(45) }); // enviada fora do período
      const t = painel.calcularTaxa(ctx.db, c.clinicId, new Date(haDias(30)), new Date(haDias(-1)));
      assert.equal(t.enviadas, 4);
      assert.equal(t.respondidas, 2);
      assert.equal(t.pct, 50);
      const vazio = painel.calcularTaxa(ctx.db, c.clinicId, new Date(haDias(400)), new Date(haDias(300)));
      assert.equal(vazio.pct, null, "sem enviadas a taxa é —");
    });

    await test("RN26 (NPS): não enviadas do período contadas por motivo; as de fora do período não entram", async () => {
      const c = await novaClinica("RN26");
      const p = c.prof("Dr. Motivo");
      c.naoEnviada({ motivo: "sem_consentimento", em: haDias(1), prof: p });
      c.naoEnviada({ motivo: "sem_consentimento", em: haDias(2), prof: p });
      c.naoEnviada({ motivo: "sem_telefone_valido", em: haDias(3), prof: p });
      c.naoEnviada({ motivo: "whatsapp_desconectado", em: haDias(4), prof: p });
      c.naoEnviada({ motivo: "falha_envio", em: haDias(5), prof: p });
      c.naoEnviada({ motivo: "sem_consentimento", em: haDias(40), prof: p });
      const t = painel.calcularTaxa(ctx.db, c.clinicId, new Date(haDias(30)), new Date(haDias(-1)));
      assert.deepEqual(t.naoEnviadas, { semConsentimento: 2, semTelefoneValido: 1, whatsappDesconectado: 1, falhaEnvio: 1, total: 5 });
      assert.equal(t.enviadas, 0);
    });

    await test("CA36 (NPS): taxa continua 63% (10 de 16) com a linha de não enviadas 2 sem consentimento, 1 sem telefone válido e 1 WhatsApp desconectado", async () => {
      const c = await novaClinica("CA36");
      const { p, s } = comCa30(c);
      c.naoEnviada({ motivo: "sem_consentimento", em: haDias(2), prof: p, serv: s });
      c.naoEnviada({ motivo: "sem_consentimento", em: haDias(9), prof: p, serv: s });
      c.naoEnviada({ motivo: "sem_telefone_valido", em: haDias(12), prof: p, serv: s });
      c.naoEnviada({ motivo: "whatsapp_desconectado", em: haDias(20), prof: p, serv: s });
      const H = await c.usuario("gestao");
      const r = await get("/api/admin/nps/painel?periodo=30", H);
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.taxa.enviadas, 16);
      assert.equal(r.json.taxa.respondidas, 10);
      assert.equal(r.json.taxa.pct, 63);
      assert.equal(r.json.taxa.naoEnviadas.semConsentimento, 2);
      assert.equal(r.json.taxa.naoEnviadas.semTelefoneValido, 1);
      assert.equal(r.json.taxa.naoEnviadas.whatsappDesconectado, 1);
      assert.equal(r.json.taxa.naoEnviadas.total, 4);
      assert.ok(!/aparecem no relat/i.test(r.text), "o texto aparecem no relatório não aparece");
    });

    await test("CA37 (NPS): série mês a mês de julho a dezembro de 2026, com NPS 50 nos meses com resposta e novembro — (nunca 0)", async () => {
      const c = await novaClinica("CA37");
      const p = c.prof("Dr. Série");
      const meses = { "2026-07": "2026-07-15T15:00:00.000Z", "2026-08": "2026-08-15T15:00:00.000Z", "2026-09": "2026-09-15T15:00:00.000Z", "2026-10": "2026-10-15T15:00:00.000Z", "2026-12": "2026-12-10T15:00:00.000Z" };
      for (const em of Object.values(meses)) {
        c.resposta({ nota: 10, prof: p, em });
        c.resposta({ nota: 8, prof: p, em });
      }
      c.resposta({ nota: 0, prof: p, em: "2026-06-30T15:00:00.000Z" }); // fora dos 6 meses
      const H = await c.usuario("gestao");
      const r = await get("/api/admin/nps/painel", H);
      assert.equal(r.status, 200, r.text);
      assert.deepEqual(
        r.json.serie6Meses.map((m) => m.mes),
        ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"],
      );
      for (const m of r.json.serie6Meses) {
        if (m.mes === "2026-11") {
          assert.equal(m.nps, null, "novembro sem valor");
          assert.equal(m.respostas, 0);
        } else {
          assert.equal(m.nps, 50, m.mes);
          assert.equal(m.respostas, 2, m.mes);
        }
      }
      // A virada do mês é no fuso de São Paulo: 01/12 01:00 UTC ainda é novembro lá.
      c.resposta({ nota: 10, prof: p, em: "2026-12-01T01:00:00.000Z" });
      const r2 = await get("/api/admin/nps/painel", H);
      assert.equal(r2.json.serie6Meses.find((m) => m.mes === "2026-11").nps, 100);
    });

    await test("CA38 (NPS): tabela por profissional com Dr. A 6 respostas, 1 detrator, NPS 67 e Dr. B 4 respostas, 0 detratores, NPS 50", async () => {
      const c = await novaClinica("CA38");
      const { a, b } = c.ca34();
      const H = await c.usuario("gestao");
      const r = await get("/api/admin/nps/painel?periodo=30", H);
      assert.equal(r.status, 200, r.text);
      const porId = Object.fromEntries(r.json.porProfissional.map((x) => [x.profissionalId, x]));
      assert.equal(r.json.porProfissional.length, 2);
      assert.deepEqual(porId[a], { profissionalId: a, nome: "Dr. A", respostas: 6, detratores: 1, nps: 67 });
      assert.deepEqual(porId[b], { profissionalId: b, nome: "Dr. B", respostas: 4, detratores: 0, nps: 50 });
    });

    // ------------------------------- G4.3 -------------------------------
    const { NPS_TEXTO_PADRAO } = await import("../../server/db.mjs");
    const quemVe = (c, valor) =>
      ctx.db
        .prepare(
          `INSERT INTO nps_settings (clinic_id, ativo, quem_ve_comentarios, texto_mensagem, updated_at) VALUES (?, 1, ?, ?, ?)
           ON CONFLICT(clinic_id) DO UPDATE SET quem_ve_comentarios = excluded.quem_ve_comentarios`,
        )
        .run(c.clinicId, valor, NPS_TEXTO_PADRAO, relogio.iso());

    await test("RN35 (NPS): nome abreviado é o primeiro nome e a inicial do sobrenome, com ponto", () => {
      assert.equal(painel.nomeAbreviado("Maria Aparecida Souza"), "Maria S.");
      assert.equal(painel.nomeAbreviado("  João   da silva "), "João S.");
      assert.equal(painel.nomeAbreviado("Ana"), "Ana");
      assert.equal(painel.nomeAbreviado(""), "");
      assert.equal(painel.nomeAbreviado(null), "");
    });

    await test("RN34 (NPS): profissional vê só as respostas das próprias consultas, com nota, texto e nome abreviado, sem telefone", async () => {
      const c = await novaClinica("RN34");
      const { a, b } = c.ca34({ comentarios: { 0: "Ótimo atendimento", 6: "Gostei" } });
      const HA = await c.usuario("profissional", a);
      const r = await get("/api/admin/nps/comentarios", HA);
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.itens.length, 6, "só as 6 do Dr. A");
      assert.equal(r.json.totais.todos, 6);
      assert.ok(r.json.itens.every((i) => i.profissional === "Dr. A"));
      assert.ok(!/telefone|phone|11987654321/i.test(r.text), "nunca devolve telefone");
      const com = r.json.itens.find((i) => i.comentario === "Ótimo atendimento");
      assert.ok(com && typeof com.nota === "number" && com.pacienteAbreviado === "Paciente T.");
      // Filtros da gestão não se aplicam ao profissional: pedir o Dr. B não mostra o Dr. B.
      const rb = await get(`/api/admin/nps/comentarios?profissional=${b}`, HA);
      assert.ok(rb.json.itens.every((i) => i.profissional === "Dr. A"));
      // Profissional sem vínculo de profissional não vê nada; em toda_equipe todos veem tudo.
      const Hsem = await c.usuario("profissional", null);
      assert.equal((await get("/api/admin/nps/comentarios", Hsem)).json.itens.length, 0);
      const Hrec = await c.usuario("recepcao");
      const rRec = await get("/api/admin/nps/comentarios", Hrec);
      assert.equal(rRec.status, 403, "recepção na opção padrão");
      assert.equal(rRec.json.code, "NPS_COMMENTS_FORBIDDEN");
      const Henf = await c.usuario("enfermagem");
      assert.equal((await get("/api/admin/nps/comentarios", Henf)).status, 403, "enfermagem");
      quemVe(c, "toda_equipe");
      assert.equal((await get("/api/admin/nps/comentarios", HA)).json.itens.length, 10, "toda_equipe: profissional vê todas");
      const rRec2 = await get("/api/admin/nps/comentarios", Hrec);
      assert.equal(rRec2.status, 200, "toda_equipe: recepção vê");
      assert.equal(rRec2.json.itens.length, 10);
      assert.equal((await get("/api/admin/nps/comentarios", Henf)).status, 403, "enfermagem continua sem acesso");
    });

    await test("CA35 (NPS): gestão da clínica B, recepção, enfermagem e profissional da clínica A recebem 403 sem dados; a gestão da clínica A recebe os dados", async () => {
      const A = await novaClinica("CA35-A");
      const { a } = A.ca34({ comentarios: { 5: "Esperei muito" } });
      const B = await novaClinica("CA35-B");
      const HB = await B.usuario("gestao");
      const HBnaA = { ...HB, "X-Clinic-Id": A.clinicId };
      const usuarios = {
        "gestão da clínica B": HBnaA,
        recepcao: await A.usuario("recepcao"),
        enfermagem: await A.usuario("enfermagem"),
        profissional: await A.usuario("profissional", a),
      };
      for (const [quem, H] of Object.entries(usuarios)) {
        const r = await get("/api/admin/nps/painel?periodo=30", H);
        assert.equal(r.status, 403, `${quem}: painel`);
        assert.ok(!r.json?.nps && !r.json?.comentarios && !/Esperei muito/.test(r.text), `${quem}: nenhum dado do painel`);
      }
      const rBc = await get("/api/admin/nps/comentarios", HBnaA);
      assert.equal(rBc.status, 403, "gestão da clínica B: comentários da clínica A");
      assert.ok(!/Esperei muito/.test(rBc.text));
      const rBpropria = await get("/api/admin/nps/painel?periodo=30", HB);
      assert.equal(rBpropria.status, 200);
      assert.equal(rBpropria.json.nps.respostas, 0, "a clínica B não vê respostas da A no próprio painel");
      const HA = await A.usuario("gestao");
      const ok = await get("/api/admin/nps/painel?periodo=30", HA);
      assert.equal(ok.status, 200, ok.text);
      assert.equal(ok.json.nps.respostas, 10);
      assert.equal(ok.json.nps.valor, 60);
    });

    await test("CA39 (NPS): filtros Todos (10), Detratores (só a nota 3) e Com comentário (4); a nota 3 mostra 3, Esperei muito, Maria S., Consulta e 10/12/2026", async () => {
      const c = await novaClinica("CA39");
      comCa30(c, {
        nota3: { em: "2026-12-10T15:00:00.000Z", paciente: "Maria Aparecida Souza" },
        comentarios: { 0: "Equipe atenciosa", 5: "Esperei muito", 6: "Voltarei", 9: "Poderia ser mais rápido" },
      });
      const H = await c.usuario("gestao");
      const painelR = await get("/api/admin/nps/painel?periodo=30", H);
      assert.equal(painelR.status, 200, painelR.text);
      assert.deepEqual(painelR.json.comentarios.totais, { todos: 10, detratores: 1, comComentario: 4 });
      assert.equal(painelR.json.comentarios.itens.length, 10);
      assert.equal(painelR.json.comentarios.proximo, null);
      const todos = await get("/api/admin/nps/comentarios?filtro=todos&periodo=30", H);
      assert.equal(todos.json.itens.length, 10);
      const det = await get("/api/admin/nps/comentarios?filtro=detratores&periodo=30", H);
      assert.equal(det.json.itens.length, 1);
      assert.deepEqual(det.json.totais, { todos: 10, detratores: 1, comComentario: 4 }, "totais do mesmo recorte em todo filtro");
      const com = await get("/api/admin/nps/comentarios?filtro=com_comentario&periodo=30", H);
      assert.equal(com.json.itens.length, 4);
      assert.ok(com.json.itens.every((i) => i.comentario));
      const n3 = det.json.itens[0];
      assert.equal(n3.nota, 3);
      assert.equal(n3.faixa, "detrator");
      assert.equal(n3.comentario, "Esperei muito");
      assert.equal(n3.pacienteAbreviado, "Maria S.");
      assert.equal(n3.servico, "Consulta");
      const { dataNoFuso } = await import("../../server/nps-comum.mjs");
      assert.equal(dataNoFuso(n3.respondidaEm), "2026-12-10");
      assert.ok(!/Aparecida|Souza|telefone|phone/i.test(det.text), "nome abreviado e sem telefone");
      // Ordem do mais recente para o mais antigo.
      const datas = todos.json.itens.map((i) => i.respondidaEm);
      assert.deepEqual([...datas].sort().reverse(), datas);
      const bad = await get("/api/admin/nps/comentarios?filtro=outros", H);
      assert.equal(bad.status, 400);
    });

    await test("CA39 (NPS): Carregar mais com cursor (respondida_em, id) não repete nem pula itens com a mesma data, e os totais valem em toda página", async () => {
      const c = await novaClinica("CA39-cursor");
      const p = c.prof("Dr. Cursor");
      const mesmoInstante = haDias(2);
      for (let i = 0; i < 25; i++) c.resposta({ nota: i % 11, prof: p, em: mesmoInstante, comentario: `c${i}` });
      c.resposta({ nota: 10, prof: p, em: haDias(1) });
      const H = await c.usuario("gestao");
      const vistos = [];
      let cursor = null;
      let paginas = 0;
      do {
        const r = await get(`/api/admin/nps/comentarios?periodo=30&limite=10${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`, H);
        assert.equal(r.status, 200, r.text);
        // Página 1: 26; depois entra 1 resposta nova (mais recente que o cursor) e o total do recorte vira 27.
        assert.equal(r.json.totais.todos, paginas === 0 ? 26 : 27);
        vistos.push(...r.json.itens.map((i) => i.id));
        cursor = r.json.proximo;
        paginas++;
        // Uma resposta nova entre as páginas não desloca as seguintes.
        if (paginas === 1) c.resposta({ nota: 9, prof: p, em: relogio.iso() });
      } while (cursor && paginas < 10);
      assert.equal(paginas, 3);
      assert.equal(vistos.length, 26);
      assert.equal(new Set(vistos).size, 26, "sem repetição");
      const inv = await get("/api/admin/nps/comentarios?cursor=nao-e-cursor", H);
      assert.equal(inv.status, 400);
      assert.equal(inv.json.code, "INVALID_CURSOR");
      const lim = await get("/api/admin/nps/comentarios?limite=500", H);
      assert.equal(lim.json.itens.length, 20, "limite até 20");
    });

    // ------------------------------- G4.4 -------------------------------
    await test("CA31 (NPS, RNF1): com 10.000 respostas, API4 devolve cards, série, tabela por profissional e comentários numa ida, bem abaixo de 2 s", async () => {
      const c = await novaClinica("CA31");
      const profs = Array.from({ length: 8 }, (_, i) => c.prof(`Dr. Carga ${i}`));
      const servs = Array.from({ length: 5 }, (_, i) => c.serv(`Serviço ${i}`));
      const pacs = Array.from({ length: 500 }, (_, i) => c.paciente(`Paciente ${i} Carga`));
      const db = ctx.db;
      const t0 = Date.now();
      db.exec("BEGIN");
      try {
        for (let i = 0; i < 10_000; i++) {
          c.resposta({
            nota: i % 11,
            prof: profs[i % 8],
            serv: servs[i % 5],
            paciente: pacs[i % 500],
            em: haDias(i % 180, (i % 600) / 60),
            comentario: i % 3 ? null : `Comentário ${i}`,
          });
        }
        db.exec("COMMIT");
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
      const massaMs = Date.now() - t0;
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE clinic_id = ?").get(c.clinicId).n, 10_000);
      const H = await c.usuario("gestao");
      const tempos = [];
      let ultimo = null;
      for (let k = 0; k < 3; k++) {
        const a = performance.now();
        ultimo = await get("/api/admin/nps/painel?periodo=30", H);
        tempos.push(performance.now() - a);
        assert.equal(ultimo.status, 200, ultimo.text);
      }
      const p = ultimo.json;
      assert.ok(p.nps.respostas > 1000, "período padrão com milhares de respostas");
      assert.equal(p.serie6Meses.length, 6);
      assert.equal(p.porProfissional.length, 8);
      assert.equal(p.comentarios.itens.length, 20);
      assert.ok(p.comentarios.proximo);
      const mediana = [...tempos].sort((x, y) => x - y)[1];
      const pagina2 = performance.now();
      const r2 = await get(`/api/admin/nps/comentarios?periodo=30&cursor=${encodeURIComponent(p.comentarios.proximo)}`, H);
      const tPagina2 = performance.now() - pagina2;
      assert.equal(r2.status, 200);
      console.log(`    CA31: massa ${massaMs} ms; API4 ${tempos.map((x) => x.toFixed(0)).join("/")} ms (mediana ${mediana.toFixed(0)}); API5 página 2 ${tPagina2.toFixed(0)} ms`);
      // Orçamento do back-end dentro dos 2 s da RNF1: 500 ms por chamada, o resto fica para a tela.
      assert.ok(mediana < 500, `API4 em ${mediana.toFixed(0)} ms`);
      assert.ok(tPagina2 < 500, `API5 em ${tPagina2.toFixed(0)} ms`);
      // As consultas usam os índices do esquema (sem varredura da tabela).
      const plano = db
        .prepare("EXPLAIN QUERY PLAN SELECT COUNT(*) FROM nps_responses r WHERE r.clinic_id = ? AND r.respondida_em >= ? AND r.respondida_em < ?")
        .all(c.clinicId, haDias(30), haDias(0))
        .map((x) => x.detail)
        .join(" ");
      assert.match(plano, /idx_nps_responses_clinic_respondida/);
    });
  } finally {
    await ctx.fechar();
  }
}
