/**
 * Testes da parte 2 do NPS: rotas públicas da pesquisa (API9, API10, API11).
 * Preparação: a pesquisa enviada é gravada direto em nps_surveys como o envio da parte 1 grava
 * (token makeToken(18), enviada_em e expira_em = envio + validade); o resto passa pelas rotas.
 */
import crypto from "node:crypto";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio } = ajuda;
  const nps = await import("../../server/nps.mjs");
  const { makeToken, makeId, NPS_TEXTO_PADRAO } = await import("../../server/db.mjs");

  const DIA = 86_400_000;

  /** Nova consulta realizada copiada de uma da clínica demo (cada pesquisa tem a sua; appointment_id é único). */
  function novaConsulta(db, { clinicId, diasAtras = 0, agora }) {
    const base = db
      .prepare(
        `SELECT * FROM appointments WHERE patient_id IS NOT NULL AND service_id IS NOT NULL ${clinicId ? "AND clinic_id = ?" : ""} ORDER BY id LIMIT 1`,
      )
      .get(...(clinicId ? [clinicId] : []));
    const id = makeId("ap");
    const inicio = new Date(agora.getTime() - diasAtras * DIA).toISOString();
    const fim = new Date(agora.getTime() - diasAtras * DIA + 45 * 60_000).toISOString();
    const cols = Object.keys(base).filter((c) => !["confirm_token", "triage_token"].includes(c));
    const vals = cols.map((c) => (c === "id" ? id : c === "starts_at" ? inicio : c === "ends_at" ? fim : c === "status" ? "completed" : base[c]));
    db.prepare(`INSERT INTO appointments (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(...vals);
    return db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
  }

  /** Pesquisa enviada (como o envio da parte 1 grava), validade em dias a partir do envio (D5). */
  function pesquisaEnviada(db, { relogio, clinicId, diasConsulta = 0, diasEnvio = 0, validade = 7, status = "enviada" } = {}) {
    const agora = relogio.agora();
    const ap = novaConsulta(db, { clinicId, diasAtras: diasConsulta, agora });
    const id = makeId("nps");
    const token = makeToken(18);
    const enviada = new Date(agora.getTime() - diasEnvio * DIA).toISOString();
    const expira = new Date(agora.getTime() - diasEnvio * DIA + validade * DIA).toISOString();
    const comEnvio = status === "enviada" || status === "respondida";
    db.prepare(
      `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status, motivo,
         concluida_em, agendada_para, enviada_em, expira_em, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id, ap.clinic_id, ap.id, ap.patient_id, ap.professional_id, ap.service_id, token, status,
      status === "cancelada" || status === "nao_enviada" ? "nps_desligado" : null,
      ap.ends_at, enviada, comEnvio ? enviada : null, comEnvio ? expira : null, ap.ends_at,
    );
    return { id, token, ap, link: `/n/${token}` };
  }

  function configurar(db, clinicId, campos = {}) {
    db.prepare(
      `INSERT INTO nps_settings (clinic_id, ativo, google_ativo, google_link, texto_mensagem, updated_at)
       VALUES (?, 1, ?, ?, ?, ?)
       ON CONFLICT(clinic_id) DO UPDATE SET ativo = 1, google_ativo = excluded.google_ativo, google_link = excluded.google_link`,
    ).run(clinicId, campos.googleAtivo ? 1 : 0, campos.googleLink || "", NPS_TEXTO_PADRAO, new Date().toISOString());
  }

  const trocarUm = (t) => {
    const i = Math.floor(t.length / 2);
    return t.slice(0, i) + (t[i] === "A" ? "B" : "A") + t.slice(i + 1);
  };

  const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
  const ctx = await criarAppNps({ relogio });
  const { db, http } = ctx;
  const clinicId = db.prepare("SELECT clinic_id FROM appointments WHERE patient_id IS NOT NULL ORDER BY id LIMIT 1").get().clinic_id;
  const post = (token, corpo, headers = {}) =>
    http(`/api/public/nps/${token}/resposta`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(corpo),
    });

  try {
    // ------------------------------- G2.1 -------------------------------
    await test("CA17 (RN10, API9): dois links diferentes, sem ids internos; um caractere trocado dá link inválido sem dados", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const b = pesquisaEnviada(db, { relogio, clinicId });
      assert.notEqual(a.link, b.link, "os dois links são diferentes");
      for (const p of [a, b]) {
        assert.match(p.token, /^[A-Za-z0-9_-]{24}$/);
        for (const id of [a.ap.id, a.ap.patient_id, a.ap.clinic_id, a.id, b.ap.id, b.ap.patient_id, b.id]) {
          assert.ok(!p.link.includes(id), `o link ${p.link} não contém o id ${id}`);
        }
      }
      const ok = await http(`/api/public/nps/${a.token}`);
      assert.equal(ok.status, 200);
      assert.equal(ok.json.estado, "aberta");
      const ruim = await http(`/api/public/nps/${trocarUm(a.token)}`);
      assert.equal(ruim.status, 404, "endereço com um caractere trocado");
      assert.equal(ruim.json.code, "SURVEY_NOT_FOUND", "estado link inválido");
      for (const campo of ["clinica", "pacientePrimeiroNome", "profissional", "servico", "opcoes", "dataConsulta"]) {
        assert.ok(!(campo in ruim.json), `link inválido sem ${campo}`);
      }
      const clinica = db.prepare("SELECT name FROM clinics WHERE id = ?").get(clinicId).name;
      assert.ok(!ruim.text.includes(clinica), "link inválido não mostra a clínica");
    });

    await test("RN10 (unidade): só o token gerado abre a pesquisa; não enviada e token fora do formato dão link inválido", async () => {
      assert.equal(nps.pesquisaPorToken(db, "x".repeat(24)), null);
      assert.equal(nps.pesquisaPorToken(db, "../../etc"), null);
      assert.equal(nps.pesquisaPorToken(db, 123), null);
      assert.equal(nps.estadoDaPesquisa(null, relogio.agora()), "invalida");
      const ag = pesquisaEnviada(db, { relogio, clinicId, status: "agendada" });
      assert.equal(nps.estadoDaPesquisa(nps.pesquisaPorToken(db, ag.token), relogio.agora()), "invalida");
      const r = await http(`/api/public/nps/${ag.token}`);
      assert.equal(r.status, 404);
      assert.equal(r.json.code, "SURVEY_NOT_FOUND");
      const ca = pesquisaEnviada(db, { relogio, clinicId, status: "cancelada" });
      assert.equal((await http(`/api/public/nps/${ca.token}`)).status, 404);
      const tokens = new Set(Array.from({ length: 200 }, () => makeToken(18)));
      assert.equal(tokens.size, 200, "tokens não se repetem");
    });

    await test("API9: pesquisa aberta traz primeiro nome, clínica, profissional, serviço, data e hora no fuso, validade e opções do D7", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const r = await http(`/api/public/nps/${a.token}`);
      assert.equal(r.status, 200);
      const pac = db.prepare("SELECT name FROM patients WHERE id = ?").get(a.ap.patient_id).name;
      assert.equal(r.json.pacientePrimeiroNome, pac.trim().split(/\s+/)[0]);
      assert.equal(r.json.clinica, db.prepare("SELECT name FROM clinics WHERE id = ?").get(clinicId).name);
      assert.equal(r.json.profissional, db.prepare("SELECT name FROM professionals WHERE id = ?").get(a.ap.professional_id).name);
      assert.equal(r.json.servico, db.prepare("SELECT name FROM services WHERE id = ?").get(a.ap.service_id).name);
      assert.equal(r.json.dataConsulta, "2026-12-17");
      assert.equal(r.json.horaConsulta, "10:00", "13:00 UTC é 10:00 em America/Sao_Paulo");
      assert.equal(r.json.validadeDias, 7);
      assert.equal(r.json.comentarioMax, 1000);
      assert.deepEqual(r.json.opcoes.promotor.map((o) => o.rotulo), ["Pontualidade", "Atenção do profissional", "Recepção", "Explicações claras", "Estrutura da clínica"]);
      assert.deepEqual(r.json.opcoes.melhorar.map((o) => o.rotulo), ["Tempo de espera", "Atenção do profissional", "Recepção", "Explicações", "Preço", "Agendamento"]);
      assert.equal(r.json.resposta, undefined);
      assert.equal(r.headers.get("cache-control"), "no-store");
    });

    await test("CA25 (RN12): validade de 7 dias, consulta há 10 e envio há 9: pesquisa encerrada, API recusa a nota 8 e a pesquisa continua sem nota", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId, diasConsulta: 10, diasEnvio: 9, validade: 7 });
      const g = await http(`/api/public/nps/${a.token}`);
      assert.equal(g.status, 410);
      assert.equal(g.json.code, "SURVEY_EXPIRED");
      assert.equal(g.json.estado, "encerrada", "a página mostra pesquisa encerrada");
      assert.ok(!("opcoes" in g.json), "sem os botões de nota");
      const p = await post(a.token, { nota: 8, opcoes: [] });
      assert.equal(p.status, 410, "a API recusa a resposta");
      assert.equal(p.json.code, "SURVEY_EXPIRED");
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0, "sem nota");
      assert.equal(db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(a.id).status, "enviada");
    });

    await test("RN12 (unidade): a validade conta do envio; aberta até expira_em, encerrada a partir dele", async () => {
      const s = { status: "enviada", enviada_em: "2026-12-10T12:00:00.000Z", expira_em: "2026-12-17T12:00:00.000Z" };
      assert.equal(nps.estadoDaPesquisa(s, new Date("2026-12-17T11:59:59.999Z")), "aberta");
      assert.equal(nps.estadoDaPesquisa(s, new Date("2026-12-17T12:00:00.000Z")), "encerrada");
      assert.equal(nps.estadoDaPesquisa({ ...s, status: "respondida" }, new Date("2027-01-30T00:00:00.000Z")), "respondida");
      const a = pesquisaEnviada(db, { relogio, clinicId, diasEnvio: 0, validade: 7 });
      relogio.avancar({ dias: 7 });
      try {
        assert.equal((await http(`/api/public/nps/${a.token}`)).status, 410, "no 7º dia depois do envio, encerrada");
      } finally {
        relogio.avancar({ dias: -7 });
      }
      assert.equal((await http(`/api/public/nps/${a.token}`)).status, 200);
    });
    // @@G2.2
  } finally {
    await ctx.fechar();
  }
}
