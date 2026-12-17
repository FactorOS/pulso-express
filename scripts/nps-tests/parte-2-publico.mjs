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
    // ------------------------------- G2.2 -------------------------------
    await test("CA20 (RN13): sem nota, nota 11, nota −1 e nota 7.5 são recusadas com erro de validação e a pesquisa continua não respondida", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      for (const corpo of [{ opcoes: [] }, { nota: 11 }, { nota: -1 }, { nota: 7.5 }]) {
        const r = await post(a.token, corpo);
        assert.equal(r.status, 400, JSON.stringify(corpo));
        assert.equal(r.json.code, "INVALID_SCORE", JSON.stringify(corpo));
      }
      assert.equal(db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(a.id).status, "enviada");
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0, "sem nota gravada");
    });

    await test("RN13 (unidade): a nota é obrigatória e inteira de 0 a 10", async () => {
      for (const n of [0, 1, 5, 6, 7, 8, 9, 10]) assert.equal(nps.validarNota(n), true, String(n));
      for (const n of [undefined, null, "7", 7.5, -1, 11, NaN, Infinity, true, [7]]) assert.equal(nps.validarNota(n), false, String(n));
    });

    await test("CA21 (RN14, RN15): comentário de 1.001 caracteres é recusado; o de script e negrito é gravado sem marcação", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const b = pesquisaEnviada(db, { relogio, clinicId });
      const longo = await post(a.token, { nota: 3, opcoes: [], comentario: "x".repeat(1001) });
      assert.equal(longo.status, 400);
      assert.equal(longo.json.code, "COMMENT_TOO_LONG");
      const html = await post(b.token, { nota: 4, opcoes: ["tempo_espera"], comentario: "<script>alert(1)</script><b>ruim</b>" });
      assert.equal(html.status, 201);
      const maior = db.prepare("SELECT MAX(length(comentario)) AS m FROM nps_responses").get().m || 0;
      assert.ok(maior <= 1000, "nenhum comentário gravado passa de 1.000 caracteres");
      const c = db.prepare("SELECT comentario FROM nps_responses WHERE survey_id = ?").get(b.id).comentario;
      assert.ok(!/[<>]/.test(c), `sem marcação gravada: ${c}`);
      assert.ok(c.includes("ruim"), "o texto do paciente fica");
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0);
    });

    await test("RN14 (unidade): comentário opcional, até 1.000 caracteres", async () => {
      assert.deepEqual(nps.tratarComentario(undefined), { valor: null });
      assert.deepEqual(nps.tratarComentario("   "), { valor: null });
      assert.equal(nps.tratarComentario("a".repeat(1000)).valor.length, 1000);
      assert.deepEqual(nps.tratarComentario("a".repeat(1001)), { erro: "COMMENT_TOO_LONG" });
      assert.equal(nps.tratarComentario("😀".repeat(1000)).valor.length, 2000, "1.000 caracteres mesmo fora do BMP");
      assert.deepEqual(nps.tratarComentario({}), { erro: "INVALID_COMMENT" });
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const r = await post(a.token, { nota: 8, opcoes: [] });
      assert.equal(r.status, 201, "sem comentário é aceita");
      assert.equal(db.prepare("SELECT comentario FROM nps_responses WHERE survey_id = ?").get(a.id).comentario, null);
    });

    await test("RN15 (unidade): HTML e script do comentário viram texto, sem tag", async () => {
      assert.equal(nps.tratarComentario("<script>alert(1)</script><b>ruim</b>").valor, "alert(1) ruim");
      assert.equal(nps.tratarComentario('<img src=x onerror="alert(1)">oi').valor, "oi");
      assert.equal(nps.tratarComentario("nota < 5 e > 2").valor, "nota ‹ 5 e › 2");
      assert.equal(nps.tratarComentario("linha 1\nlinha 2\u0007").valor, "linha 1\nlinha 2");
    });

    await test("CA22 (RN36): nota 4 e \"Demorou muito\" não entram no prontuário; o registro da consulta fica igual", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const gestao = await ctx.entrar();
      const H = { ...gestao.H, "X-Clinic-Id": a.ap.clinic_id };
      const ler = async () => ({
        pac: await http(`/api/admin/patients/${a.ap.patient_id}`, { headers: H }),
        con: await http(`/api/admin/appointments/${a.ap.id}`, { headers: H }),
      });
      const fotografia = () => {
        const tabelas = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'nps_%' AND name NOT LIKE 'sqlite_%' ORDER BY name")
          .all()
          .map((t) => t.name);
        const h = crypto.createHash("sha256");
        for (const t of tabelas) h.update(t + JSON.stringify(db.prepare(`SELECT * FROM "${t}" ORDER BY rowid`).all()));
        return h.digest("hex");
      };
      const antes = await ler();
      assert.equal(antes.pac.status, 200, "a gestão abre o prontuário do paciente");
      assert.equal(antes.con.status, 200, "e a consulta respondida");
      const banco = fotografia();
      const r = await post(a.token, { nota: 4, opcoes: [], comentario: "Demorou muito" });
      assert.equal(r.status, 201);
      assert.equal(fotografia(), banco, "nenhuma tabela fora do NPS (prontuário incluído) foi gravada pela resposta");
      const depois = await ler();
      for (const k of ["pac", "con"]) {
        assert.ok(!depois[k].text.includes("Demorou muito"), `${k}: comentário fora do prontuário`);
        assert.ok(!/nps|nota/i.test(Object.keys(depois[k].json || {}).join(",")), `${k}: sem campo de NPS`);
        assert.equal(depois[k].status, antes[k].status);
      }
      assert.deepEqual(depois.pac.json.notes ?? null, antes.pac.json.notes ?? null, "evoluções do prontuário iguais");
      assert.deepEqual(depois.con.json, antes.con.json, "registro da consulta igual ao de antes da resposta");
    });

    await test("RN36 (unidade): gravarResposta só escreve nas tabelas do NPS", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const antes = db.prepare("SELECT COUNT(*) AS n FROM nps_responses").get().n;
      const contar = () =>
        db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'nps_%' AND name NOT LIKE 'sqlite_%'")
          .all()
          .map((t) => `${t.name}:${db.prepare(`SELECT COUNT(*) AS n FROM "${t.name}"`).get().n}`)
          .join("|");
      const c0 = contar();
      const r = nps.gravarResposta(db, nps.pesquisaPorToken(db, a.token), { nota: 2, opcoes: [], comentario: "x" }, { agora: relogio.agora });
      assert.equal(r.ok, true);
      assert.equal(contar(), c0);
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses").get().n, antes + 1);
    });

    await test("CA24 (RN11): respondida com 9, o link mostra já respondida e a API recusa a nota 2; a resposta continua 9", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const r1 = await post(a.token, { nota: 9, opcoes: ["pontualidade"] });
      assert.equal(r1.status, 201);
      const g = await http(`/api/public/nps/${a.token}`);
      assert.equal(g.status, 200);
      assert.equal(g.json.estado, "respondida", "mensagem de pesquisa já respondida");
      assert.equal(g.json.resposta.nota, 9);
      const r2 = await post(a.token, { nota: 2, opcoes: [] });
      assert.equal(r2.status, 409);
      assert.equal(r2.json.code, "SURVEY_ALREADY_ANSWERED");
      const linhas = db.prepare("SELECT nota FROM nps_responses WHERE survey_id = ?").all(a.id);
      assert.deepEqual(linhas.map((l) => l.nota), [9]);
    });

    await test("RN11 (unidade): duas respostas ao mesmo tempo gravam uma só", async () => {
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const rs = await Promise.all([post(a.token, { nota: 10 }), post(a.token, { nota: 1 }), post(a.token, { nota: 5 })]);
      assert.deepEqual(rs.map((r) => r.status).sort(), [201, 409, 409]);
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 1);
      const s = nps.pesquisaPorToken(db, a.token);
      assert.deepEqual(nps.gravarResposta(db, s, { nota: 3, opcoes: [], comentario: null }, { agora: relogio.agora }), { erro: "SURVEY_ALREADY_ANSWERED" });
    });

    await test("RN17 (unidade): faixa gravada e devolvida pela nota; opções só da lista da faixa", async () => {
      for (const [nota, faixa] of [[10, "promotor"], [9, "promotor"], [8, "neutro"], [7, "neutro"], [6, "detrator"], [0, "detrator"]]) {
        const a = pesquisaEnviada(db, { relogio, clinicId });
        const r = await post(a.token, { nota, opcoes: [] });
        assert.equal(r.status, 201);
        assert.equal(r.json.faixa, faixa);
        assert.equal(db.prepare("SELECT faixa FROM nps_responses WHERE survey_id = ?").get(a.id).faixa, faixa);
      }
      const a = pesquisaEnviada(db, { relogio, clinicId });
      assert.equal((await post(a.token, { nota: 10, opcoes: ["preco"] })).json.code, "INVALID_OPTION", "preço não é opção de 9 e 10");
      assert.equal((await post(a.token, { nota: 3, opcoes: ["tempo_espera", "tempo_espera"] })).json.code, "INVALID_OPTION", "sem repetição");
      assert.equal((await post(a.token, { nota: 3, opcoes: "preco" })).json.code, "INVALID_OPTION");
      const ok = await post(a.token, { nota: 3, opcoes: ["tempo_espera", "preco"] });
      assert.equal(ok.status, 201);
      assert.deepEqual(JSON.parse(db.prepare("SELECT opcoes_json FROM nps_responses WHERE survey_id = ?").get(a.id).opcoes_json), ["tempo_espera", "preco"]);
      assert.ok(typeof ok.json.pacientePrimeiroNome === "string" && ok.json.pacientePrimeiroNome.length > 0);
      assert.ok(ok.json.clinica.length > 0);
    });

    await test("CA23 (RN16, RNF2): sem PULSO_PUBLIC_RATE_MAX, 21 respostas do mesmo IP em 15 min: 20 gravadas e a 21ª recusada pelo limitador", async () => {
      const salvo = process.env.PULSO_PUBLIC_RATE_MAX;
      delete process.env.PULSO_PUBLIC_RATE_MAX;
      const outro = await criarAppNps({ relogio: criarRelogio("2026-12-17T13:00:00.000Z") });
      try {
        const cid = outro.db.prepare("SELECT clinic_id FROM appointments WHERE patient_id IS NOT NULL ORDER BY id LIMIT 1").get().clinic_id;
        const ps = Array.from({ length: 21 }, () => pesquisaEnviada(outro.db, { relogio: outro.relogio, clinicId: cid }));
        const st = [];
        for (const p of ps) {
          const r = await outro.http(`/api/public/nps/${p.token}/resposta`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nota: 9, opcoes: [] }),
          });
          st.push(r.status);
          if (st.length === 21) assert.equal(r.json.code, "RATE_LIMITED");
        }
        assert.deepEqual(st.slice(0, 20), Array(20).fill(201), "as 20 primeiras passam e são gravadas");
        assert.equal(st[20], 429, "a 21ª é recusada pelo limitador");
        const status = ps.map((p) => outro.db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(p.id).status);
        assert.deepEqual(status.slice(0, 20), Array(20).fill("respondida"));
        assert.equal(status[20], "enviada", "a pesquisa da 21ª continua não respondida");
        // RN16 nos GET (ADR15): contador próprio de 120 por IP, sem somar com o das rotas que gravam.
        const t = ps[0].token;
        for (let i = 0; i < 120; i++) assert.equal((await outro.http(`/api/public/nps/${t}`)).status, 200, `GET ${i + 1}`);
        const g = await outro.http(`/api/public/nps/${t}/google`);
        assert.equal(g.status, 429);
        assert.equal(g.json.code, "RATE_LIMITED");
      } finally {
        if (salvo === undefined) delete process.env.PULSO_PUBLIC_RATE_MAX;
        else process.env.PULSO_PUBLIC_RATE_MAX = salvo;
        await outro.fechar();
      }
    });
    // ------------------------------- G2.3 -------------------------------
    await test("CA46 (RN20, RN17): respostas 4 e 7 numa fila vazia: um item, o da nota 4, com status Novo; a nota 7 não entra", async () => {
      const outro = await criarAppNps({ relogio: criarRelogio("2026-12-17T13:00:00.000Z") });
      try {
        const cid = outro.db.prepare("SELECT clinic_id FROM appointments WHERE patient_id IS NOT NULL ORDER BY id LIMIT 1").get().clinic_id;
        assert.equal(outro.db.prepare("SELECT COUNT(*) AS n FROM nps_detractors").get().n, 0, "fila vazia");
        const a = pesquisaEnviada(outro.db, { relogio: outro.relogio, clinicId: cid });
        const b = pesquisaEnviada(outro.db, { relogio: outro.relogio, clinicId: cid });
        const enviar = (t, nota) =>
          outro.http(`/api/public/nps/${t}/resposta`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nota, opcoes: [] }) });
        assert.equal((await enviar(a.token, 4)).status, 201);
        assert.equal((await enviar(b.token, 7)).status, 201);
        const fila = outro.db.prepare("SELECT * FROM nps_detractors WHERE clinic_id = ?").all(cid);
        assert.equal(fila.length, 1, "um item na fila");
        assert.equal(fila[0].survey_id, a.id, "o item é o da nota 4");
        assert.equal(fila[0].status, "novo", "status Novo");
        assert.equal(fila[0].entrou_em, outro.relogio.iso());
        const resp4 = outro.db.prepare("SELECT id, nota FROM nps_responses WHERE survey_id = ?").get(a.id);
        assert.equal(fila[0].response_id, resp4.id);
        assert.equal(outro.db.prepare("SELECT COUNT(*) AS n FROM nps_detractors WHERE survey_id = ?").get(b.id).n, 0, "a nota 7 não aparece na fila");
        const ev = outro.db.prepare("SELECT tipo, para_status, user_id, user_name FROM nps_detractor_events WHERE detractor_id = ? ORDER BY created_at, rowid").all(fila[0].id);
        assert.deepEqual(ev.map((e) => e.tipo), ["enviada", "respondida", "entrou_na_fila"], "histórico nasce com os três eventos");
        assert.deepEqual(ev.map((e) => e.user_name), ["Sistema", "Paciente", "Sistema"]);
        assert.equal(ev[2].para_status, "novo");
      } finally {
        await outro.fechar();
      }
    });

    await test("RN20 (unidade): de 0 a 6 cria item Novo; de 7 a 10 não cria; item e resposta na mesma transação", async () => {
      for (let nota = 0; nota <= 10; nota++) {
        const a = pesquisaEnviada(db, { relogio, clinicId });
        const r = nps.gravarResposta(db, nps.pesquisaPorToken(db, a.token), { nota, opcoes: [], comentario: null }, { agora: relogio.agora });
        const n = db.prepare("SELECT COUNT(*) AS n FROM nps_detractors WHERE survey_id = ?").get(a.id).n;
        assert.equal(n, nota <= 6 ? 1 : 0, `nota ${nota}`);
        assert.equal(Boolean(r.item), nota <= 6);
        if (nota <= 6) assert.equal(db.prepare("SELECT status FROM nps_detractors WHERE survey_id = ?").get(a.id).status, "novo");
      }
      // Falha no meio da transação não deixa resposta sem item nem pesquisa marcada como respondida.
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const s = nps.pesquisaPorToken(db, a.token);
      db.exec("CREATE TEMP TRIGGER falha_item BEFORE INSERT ON nps_detractors BEGIN SELECT RAISE(ABORT, 'falha de teste'); END;");
      try {
        assert.throws(() => nps.gravarResposta(db, s, { nota: 2, opcoes: [], comentario: null }, { agora: relogio.agora }), /falha de teste/);
      } finally {
        db.exec("DROP TRIGGER falha_item");
      }
      assert.equal(db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(a.id).status, "enviada");
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0);
    });
    // ------------------------------- G2.4 -------------------------------
    await test("CA28 (RN19, API11): nota 10 com o pedido ligado e o link: o clique passa pela rota do Pulso, abre o link do Google e registra um clique", async () => {
      const link = "https://g.page/r/clinica-demo/review";
      configurar(db, clinicId, { googleAtivo: true, googleLink: link });
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const r = await post(a.token, { nota: 10, opcoes: [] });
      assert.equal(r.status, 201);
      assert.equal(r.json.googleDisponivel, true, "a página de agradecimento tem o botão");
      const g0 = await http(`/api/public/nps/${a.token}`);
      assert.equal(g0.json.resposta.googleDisponivel, true);
      const antes = db.prepare("SELECT google_cliques, google_clicado_em FROM nps_responses WHERE survey_id = ?").get(a.id);
      assert.equal(antes.google_cliques, 0, "nenhum clique registrado");
      const c = await http(`/api/public/nps/${a.token}/google`);
      assert.equal(c.status, 302, "rota do próprio Pulso redireciona");
      assert.equal(c.headers.get("location"), link, "abre o link do Google configurado pela clínica");
      const depois = db.prepare("SELECT google_cliques, google_clicado_em FROM nps_responses WHERE survey_id = ?").get(a.id);
      assert.equal(depois.google_cliques, 1, "a pesquisa passa a ter um clique registrado");
      assert.equal(depois.google_clicado_em, relogio.iso());
      relogio.avancar({ minutos: 5 });
      try {
        await http(`/api/public/nps/${a.token}/google`);
      } finally {
        relogio.avancar({ minutos: -5 });
      }
      const dois = db.prepare("SELECT google_cliques, google_clicado_em FROM nps_responses WHERE survey_id = ?").get(a.id);
      assert.equal(dois.google_cliques, 2);
      assert.equal(dois.google_clicado_em, relogio.iso(), "o primeiro clique fica gravado");
    });

    await test("CA29 (RN19): pedido desligado numa clínica e link vazio na outra: nota 10 sem o botão Avaliar no Google", async () => {
      const base = db.prepare("SELECT * FROM clinics WHERE id = ?").get(clinicId);
      const outra = makeId("cli");
      const cols = Object.keys(base);
      db.prepare(`INSERT INTO clinics (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(
        ...cols.map((k) => (k === "id" ? outra : k === "slug" ? `${base.slug}-nps-${outra.slice(-6)}` : k === "name" ? "Clínica Sem Google" : base[k])),
      );
      configurar(db, clinicId, { googleAtivo: false, googleLink: "https://g.page/r/clinica-demo/review" });
      configurar(db, outra, { googleAtivo: true, googleLink: "" });
      const prim = pesquisaEnviada(db, { relogio, clinicId });
      const seg = pesquisaEnviada(db, { relogio, clinicId });
      db.prepare("UPDATE nps_surveys SET clinic_id = ? WHERE id = ?").run(outra, seg.id);
      for (const p of [prim, seg]) {
        const r = await post(p.token, { nota: 10, opcoes: [] });
        assert.equal(r.status, 201);
        assert.equal(r.json.googleDisponivel, false, "agradecimento sem o botão");
        const g = await http(`/api/public/nps/${p.token}`);
        assert.equal(g.json.resposta.googleDisponivel, false);
        const c = await http(`/api/public/nps/${p.token}/google`);
        assert.equal(c.status, 404, "o clique não redireciona");
        assert.equal(db.prepare("SELECT google_cliques FROM nps_responses WHERE survey_id = ?").get(p.id).google_cliques, 0);
      }
      assert.equal((await post(seg.token, { nota: 10 })).status, 409);
    });

    await test("RN19 (unidade): botão só com nota 9 ou 10, pedido ligado e link configurado", async () => {
      const ligado = { googleAtivo: true, googleLink: "https://g.page/r/x" };
      assert.equal(nps.googleDisponivel(ligado, 10), true);
      assert.equal(nps.googleDisponivel(ligado, 9), true);
      for (const n of [8, 7, 6, 0]) assert.equal(nps.googleDisponivel(ligado, n), false, `nota ${n}`);
      assert.equal(nps.googleDisponivel({ googleAtivo: false, googleLink: "https://g.page/r/x" }, 10), false);
      assert.equal(nps.googleDisponivel({ googleAtivo: true, googleLink: "  " }, 10), false);
      configurar(db, clinicId, { googleAtivo: true, googleLink: "https://g.page/r/clinica-demo/review" });
      const a = pesquisaEnviada(db, { relogio, clinicId });
      const r = await post(a.token, { nota: 8, opcoes: [] });
      assert.equal(r.json.googleDisponivel, false, "nota 8 sem botão");
      assert.equal((await http(`/api/public/nps/${a.token}/google`)).status, 404, "nota abaixo de 9 não redireciona");
      const aberta = pesquisaEnviada(db, { relogio, clinicId });
      assert.equal((await http(`/api/public/nps/${aberta.token}/google`)).status, 404, "sem resposta não redireciona");
      assert.equal((await http(`/api/public/nps/${trocarUm(a.token)}/google`)).status, 404, "token inexistente");
    });
  } finally {
    await ctx.fechar();
  }
}
