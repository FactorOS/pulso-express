/**
 * Testes da parte 6 do NPS: resumo do Raio-X (API6, RN27, CA44), card e chip no Raio-X do Dia
 * (CA43, CA44, CA45) e dados de exemplo da clínica demo (CA66).
 */
import { criarMes, criarResposta, idsDaClinica, limparNps } from "./_parte6-dados.mjs";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const raiox = await import("../../server/routes-nps-raiox.mjs");
  const comum = await import("../../server/nps-comum.mjs");

  const relogio = criarRelogio("2026-12-17T13:00:00.000Z"); // quinta-feira, 10:00 em São Paulo
  const ctx = await criarAppNps({ relogio });
  const { db, http, entrar } = ctx;
  const ids = idsDaClinica(db);
  const diasAtras = (d, h = 0) => new Date(relogio.agora().getTime() - (d * 24 + h) * 3600_000).toISOString();

  try {
    // ------------------------------------------------------------------ G6.1
    await test("RN27 (NPS, R20): o número do Raio-X conta todos os Novo, sem janela de 7 dias; Contatado e Resolvido não contam", async () => {
      limparNps(db);
      const antigo = criarResposta(db, ids, { nota: 2, respondidaEm: diasAtras(20), comentario: "Ninguém retornou", status: "novo" });
      criarResposta(db, ids, { nota: 5, respondidaEm: diasAtras(1), status: "novo" });
      criarResposta(db, ids, { nota: 6, respondidaEm: diasAtras(0, 2), status: "novo" });
      const contatado = criarResposta(db, ids, { nota: 4, respondidaEm: diasAtras(2), status: "contatado" });
      const resolvido = criarResposta(db, ids, { nota: 1, respondidaEm: diasAtras(3), status: "resolvido" });

      const r = raiox.resumoRaioX(db, ids.clinicId, relogio.agora());
      assert.equal(r.detratores.novos, 3, "3 itens Novo, qualquer que seja a data da resposta");
      assert.equal(r.detratores.abertos, 4, "abertos = Novo + Contatado (D9)");
      assert.equal(r.itens.length, r.detratores.novos, "a lista tem os mesmos itens contados");
      const idsLista = r.itens.map((i) => i.id);
      assert.ok(idsLista.includes(antigo.detId), "o item respondido há 20 dias continua na contagem");
      assert.ok(!idsLista.includes(contatado.detId), "Contatado não conta");
      assert.ok(!idsLista.includes(resolvido.detId), "Resolvido não conta");
      // Igual à aba Detratores: os Novo da fila, na ordem da aba (ADR10).
      const fila = db.prepare("SELECT id, status, entrou_em, contatado_em, resolvido_em FROM nps_detractors WHERE clinic_id = ?").all(ids.clinicId);
      const novosDaAba = comum.ordenarFilaDetratores(fila, relogio.agora()).filter((i) => i.status === "novo").map((i) => i.id);
      assert.deepEqual(idsLista, novosDaAba, "mesmos itens e ordem dos Novo da aba Detratores");
    });

    await test("CA44 (NPS, R21; API6): com 13 Novo e 1 Contatado, GET /api/admin/nps/resumo-raio-x devolve detratores.novos 13 e os 13 itens, sem o Contatado", async () => {
      limparNps(db);
      const novos = [];
      // 4 atrasados (mais de 1 dia útil na fila) e 9 recentes, com comentários longos e curtos.
      const horas = [200, 150, 120, 80, 20, 18, 12, 10, 8, 6, 4, 2, 1];
      horas.forEach((h, k) => {
        novos.push(
          criarResposta(db, ids, {
            nota: k % 7,
            respondidaEm: diasAtras(0, h),
            comentario: k === 0 ? "Esperei muito tempo na recepção e ninguém me avisou do atraso. ".repeat(4) : k % 3 ? `Comentário ${k}` : null,
            status: "novo",
            i: k,
          }),
        );
      });
      const contatado = criarResposta(db, ids, { nota: 3, respondidaEm: diasAtras(1), status: "contatado" });

      const { H } = await entrar();
      const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
      assert.equal(r.status, 200, r.text);
      assert.equal(r.json.detratores.novos, 13, "o chip mostra Detratores (13)");
      assert.equal(r.json.itens.length, 13, "itens.length = detratores.novos, sem limite de 12");
      assert.equal(r.json.detratores.abertos, 14);
      const idsLista = r.json.itens.map((i) => i.id);
      assert.ok(!idsLista.includes(contatado.detId), "o item Contatado não aparece");
      assert.deepEqual([...idsLista].sort(), novos.map((n) => n.detId).sort(), "todos os 13 Novo");
      for (const item of r.json.itens) {
        assert.equal(typeof item.nota, "number", "cada item tem a nota");
        assert.ok(item.nota >= 0 && item.nota <= 6);
        assert.ok(item.servico, "cada item tem o serviço");
        assert.equal(typeof item.trecho, "string", "cada item tem o trecho do comentário");
        assert.ok(item.trecho.length <= 120, "trecho até 120 caracteres");
        assert.match(item.telefone, /^\d{10,13}$/, "telefone em dígitos para o wa.me do botão WhatsApp");
        assert.ok(item.pacientePrimeiroNome && !item.pacientePrimeiroNome.includes(" "));
        assert.ok(!Number.isNaN(Date.parse(item.respondidaEm)) && !Number.isNaN(Date.parse(item.consultaEm)) && !Number.isNaN(Date.parse(item.entrouEm)));
      }
      // Ordem dos Novo da aba (ADR10): atrasados por entrou_em crescente, depois os demais por entrou_em decrescente.
      const atrasados = r.json.itens.filter((i) => i.atrasado);
      const recentes = r.json.itens.filter((i) => !i.atrasado);
      assert.ok(atrasados.length >= 3, "há atrasados no cenário");
      assert.deepEqual(r.json.itens.slice(0, atrasados.length).map((i) => i.atrasado), atrasados.map(() => true), "atrasados primeiro");
      for (let k = 1; k < atrasados.length; k += 1) assert.ok(atrasados[k - 1].entrouEm <= atrasados[k].entrouEm, "atrasados: mais antigo primeiro");
      for (let k = 1; k < recentes.length; k += 1) assert.ok(recentes[k - 1].entrouEm >= recentes[k].entrouEm, "Novo: mais recente primeiro");
      // O chip é extra: o contrato de /overview não ganha detratores (R41).
      const ov = await http("/api/admin/overview", { headers: H });
      assert.equal(ov.status, 200);
      assert.ok(ov.json.immediateActions.length <= 12);
      assert.ok(ov.json.immediateActions.every((a) => ["pending_deposit", "unconfirmed_24h", "waiting_room", "stalled_proposal", "overdue_return"].includes(a.kind)));
    });

    await test("API6 (NPS, RN46): só a gestão lê o resumo do Raio-X; recepção e profissional recebem 403", async () => {
      for (const como of ["recepcao", "medico"]) {
        const { H, status } = await entrar(como);
        assert.equal(status, 200, `login ${como}`);
        const r = await http("/api/admin/nps/resumo-raio-x", { headers: H });
        assert.equal(r.status, 403, `${como}: ${r.text}`);
      }
    });

    await test("API6 (NPS, D10): NPS do mês por respondida_em no fuso, variação contra o mês anterior e classificação por zona", async () => {
      limparNps(db);
      criarMes(db, ids, "2026-12-10T15:00:00.000Z", { p: 7, n: 2, d: 1 });
      criarMes(db, ids, "2026-11-10T15:00:00.000Z", { p: 5, n: 3, d: 2 });
      // 30/11 22:30 em São Paulo (01/12 01:30 UTC) é de novembro no fuso.
      criarResposta(db, ids, { nota: 10, respondidaEm: "2026-12-01T01:30:00.000Z", status: "novo" });
      const r = raiox.resumoRaioX(db, ids.clinicId, relogio.agora());
      assert.deepEqual(r.mes.distribuicao, { promotores: 7, neutros: 2, detratores: 1 });
      assert.equal(r.mes.respostas, 10);
      assert.equal(r.mes.nps, 60);
      assert.equal(r.mes.variacao, 60 - Math.round(((6 - 2) * 100) / 11));
      assert.equal(r.mes.classificacao, "qualidade");
      assert.deepEqual([-100, 0, 1, 49, 50, 74, 75, 100].map(raiox.classificarNps), [
        "critica",
        "critica",
        "aperfeicoamento",
        "aperfeicoamento",
        "qualidade",
        "qualidade",
        "excelencia",
        "excelencia",
      ]);
      limparNps(db);
      const vazio = raiox.resumoRaioX(db, ids.clinicId, relogio.agora());
      assert.equal(vazio.mes.nps, null, "sem respostas no mês, NPS —");
      assert.equal(vazio.mes.classificacao, null, "sem respostas, sem classificação");
      assert.equal(vazio.mes.variacao, null);
      assert.deepEqual(vazio.detratores, { novos: 0, abertos: 0 });
      assert.deepEqual(vazio.itens, []);
    });
  } finally {
    await ctx.fechar();
  }
}
