/**
 * Parte 5, G5.1: fila de detratores (API7), ordem, selo Atrasado e acesso.
 * CA54, CA56 (rotas), RN28, RN32, RN33.
 */
import { consultasLivres, contarWa, criarDetrator, limparFila } from "./_parte5.mjs";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const comum = await import("../../server/nps-comum.mjs");

  // Hoje: quinta-feira 17/12/2026, 10:00 em São Paulo (13:00 UTC).
  const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
  const ctx = await criarAppNps({ relogio });
  const { db, http, entrar } = ctx;
  try {
    const gestao = await entrar();
    const recepcao = await entrar("recepcao");
    const medico = await entrar("medico");
    const enfermagem = await entrar("enfermagem");

    await test("RN28 (unidade): Novo há mais de 1 dia útil fica Atrasado; fim de semana não conta; Contatado nunca", async () => {
      const agora = "2026-12-17T13:00:00.000Z"; // quinta 10:00
      assert.equal(comum.estaAtrasado({ status: "novo", entrou_em: "2026-12-14T13:00:00.000Z" }, agora), true, "segunda 10:00");
      assert.equal(comum.estaAtrasado({ status: "novo", entrou_em: "2026-12-17T12:00:00.000Z" }, agora), false, "hoje 09:00");
      assert.equal(comum.estaAtrasado({ status: "contatado", entrou_em: "2026-12-14T13:00:00.000Z" }, agora), false, "Contatado");
      assert.equal(comum.estaAtrasado({ status: "novo", entrou_em: "2026-12-11T13:00:00.000Z" }, "2026-12-14T12:59:00.000Z"), false, "sexta 10:00 → segunda 09:59");
      assert.equal(comum.estaAtrasado({ status: "novo", entrou_em: "2026-12-11T13:00:00.000Z" }, "2026-12-14T13:01:00.000Z"), true, "sexta 10:00 → segunda 10:01");
    });

    limparFila(db);
    const livres = consultasLivres(db);
    assert.ok(livres.length >= 3, "a clínica demo tem consultas para o teste");
    const X = criarDetrator(db, { consulta: livres[0], respondidaEm: "2026-12-14T13:00:00.000Z", nota: 3 });
    const Y = criarDetrator(db, { consulta: livres[1], respondidaEm: "2026-12-17T12:00:00.000Z", nota: 5 });
    const Z = criarDetrator(db, {
      consulta: livres[2],
      respondidaEm: "2026-12-14T13:30:00.000Z",
      status: "contatado",
      contatadoEm: "2026-12-15T13:00:00.000Z",
    });

    await test("CA54 (aceite, RN28): gestão e recepção veem X no topo com Atrasado; Y e Z sem o selo; nenhuma notificação", async () => {
      const waAntes = contarWa(db);
      for (const [quem, s] of [["gestão", gestao], ["recepção", recepcao]]) {
        const r = await http("/api/admin/nps/detratores", { headers: s.H });
        assert.equal(r.status, 200, `${quem}: ${r.text}`);
        const ids = r.json.itens.map((i) => i.id);
        assert.deepEqual(ids, [X.itemId, Y.itemId, Z.itemId], `${quem}: X no topo, depois Y (Novo) e Z (Contatado)`);
        const porId = Object.fromEntries(r.json.itens.map((i) => [i.id, i]));
        assert.equal(porId[X.itemId].atrasado, true, `${quem}: X com selo Atrasado`);
        assert.equal(porId[Y.itemId].atrasado, false, `${quem}: Y sem selo`);
        assert.equal(porId[Z.itemId].atrasado, false, `${quem}: Z sem selo`);
      }
      assert.equal(contarWa(db), waAntes, "nenhuma mensagem de WhatsApp foi enviada");
      const notif = db.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE action LIKE '%notif%'").get().n;
      assert.equal(Number(notif), 0, "nenhuma notificação registrada");
    });

    await test("API7 (RN27; D9): contagem X de Y = Novo de Novo + Contatado; semContato = Novo; filtro por status", async () => {
      const r = await http("/api/admin/nps/detratores", { headers: gestao.H });
      assert.deepEqual(r.json.contagem, { novos: 2, abertos: 3 });
      assert.equal(r.json.semContato, 2);
      assert.equal(typeof r.json.clinicaNome, "string");
      assert.ok(r.json.clinicaNome.length > 0, "nome da clínica para o modelo de mensagem");
      const so = await http("/api/admin/nps/detratores?status=contatado", { headers: gestao.H });
      assert.deepEqual(so.json.itens.map((i) => i.id), [Z.itemId]);
      const ruim = await http("/api/admin/nps/detratores?status=qualquer", { headers: gestao.H });
      assert.equal(ruim.status, 400);
      const item = r.json.itens[0];
      for (const k of ["id", "status", "atrasado", "nota", "comentario", "opcoes", "servico", "profissional", "pacienteNome", "pacientePrimeiroNome", "telefone", "consultaEm", "respondidaEm", "entrouEm", "anotacao", "podeReabrir", "historico"]) {
        assert.ok(k in item, `campo ${k}`);
      }
      assert.equal(item.consultaEm, X.appointment.starts_at, "consultaEm é appointments.starts_at");
      assert.equal(item.pacientePrimeiroNome, item.pacienteNome.split(" ")[0]);
    });

    await test("RN32 e CA56 (rotas): a recepção recebe a fila sem dinheiro nem prontuário; Recuperação e prontuário dão 403", async () => {
      const r = await http("/api/admin/nps/detratores", { headers: recepcao.H });
      assert.equal(r.status, 200);
      const texto = JSON.stringify(r.json);
      assert.ok(!/cents|valor|price|potential|R\$/i.test(texto), "nenhum valor em dinheiro");
      for (const k of ["notes", "allergies", "medications", "bloodType", "chiefComplaint", "triage", "prontuario", "cpf", "birthDate"]) {
        assert.ok(!texto.includes(`"${k}"`), `sem dado de prontuário (${k})`);
      }
      const rec = await http("/api/admin/recovery", { headers: recepcao.H });
      assert.equal(rec.status, 403, "GET /api/admin/recovery");
      const pac = X.appointment.patient_id;
      const exp = await http(`/api/admin/patients/${encodeURIComponent(pac)}/export`, { headers: recepcao.H });
      assert.equal(exp.status, 403, "prontuário (export) do paciente do item");
      const prob = await http(`/api/admin/patients/${encodeURIComponent(pac)}/problemas`, { headers: recepcao.H });
      assert.equal(prob.status, 403, "problemas do paciente do item");
    });

    await test("RN33: a gestão vê tudo, Recuperação inteira e pode reabrir o Resolvido; a recepção não reabre", async () => {
      const W = criarDetrator(db, { consulta: consultasLivres(db)[0], respondidaEm: "2026-12-10T13:00:00.000Z", status: "resolvido", resolvidoEm: "2026-12-11T13:00:00.000Z" });
      const g = await http("/api/admin/nps/detratores", { headers: gestao.H });
      const rc = await http("/api/admin/nps/detratores", { headers: recepcao.H });
      assert.equal(g.json.itens.find((i) => i.id === W.itemId).podeReabrir, true);
      assert.equal(rc.json.itens.find((i) => i.id === W.itemId).podeReabrir, false);
      assert.equal(g.json.itens.at(-1).id, W.itemId, "Resolvido por último");
      const rec = await http("/api/admin/recovery", { headers: gestao.H });
      assert.equal(rec.status, 200, "a gestão continua com a Recuperação");
    });

    await test("RN31 (acesso): profissional e enfermagem não alcançam a fila (403)", async () => {
      for (const s of [medico, enfermagem]) {
        const r = await http("/api/admin/nps/detratores", { headers: s.H });
        assert.equal(r.status, 403);
        assert.equal(r.json.code, "ROLE_FORBIDDEN");
      }
    });
  } finally {
    await ctx.fechar();
  }
}
