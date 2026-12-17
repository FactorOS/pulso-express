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
  } finally {
    await ctx.fechar();
  }
}
