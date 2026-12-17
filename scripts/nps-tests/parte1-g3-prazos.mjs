/**
 * Parte 1, grupo G1.3: faixa noturna e intervalo entre pesquisas, com relógio injetado.
 * Unidade: RN5, RN8. Aceite (pelas rotas e pela varredura): CA9, CA10.
 */
import { horaSp, prepararParte1 } from "./_parte1.mjs";

export default async function ({ test, assert, ajuda }) {
  const envio = await import("../../server/nps-envio.mjs");

  // ----------------------------- Unidade -----------------------------
  await test("RN8 (NPS): faixa noturna é 21:00 a 07:59 em America/Sao_Paulo e o envio vai às 08:00 seguintes", () => {
    const noite = (iso) => envio.naFaixaNoturna(new Date(iso));
    assert.equal(noite("2026-12-17T23:59:00.000Z"), false); // 20:59
    assert.equal(noite("2026-12-18T00:00:00.000Z"), true); // 21:00
    assert.equal(noite("2026-12-18T10:59:00.000Z"), true); // 07:59
    assert.equal(noite("2026-12-18T11:00:00.000Z"), false); // 08:00
    assert.equal(envio.proximasOitoHoras(new Date("2026-12-18T00:30:00.000Z")).toISOString(), "2026-12-18T11:00:00.000Z");
    assert.equal(envio.proximasOitoHoras(new Date("2026-12-18T09:00:00.000Z")).toISOString(), "2026-12-18T11:00:00.000Z");
  });

  const relU = ajuda.criarRelogio("2026-12-17T13:00:00.000Z");
  const u = await prepararParte1(ajuda, { relogio: relU });
  try {
    await u.conectarWhatsApp();

    await test("RN8 (NPS): pesquisa vencida não sai na faixa noturna, mesmo atrasada; sai na varredura das 08:00", async () => {
      const p = await u.paciente({ nome: "RN8 atrasada" });
      const a = await u.consulta(p.id);
      await u.mudarStatus(a.id, "completed");
      u.db.prepare("UPDATE nps_surveys SET agendada_para = '2026-12-17T23:50:00.000Z' WHERE appointment_id = ?").run(a.id); // 20:50
      relU.definir("2026-12-18T00:10:00.000Z"); // 21:10
      const r = await u.varrer();
      assert.equal(r.noturna, true);
      assert.equal(u.pesquisasDa(a.id)[0].status, "agendada");
      assert.equal(u.mensagensNpsPara(p.phone).length, 0);
      relU.definir("2026-12-18T11:00:00.000Z"); // 08:00
      await u.varrer();
      assert.equal(u.pesquisasDa(a.id)[0].status, "enviada");
    });

    await test("RN5 (NPS): pesquisa recebida (enviada) nos últimos N dias barra a nova; só agendada não conta; fora do intervalo envia", async () => {
      relU.definir("2026-12-17T13:00:00.000Z");
      u.configurarNpsClinica({ ativo: 1, tempo: 1440, intervalo: 90 });
      const p = await u.paciente({ nome: "RN5 paciente" });
      const a1 = await u.consulta(p.id);
      await u.mudarStatus(a1.id, "completed"); // agendada para amanhã
      u.configurarNpsClinica({ ativo: 1, tempo: 120, intervalo: 90 });
      const a2 = await u.consulta(p.id);
      await u.mudarStatus(a2.id, "completed"); // agendada para daqui a 2 h
      relU.avancar({ horas: 2 });
      await u.varrer();
      assert.equal(u.pesquisasDa(a2.id)[0].status, "enviada", "a pesquisa só agendada não conta");
      relU.avancar({ horas: 22 });
      await u.varrer();
      const [s1] = u.pesquisasDa(a1.id);
      assert.equal(s1.status, "cancelada");
      assert.equal(s1.motivo, "intervalo");
      const s2 = u.pesquisasDa(a2.id)[0];
      assert.equal(envio.recebeuNoIntervalo(u.db, { clinicId: u.clinicId, patientId: p.id, surveyId: "outra", agora: new Date(new Date(s2.enviada_em).getTime() + 89 * 86_400_000), intervaloDias: 90 }), true);
      assert.equal(envio.recebeuNoIntervalo(u.db, { clinicId: u.clinicId, patientId: p.id, surveyId: "outra", agora: new Date(new Date(s2.enviada_em).getTime() + 91 * 86_400_000), intervaloDias: 90 }), false);
    });
  } finally {
    await u.fechar();
  }

  // ----------------------------- Aceite -----------------------------
  await test("CA9 (NPS): de 21:00 a 08:05, nenhuma mensagem de pesquisa sai entre 21:00 e 07:59; as pesquisas de 21:30 e de 07:30 passam a enviadas às 08:00", async () => {
    const rel = ajuda.criarRelogio("2026-12-17T10:30:00.000Z"); // 07:30 em America/Sao_Paulo
    const c = await prepararParte1(ajuda, { relogio: rel });
    try {
      await c.conectarWhatsApp();
      // Envio calculado para 07:30 do dia seguinte: concluída às 07:30 com tempo de 24 h.
      c.configurarNpsClinica({ ativo: 1, tempo: 1440 });
      const pb = await c.paciente({ nome: "Paciente 0730" });
      const ab = await c.consulta(pb.id, { hora: "07:00" });
      assert.equal((await c.mudarStatus(ab.id, "completed", "status")).status, 200);
      // Envio calculado para 21:30: concluída às 19:30 com tempo de 2 h.
      rel.definir("2026-12-17T22:30:00.000Z"); // 19:30
      c.configurarNpsClinica({ ativo: 1, tempo: 120 });
      const pa = await c.paciente({ nome: "Paciente 2130" });
      const aa = await c.consulta(pa.id, { hora: "19:00" });
      assert.equal((await c.mudarStatus(aa.id, "completed", "status")).status, 200);
      const sa = c.pesquisasDa(aa.id)[0];
      const sb = c.pesquisasDa(ab.id)[0];
      assert.equal(new Date(sa.concluida_em).getTime() + 120 * 60_000, new Date("2026-12-18T00:30:00.000Z").getTime(), "calculado 21:30");
      assert.equal(new Date(sb.concluida_em).getTime() + 1440 * 60_000, new Date("2026-12-18T10:30:00.000Z").getTime(), "calculado 07:30");
      rel.definir("2026-12-18T00:00:00.000Z"); // 21:00
      const fim = new Date("2026-12-18T11:05:00.000Z").getTime(); // 08:05
      let enviadasAs = null;
      while (rel.agora().getTime() <= fim) {
        await c.varrer();
        const hora = horaSp(rel.iso());
        const msgs = c.mensagensNpsPara(pa.phone).length + c.mensagensNpsPara(pb.phone).length;
        if (hora >= "21:00" || hora < "08:00") assert.equal(msgs, 0, `nenhuma mensagem às ${hora}`);
        if (enviadasAs === null && c.pesquisasDa(aa.id)[0].status === "enviada" && c.pesquisasDa(ab.id)[0].status === "enviada") enviadasAs = hora;
        rel.avancar({ minutos: 1 });
      }
      assert.equal(enviadasAs, "08:00", "as duas passam a enviadas às 08:00");
      assert.equal(horaSp(c.pesquisasDa(aa.id)[0].enviada_em), "08:00");
      assert.equal(horaSp(c.pesquisasDa(ab.id)[0].enviada_em), "08:00");
    } finally {
      await c.fechar();
    }
  });

  await test("CA10 (NPS): com intervalo de 90 dias, A (recebeu há 30 dias) não recebe e a nova pesquisa não fica enviada; B (recebeu há 120 dias) passa a enviada", async () => {
    const rel = ajuda.criarRelogio("2026-08-19T13:00:00.000Z"); // 120 dias antes de 17/12, 10:00
    const c = await prepararParte1(ajuda, { relogio: rel, nps: { intervalo: 90, tempo: 120 } });
    try {
      await c.conectarWhatsApp();
      const A = await c.paciente({ nome: "Paciente A" });
      const B = await c.paciente({ nome: "Paciente B" });
      const b1 = await c.consulta(B.id);
      await c.mudarStatus(b1.id, "completed");
      rel.avancar({ horas: 2 });
      await c.varrer();
      assert.equal(c.pesquisasDa(b1.id)[0].status, "enviada", "B recebeu há 120 dias");
      rel.definir("2026-11-17T13:00:00.000Z"); // 30 dias antes
      const a1 = await c.consulta(A.id);
      await c.mudarStatus(a1.id, "completed");
      rel.avancar({ horas: 2 });
      await c.varrer();
      assert.equal(c.pesquisasDa(a1.id)[0].status, "enviada", "A recebeu há 30 dias, não respondida");
      rel.definir("2026-12-17T13:00:00.000Z");
      const a2 = await c.consulta(A.id);
      const b2 = await c.consulta(B.id);
      await c.mudarStatus(a2.id, "completed");
      await c.mudarStatus(b2.id, "completed");
      const msgsA = c.mensagensNpsPara(A.phone).length;
      rel.avancar({ horas: 2 });
      await c.varrer();
      assert.equal(c.mensagensNpsPara(A.phone).length, msgsA, "nenhuma mensagem nova ao paciente A");
      const [sa] = c.pesquisasDa(a2.id);
      assert.notEqual(sa.status, "enviada");
      assert.equal(sa.status, "cancelada");
      assert.equal(sa.motivo, "intervalo");
      assert.equal(c.pesquisasDa(b2.id)[0].status, "enviada");
    } finally {
      await c.fechar();
    }
  });
}
