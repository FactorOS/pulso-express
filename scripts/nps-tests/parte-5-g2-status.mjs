/**
 * Parte 5, G5.2: status, anotação, histórico e auditoria (API8).
 * CA50, CA51, CA52, CA53, RN37, RN38 e as transições do D8 (ADR10).
 */
import { consultasLivres, criarDetrator, limparFila, nomear } from "./_parte5.mjs";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const comum = await import("../../server/nps-comum.mjs");
  const relogio = criarRelogio("2026-12-16T15:00:00.000Z");
  const ctx = await criarAppNps({ relogio });
  const { db, http, entrar } = ctx;
  const patch = (s, id, body, extra = {}) =>
    http(`/api/admin/nps/detratores/${encodeURIComponent(id)}`, { method: "PATCH", headers: { ...s.H, ...extra }, body: JSON.stringify(body) });
  const fila = async (s) => (await http("/api/admin/nps/detratores", { headers: s.H })).json;
  const doItem = async (s, id) => (await fila(s)).itens.find((i) => i.id === id);
  const local = (iso) => `${comum.dataNoFuso(iso).slice(8, 10)}/${comum.dataNoFuso(iso).slice(5, 7)} ${comum.horaNoFuso(iso)}`;

  try {
    const carlos = await entrar();
    const ana = await entrar("recepcao");
    await nomear(ctx, carlos, "Carlos");
    await nomear(ctx, ana, "Ana");
    limparFila(db);

    await test("CA50 (aceite, RN33, RN37): a gestão marca Contatado e depois Resolvido; o status fica após recarregar", async () => {
      const it = criarDetrator(db, { consulta: consultasLivres(db)[0], respondidaEm: "2026-12-16T13:00:00.000Z", nota: 4 });
      const r1 = await patch(carlos, it.itemId, { status: "contatado" });
      assert.equal(r1.status, 200, r1.text);
      assert.equal(r1.json.item.status, "contatado");
      assert.equal((await doItem(carlos, it.itemId)).status, "contatado", "após recarregar");
      const r2 = await patch(carlos, it.itemId, { status: "resolvido" });
      assert.equal(r2.status, 200, r2.text);
      assert.equal(r2.json.item.status, "resolvido");
      assert.equal((await doItem(carlos, it.itemId)).status, "resolvido", "após recarregar");
      assert.equal((await doItem(carlos, it.itemId)).nota, 4);
    });

    await test("CA51 (aceite, RN38): a anotação fica no item após recarregar e não aparece na página da paciente", async () => {
      const it = criarDetrator(db, { consulta: consultasLivres(db)[0], respondidaEm: "2026-12-16T13:00:00.000Z", pacienteNome: "Maria Souza" });
      const texto = "Liguei, remarcamos para sexta";
      const r = await patch(carlos, it.itemId, { anotacao: texto });
      assert.equal(r.status, 200, r.text);
      const item = await doItem(carlos, it.itemId);
      assert.equal(item.anotacao, texto, "após recarregar");
      assert.equal(item.pacienteNome, "Maria Souza");
      assert.ok(item.historico.some((h) => h.tipo === "anotacao" && h.usuario === "Carlos"), "anotação no histórico");
      // A paciente abre de novo o link da pesquisa (página e API pública, sem sessão).
      for (const url of [`/n/${it.token}`, `/api/public/nps/${it.token}`]) {
        const p = await http(url);
        assert.ok(!p.text.includes(texto) && !p.text.includes("remarcamos"), `${url} não mostra a anotação`);
      }
      const longa = await patch(carlos, it.itemId, { anotacao: "x".repeat(1001) });
      assert.equal(longa.status, 400, "anotação acima de 1000 caracteres");
    });

    limparFila(db);
    let cena;
    await test("CA52 (aceite, RN37): o histórico mostra enviada, respondida, entrou na fila, contatado por Ana e resolvido por Carlos", async () => {
      cena = criarDetrator(db, {
        consulta: consultasLivres(db)[0],
        enviadaEm: "2026-12-16T15:00:00.000Z", // 12:00 em São Paulo
        respondidaEm: "2026-12-16T17:05:00.000Z", // 14:05
        nota: 4,
      });
      relogio.definir("2026-12-16T18:10:00.000Z"); // 15:10
      const a = await patch(ana, cena.itemId, { status: "contatado" });
      assert.equal(a.status, 200, a.text);
      relogio.definir("2026-12-16T19:00:00.000Z"); // 16:00
      const c = await patch(carlos, cena.itemId, { status: "resolvido" });
      assert.equal(c.status, 200, c.text);
      const h = (await doItem(carlos, cena.itemId)).historico.map((e) => `${e.tipo} ${local(e.em)} ${e.usuario ?? "-"}`);
      assert.deepEqual(h, [
        "enviada 16/12 12:00 -",
        "respondida 16/12 14:05 -",
        "entrou_na_fila 16/12 14:05 -",
        "contatado 16/12 15:10 Ana",
        "resolvido 16/12 16:00 Carlos",
      ]);
    });

    await test("CA53 (RN37): a auditoria tem Novo→Contatado por Ana às 15:10 e Contatado→Resolvido por Carlos às 16:00", async () => {
      const regs = db
        .prepare("SELECT user_id, meta_json FROM audit_log WHERE action = 'nps.detractor.status' AND clinic_id = 'cli_helena' ORDER BY seq")
        .all()
        .map((r) => ({ user: r.user_id, ...JSON.parse(r.meta_json) }))
        .filter((m) => m.itemId === cena.itemId);
      assert.equal(regs.length, 2, "dois registros de mudança do item");
      assert.deepEqual([regs[0].de, regs[0].para, regs[0].usuario, local(regs[0].em), regs[0].user], ["novo", "contatado", "Ana", "16/12 15:10", ana.json.user.id]);
      assert.deepEqual([regs[1].de, regs[1].para, regs[1].usuario, local(regs[1].em), regs[1].user], ["contatado", "resolvido", "Carlos", "16/12 16:00", carlos.json.user.id]);
    });

    await test("RN37 e D8: reabrir só a gestão; mesmo status ou volta a Novo é 409; nada fica sem registro", async () => {
      const contarAud = () => Number(db.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'nps.detractor.status'").get().n);
      const contarEv = () => Number(db.prepare("SELECT COUNT(*) AS n FROM nps_detractor_events WHERE detractor_id = ?").get(cena.itemId).n);
      const a0 = contarAud();
      const e0 = contarEv();
      const r = await patch(ana, cena.itemId, { status: "contatado" });
      assert.equal(r.status, 403);
      assert.equal(r.json.code, "REOPEN_FORBIDDEN");
      const mesmo = await patch(carlos, cena.itemId, { status: "resolvido" });
      assert.equal(mesmo.status, 409);
      assert.equal(mesmo.json.code, "INVALID_TRANSITION");
      const volta = await patch(carlos, cena.itemId, { status: "novo" });
      assert.equal(volta.status, 409);
      assert.equal(contarAud(), a0, "recusas não gravam auditoria");
      assert.equal(contarEv(), e0, "recusas não gravam histórico");
      const reabre = await patch(carlos, cena.itemId, { status: "contatado" });
      assert.equal(reabre.status, 200, reabre.text);
      assert.equal(reabre.json.item.status, "contatado");
      assert.equal(contarAud(), a0 + 1);
      assert.equal(reabre.json.item.historico.at(-1).tipo, "reaberto");
      const direto = criarDetrator(db, { consulta: consultasLivres(db)[0], respondidaEm: "2026-12-16T13:00:00.000Z" });
      const nr = await patch(ana, direto.itemId, { status: "resolvido" });
      assert.equal(nr.status, 200, "Novo direto a Resolvido");
      assert.deepEqual(nr.json.contagem, { novos: 0, abertos: 1 });
    });

    await test("API8: corpo vazio e status desconhecido 400; item inexistente 404; modo visitante não grava", async () => {
      assert.equal((await patch(carlos, cena.itemId, {})).status, 400);
      assert.equal((await patch(carlos, cena.itemId, { status: "arquivado" })).status, 400);
      assert.equal((await patch(carlos, "npd_de_outra_clinica", { status: "resolvido" })).status, 404);
      const v = await patch(carlos, cena.itemId, { status: "resolvido" }, { "X-Pulso-Ver-Como": "recepcao" });
      assert.equal(v.status, 403);
      assert.equal(v.json.code, "VISITOR_READ_ONLY");
      assert.equal((await doItem(carlos, cena.itemId)).status, "contatado");
    });
  } finally {
    await ctx.fechar();
  }
}
