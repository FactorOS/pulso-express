/**
 * Testes da base comum do NPS: esquema (E1 a E5, E8), módulo comum, acesso (RN46, CA58),
 * menu (CA41, CA42) e rota do paciente.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";

const REF = "54512f2";

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, importarFront, RAIZ } = ajuda;
  const comum = await import("../../server/nps-comum.mjs");
  const { ensureNpsSchema, openDatabase, NPS_TEXTO_PADRAO } = await import("../../server/db.mjs");
  const { isAllowedByAccess } = await import("../../server/auth.mjs");

  const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
  const ctx = await criarAppNps({ relogio });
  const { db } = ctx;
  try {
    await test("E1-E5 e E8 (NPS): tabelas, índices e users.phone existem no banco novo", async () => {
      const nomes = new Set(db.prepare("SELECT name FROM sqlite_master").all().map((r) => r.name));
      for (const t of ["nps_settings", "nps_surveys", "nps_responses", "nps_detractors", "nps_detractor_events"]) assert.ok(nomes.has(t), t);
      for (const i of [
        "idx_nps_surveys_clinic_enviada",
        "idx_nps_surveys_clinic_nao_enviada",
        "idx_nps_surveys_status_agendada",
        "idx_nps_surveys_clinic_patient_enviada",
        "idx_nps_responses_clinic_respondida",
        "idx_nps_responses_clinic_prof_respondida",
        "idx_nps_detractors_clinic_status",
      ]) assert.ok(nomes.has(i), i);
      const phone = db.prepare("PRAGMA table_info(users)").all().find((c) => c.name === "phone");
      assert.ok(phone, "users.phone");
      assert.equal(phone.notnull, 1);
      assert.equal(phone.dflt_value, "''");
      for (const t of ["nps_settings", "nps_surveys", "nps_responses", "nps_detractors", "nps_detractor_events"]) {
        const fk = db.prepare(`PRAGMA foreign_key_list(${t})`).all().find((f) => f.table === "clinics");
        assert.ok(fk && fk.on_delete === "CASCADE", `${t}: clinic_id com FK para clinics ON DELETE CASCADE`);
      }
    });

    const ap = db.prepare("SELECT id, clinic_id, patient_id, professional_id, service_id FROM appointments ORDER BY id LIMIT 2").all();
    const agora = relogio.iso();
    const novaPesquisa = (id, a, extra = {}) =>
      db
        .prepare(
          `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status, motivo, concluida_em, agendada_para, enviada_em, expira_em, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(id, a.clinic_id, a.id, a.patient_id, a.professional_id, a.service_id, extra.token || `tok_${id}_xxxxxxxxxxxxxxx`.slice(0, 24), extra.status || "agendada", extra.motivo ?? null, agora, agora, extra.enviada_em ?? null, extra.expira_em ?? null, agora);

    await test("E2 e E3 (RN2, RN11, RN14): uma pesquisa por consulta, uma resposta por pesquisa e faixa coerente com a nota", async () => {
      novaPesquisa("nps_t1", ap[0], { status: "enviada", enviada_em: agora, expira_em: agora });
      assert.throws(() => novaPesquisa("nps_t1b", ap[0]), /UNIQUE/, "appointment_id é único");
      assert.throws(() => novaPesquisa("nps_t1c", ap[1], { status: "enviada" }), /CHECK/, "enviada exige enviada_em e expira_em");
      assert.throws(() => novaPesquisa("nps_t1d", ap[1], { status: "cancelada" }), /CHECK/, "cancelada exige motivo");
      const resp = db.prepare(
        "INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, nota, faixa, opcoes_json, comentario, respondida_em) VALUES (?, ?, ?, ?, ?, ?, '[]', ?, ?)",
      );
      assert.throws(() => resp.run("r_x", ap[0].clinic_id, "nps_t1", ap[0].patient_id, 7, "detrator", null, agora), /CHECK/, "nota 7 não é detrator");
      assert.throws(() => resp.run("r_y", ap[0].clinic_id, "nps_t1", ap[0].patient_id, 11, "promotor", null, agora), /CHECK/, "nota acima de 10");
      assert.throws(() => resp.run("r_z", ap[0].clinic_id, "nps_t1", ap[0].patient_id, 4, "detrator", "x".repeat(1001), agora), /CHECK/, "comentário acima de 1.000");
      resp.run("r_1", ap[0].clinic_id, "nps_t1", ap[0].patient_id, 4, "detrator", "x".repeat(1000), agora);
      assert.throws(() => resp.run("r_2", ap[0].clinic_id, "nps_t1", ap[0].patient_id, 9, "promotor", null, agora), /UNIQUE/, "uma resposta por pesquisa");
    });

    await test("E4 e E5 (RN20, R26): item da fila só de 0 a 6, status válido e histórico que não se altera", async () => {
      const det = db.prepare(
        "INSERT INTO nps_detractors (id, clinic_id, survey_id, response_id, patient_id, status, entrou_em, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      );
      assert.throws(() => det.run("d_x", ap[0].clinic_id, "nps_t1", "r_1", ap[0].patient_id, "aberto", agora, agora), /CHECK/, "status fora de novo, contatado e resolvido");
      det.run("d_1", ap[0].clinic_id, "nps_t1", "r_1", ap[0].patient_id, "novo", agora, agora);
      novaPesquisa("nps_t2", ap[1], { status: "respondida", enviada_em: agora, expira_em: agora });
      db.prepare("INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, nota, faixa, respondida_em) VALUES ('r_9', ?, 'nps_t2', ?, 9, 'promotor', ?)").run(ap[1].clinic_id, ap[1].patient_id, agora);
      assert.throws(() => det.run("d_9", ap[1].clinic_id, "nps_t2", "r_9", ap[1].patient_id, "novo", agora, agora), /NPS_DETRACTOR_SCORE/, "nota 9 não entra na fila");
      db.prepare("INSERT INTO nps_detractor_events (id, clinic_id, detractor_id, tipo, created_at) VALUES ('ev_1', ?, 'd_1', 'entrou_na_fila', ?)").run(ap[0].clinic_id, agora);
      assert.throws(() => db.prepare("UPDATE nps_detractor_events SET tipo = 'resolvido' WHERE id = 'ev_1'").run(), /NPS_EVENTS_IMMUTABLE/);
      assert.throws(() => db.prepare("INSERT INTO nps_detractor_events (id, clinic_id, detractor_id, tipo, created_at) VALUES ('ev_2', ?, 'd_1', 'apagado', ?)").run(ap[0].clinic_id, agora), /CHECK/);
    });

    await test("E1 (ADR17, RN42, RN40): banco que já existia sobe com o NPS desligado; clínica nova lê os padrões ligados", async () => {
      const velho = openDatabase(":memory:");
      // Clínica mínima: preenche as colunas obrigatórias sem padrão do esquema atual de clinics.
      const novaClinica = (id) => {
        const cols = velho.prepare("PRAGMA table_info(clinics)").all().filter((c) => c.notnull && c.dflt_value === null && !c.pk);
        const valores = { id, slug: id, name: id };
        const nomes = ["id", ...cols.map((c) => c.name).filter((n) => n !== "id")];
        const vals = nomes.map((n) => valores[n] ?? (/INT|REAL|NUM/i.test(cols.find((c) => c.name === n)?.type || "") ? 0 : n.endsWith("_at") ? agora : ""));
        velho.prepare(`INSERT INTO clinics (${nomes.join(", ")}) VALUES (${nomes.map(() => "?").join(", ")})`).run(...vals);
      };
      try {
        novaClinica("cli_velha");
        velho.exec("DROP TABLE nps_settings");
        ensureNpsSchema(velho);
        const linha = velho.prepare("SELECT ativo, tempo_envio_min, intervalo_dias, validade_dias, texto_mensagem FROM nps_settings WHERE clinic_id = 'cli_velha'").get();
        assert.deepEqual({ ...linha }, { ativo: 0, tempo_envio_min: 120, intervalo_dias: 90, validade_dias: 7, texto_mensagem: NPS_TEXTO_PADRAO });
        assert.equal(comum.lerConfigNps(velho, "cli_velha").ativo, false);
        novaClinica("cli_nova");
        ensureNpsSchema(velho);
        assert.equal(velho.prepare("SELECT COUNT(*) AS n FROM nps_settings WHERE clinic_id = 'cli_nova'").get().n, 0, "clínica nova fica sem linha");
        const cfg = comum.lerConfigNps(velho, "cli_nova");
        assert.equal(cfg.ativo, true);
        assert.equal(cfg.existe, false);
        assert.equal(cfg.consentimentoObrigatorio, true);
        assert.equal(cfg.quemVeComentarios, "gestao_e_profissional");
        assert.ok(cfg.textoMensagem.includes("{link}") && cfg.textoMensagem.length <= 600);
        assert.throws(
          () => velho.prepare("INSERT INTO nps_settings (clinic_id, texto_mensagem, updated_at) VALUES ('cli_nova', 'sem link', ?)").run(agora),
          /CHECK/,
          "texto sem {link} não grava",
        );
      } finally {
        velho.close();
      }
    });

    await test("E1-E5 (R38): apagar a clínica apaga todos os dados do NPS dela", async () => {
      const c = ap[0].clinic_id;
      db.prepare("INSERT OR REPLACE INTO nps_settings (clinic_id, ativo, texto_mensagem, updated_at) VALUES (?, 1, ?, ?)").run(c, NPS_TEXTO_PADRAO, agora);
      const antes = db.prepare("SELECT COUNT(*) AS n FROM nps_surveys WHERE clinic_id = ?").get(c).n;
      assert.ok(antes > 0);
      db.exec("PRAGMA foreign_keys = ON");
      db.prepare("DELETE FROM clinics WHERE id = ?").run(c);
      for (const t of ["nps_settings", "nps_surveys", "nps_responses", "nps_detractors", "nps_detractor_events"]) {
        assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE clinic_id = ?`).get(c).n, 0, t);
      }
    });
  } finally {
    await ctx.fechar();
  }

  await test("RN14 (módulo comum): faixa da nota de 0 a 10", async () => {
    const esperado = ["detrator", "detrator", "detrator", "detrator", "detrator", "detrator", "detrator", "neutro", "neutro", "promotor", "promotor"];
    for (let n = 0; n <= 10; n++) assert.equal(comum.faixaDaNota(n), esperado[n], `nota ${n}`);
    for (const x of [-1, 11, 7.5, "9", null, undefined, NaN]) assert.equal(comum.faixaDaNota(x), null, String(x));
  });

  await test("ADR4 (módulo comum): data e hora no fuso America/Sao_Paulo", async () => {
    assert.equal(comum.dataNoFuso("2026-12-17T02:30:00Z"), "2026-12-16");
    assert.equal(comum.horaNoFuso("2026-12-17T02:30:00Z"), "23:30");
    assert.equal(comum.inicioDoDiaNoFuso("2026-12-17T02:30:00Z").toISOString(), "2026-12-16T03:00:00.000Z");
    assert.equal(comum.instanteNoFuso(2026, 12, 32, 21).toISOString(), "2027-01-02T00:00:00.000Z");
    assert.equal(comum.partesNoFuso("2026-12-18T13:00:00Z").diaSemana, 5, "18/12/2026 é sexta");
  });

  await test("RN28 (ADR3, D3, módulo comum): Atrasado é Novo com mais de 24 horas úteis, de segunda a sexta no fuso", async () => {
    const sexta10 = "2026-12-11T13:00:00Z"; // sexta 10:00 no fuso
    assert.equal(comum.horasUteisEntre(sexta10, "2026-12-14T13:00:00Z"), 24, "sábado e domingo não contam");
    assert.equal(comum.estaAtrasado({ status: "novo", entrou_em: sexta10 }, "2026-12-14T13:00:00Z"), false, "segunda 10:00 ainda não");
    assert.equal(comum.estaAtrasado({ status: "novo", entrou_em: sexta10 }, "2026-12-14T13:01:00Z"), true, "segunda 10:01 já está atrasado");
    const segunda10 = "2026-12-14T13:00:00Z";
    assert.equal(comum.estaAtrasado({ status: "novo", entrouEm: segunda10 }, "2026-12-17T13:00:00Z"), true, "na quinta já está atrasado");
    assert.equal(comum.estaAtrasado({ status: "contatado", entrou_em: segunda10 }, "2026-12-17T13:00:00Z"), false, "só Novo fica atrasado");
    assert.equal(comum.horasUteisEntre("2026-12-12T13:00:00Z", "2026-12-13T23:00:00Z"), 0, "fim de semana inteiro não conta");
  });

  await test("ADR10 e ADR19 (módulo comum): ordem da fila e dos Novo", async () => {
    const agora = "2026-12-17T13:00:00Z"; // quinta
    const itens = [
      { id: "r1", status: "resolvido", entrou_em: "2026-12-01T13:00:00Z", resolvido_em: "2026-12-10T13:00:00Z" },
      { id: "c1", status: "contatado", entrou_em: "2026-12-01T13:00:00Z", contatado_em: "2026-12-15T13:00:00Z" },
      { id: "n1", status: "novo", entrou_em: "2026-12-17T10:00:00Z" },
      { id: "a2", status: "novo", entrou_em: "2026-12-14T13:00:00Z" },
      { id: "r2", status: "resolvido", entrou_em: "2026-12-01T13:00:00Z", resolvido_em: "2026-12-16T13:00:00Z" },
      { id: "a1", status: "novo", entrou_em: "2026-12-10T13:00:00Z" },
      { id: "n2", status: "novo", entrou_em: "2026-12-17T12:00:00Z" },
      { id: "c2", status: "contatado", entrou_em: "2026-12-01T13:00:00Z", contatado_em: "2026-12-16T13:00:00Z" },
      { id: "n0", status: "novo", entrou_em: "2026-12-17T12:00:00Z" },
    ];
    const fila = comum.ordenarFilaDetratores(itens, agora);
    assert.deepEqual(fila.map((i) => i.id), ["a1", "a2", "n0", "n2", "n1", "c2", "c1", "r2", "r1"]);
    assert.deepEqual(fila.map((i) => i.atrasado), [true, true, false, false, false, false, false, false, false]);
    assert.deepEqual(comum.ordenarNovos(itens, agora).map((i) => i.id), ["a1", "a2", "n0", "n2", "n1"]);
  });

  await test("RN7 e D2 (módulo comum): cancelarAgendadas cancela só as agendadas da clínica, com motivo e data", async () => {
    const c2 = await criarAppNps({ relogio });
    try {
      const a = c2.db.prepare("SELECT id, clinic_id, patient_id FROM appointments ORDER BY id LIMIT 3").all();
      const ins = c2.db.prepare(
        "INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, token, status, concluida_em, agendada_para, enviada_em, expira_em, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      );
      const t = relogio.iso();
      ins.run("s1", a[0].clinic_id, a[0].id, a[0].patient_id, "tok1_xxxxxxxxxxxxxxxxxxx", "agendada", t, t, null, null, t);
      ins.run("s2", a[1].clinic_id, a[1].id, a[1].patient_id, "tok2_xxxxxxxxxxxxxxxxxxx", "agendada", t, t, null, null, t);
      ins.run("s3", a[2].clinic_id, a[2].id, a[2].patient_id, "tok3_xxxxxxxxxxxxxxxxxxx", "enviada", t, t, t, t, t);
      assert.throws(() => comum.cancelarAgendadas(c2.db, { clinicId: a[0].clinic_id, motivo: "qualquer", agora: t }), /NPS_MOTIVO_INVALIDO/);
      assert.equal(comum.cancelarAgendadas(c2.db, { clinicId: "cli_outra", motivo: "nps_desligado", agora: t }), 0, "outra clínica não mexe");
      assert.equal(comum.cancelarAgendadas(c2.db, { clinicId: a[0].clinic_id, motivo: "consulta_nao_realizada", agora: t, appointmentId: a[0].id }), 1);
      assert.equal(comum.cancelarAgendadas(c2.db, { clinicId: a[0].clinic_id, motivo: "nps_desligado", agora: relogio.agora }), a[1].clinic_id === a[0].clinic_id ? 1 : 0);
      const linhas = c2.db.prepare("SELECT id, status, motivo, cancelada_em FROM nps_surveys ORDER BY id").all().map((r) => ({ ...r }));
      assert.deepEqual(linhas[0], { id: "s1", status: "cancelada", motivo: "consulta_nao_realizada", cancelada_em: t });
      assert.equal(linhas[2].status, "enviada", "enviada não é cancelada");
    } finally {
      await c2.fechar();
    }
  });

  const req = (accesses, method, url) => ({ clinicAccesses: new Set(accesses), method, originalUrl: url });
  await test("RN46 (ADR20): rotas novas do NPS negadas por padrão fora da lista; gestão passa sem estar listada", async () => {
    const soGestao = [
      ["GET", "/api/admin/nps/configuracoes"],
      ["PUT", "/api/admin/nps/configuracoes"],
      ["POST", "/api/admin/nps/teste"],
      ["GET", "/api/admin/nps/painel?periodo=30"],
      ["GET", "/api/admin/nps/resumo-raio-x"],
      ["GET", "/api/admin/nps/qualquer-outra"],
      ["DELETE", "/api/admin/nps/detratores/d_1"],
      ["POST", "/api/admin/nps/detratores"],
    ];
    for (const [m, u] of soGestao) {
      assert.equal(isAllowedByAccess(req(["gestao"], m, u)), true, `gestão ${m} ${u}`);
      for (const a of ["recepcao", "enfermagem", "profissional"]) assert.equal(isAllowedByAccess(req([a], m, u)), false, `${a} ${m} ${u}`);
    }
    assert.equal(isAllowedByAccess(req(["recepcao"], "GET", "/api/admin/nps/detratores?status=novo")), true);
    assert.equal(isAllowedByAccess(req(["recepcao"], "PATCH", "/api/admin/nps/detratores/d_1")), true);
    assert.equal(isAllowedByAccess(req(["recepcao"], "GET", "/api/admin/nps/comentarios?limite=1")), true);
    assert.equal(isAllowedByAccess(req(["profissional"], "GET", "/api/admin/nps/comentarios")), true);
    assert.equal(isAllowedByAccess(req(["enfermagem"], "GET", "/api/admin/nps/comentarios")), false);
    assert.equal(isAllowedByAccess(req(["recepcao"], "GET", "/api/admin/recovery")), false, "recovery segue negado");
  });

  await test("CA58 (RN46, RN32): GET /api/admin/recovery dá 403 a recepção, enfermagem e profissional; Detratores dá 403 a enfermagem e profissional", async () => {
    const c3 = await criarAppNps({ relogio });
    try {
      const rec = await c3.entrar("recepcao");
      const enf = await c3.entrar("enfermagem");
      const med = await c3.entrar("medico");
      const ges = await c3.entrar();
      for (const x of [rec, enf, med, ges]) assert.equal(x.status, 200, JSON.stringify(x.json));
      for (const [nome, x] of [["recepcao", rec], ["enfermagem", enf], ["profissional", med]]) {
        const r = await c3.http("/api/admin/recovery", { headers: x.H });
        assert.equal(r.status, 403, `${nome} em /recovery`);
      }
      for (const [nome, x] of [["enfermagem", enf], ["profissional", med]]) {
        const g = await c3.http("/api/admin/nps/detratores", { headers: x.H });
        assert.equal(g.status, 403, `${nome} GET detratores`);
        assert.equal(g.json?.code, "ROLE_FORBIDDEN");
        const p = await c3.http("/api/admin/nps/detratores/d_1", { method: "PATCH", headers: x.H, body: JSON.stringify({ status: "contatado" }) });
        assert.equal(p.status, 403, `${nome} PATCH detratores`);
      }
      const gr = await c3.http("/api/admin/nps/detratores", { headers: rec.H });
      assert.notEqual(gr.status, 403, "a recepção alcança a fila de detratores");
      for (const u of ["/api/admin/nps/painel", "/api/admin/nps/configuracoes", "/api/admin/nps/resumo-raio-x"]) {
        assert.equal((await c3.http(u, { headers: rec.H })).status, 403, `recepção em ${u}`);
      }
      assert.notEqual((await c3.http("/api/admin/nps/painel", { headers: ges.H })).status, 403, "gestão alcança o painel");
      assert.equal((await c3.http("/api/admin/recovery", { headers: ges.H })).status, 200, "gestão segue com a Recuperação");
    } finally {
      await c3.fechar();
    }
  });

  // --------------------------- Front: menu e rota ---------------------------
  const git = (arquivo) => execFileSync("git", ["show", `${REF}:${arquivo}`], { cwd: RAIZ, encoding: "utf8" });
  const novo = await importarFront({
    contents: [
      'export { itensDoMenu } from "./src/components/AdminShell.tsx";',
      'export { SPACES } from "./src/lib/spaces.ts";',
      'export { parseRoute, adminPathFor } from "./src/lib/router.ts";',
    ].join("\n"),
    resolveDir: RAIZ,
  });
  const antigo = await importarFront({ contents: git("src/lib/spaces.ts"), resolveDir: path.join(RAIZ, "src", "lib") });
  const shellAntigo = git("src/components/AdminShell.tsx");
  const blocoAntigo = shellAntigo.slice(shellAntigo.indexOf("const ALL_NAV_ITEMS"), shellAntigo.indexOf("const GROUP_LABELS"));
  const navAntigo = [...blocoAntigo.matchAll(/\{\s*id: "([^"]+)",\s*label: "([^"]+)",[\s\S]*?group: "([^"]+)"/g)].map((m) => ({ id: m[1], label: m[2], group: m[3] }));
  const menuAntigo = (space) => {
    const secoes = antigo.SPACES[space].sections;
    return space === "gestao" ? navAntigo.filter((i) => secoes.includes(i.id)) : secoes.map((id) => navAntigo.find((i) => i.id === id)).filter(Boolean);
  };
  const ordemGrupos = ["operacao", "pacientes", "faturamento", "crescimento", "sistema"];
  const naTela = (itens) => ordemGrupos.flatMap((g) => itens.filter((i) => i.group === g)).map((i) => `${i.group}/${i.id}`);

  await test("CA41 (R34): Satisfação (NPS) está no grupo Pacientes da gestão, sem selo NOVO, e o clique abre o painel", async () => {
    const itens = novo.itensDoMenu("gestao");
    const nps = itens.find((i) => i.id === "nps");
    assert.ok(nps, "item nps no menu da gestão");
    assert.equal(nps.label, "Satisfação (NPS)");
    assert.ok(!/novo/i.test(nps.label), "sem o selo NOVO do protótipo");
    assert.equal(nps.group, "pacientes");
    const href = novo.adminPathFor("nps");
    assert.equal(href, "/admin/nps");
    assert.deepEqual(novo.parseRoute(href), { kind: "admin", section: "nps" });
    const app = await import("node:fs").then((fs) => fs.readFileSync(path.join(RAIZ, "src", "App.tsx"), "utf8"));
    assert.match(app, /route\.section === "nps" && <AdminNps /, "a seção nps abre o painel AdminNps");
    for (const a of ["recepcao", "enfermagem", "profissional"]) assert.ok(!novo.itensDoMenu(a, { comentariosRecepcao: true }).some((i) => i.id === "nps"), `${a} não vê o painel`);
  });

  await test("CA42 (R46, DF11): menu de 54512f2 preservado por acesso; a única diferença é Satisfação (NPS) na gestão", async () => {
    // CT42 e decisão do PM (DF11): a única diferença é Satisfação (NPS) no grupo Pacientes da gestão.
    const extras = { gestao: ["pacientes/nps"], recepcao: [], profissional: [], enfermagem: [] };
    for (const space of ["gestao", "recepcao", "enfermagem", "profissional"]) {
      const antes = naTela(menuAntigo(space));
      const depois = naTela(novo.itensDoMenu(space, { comentariosRecepcao: true }));
      assert.deepEqual(depois.filter((x) => !extras[space].includes(x)), antes, `${space}: mesmos grupos e itens, na mesma ordem`);
      assert.deepEqual(depois.filter((x) => !antes.includes(x)).sort(), [...extras[space]].sort(), `${space}: só os itens novos esperados`);
    }
    const gestao = naTela(novo.itensDoMenu("gestao"));
    assert.equal(gestao.indexOf("pacientes/nps"), gestao.indexOf("pacientes/radar") + 1, "Satisfação (NPS) logo depois de Recuperação");
    assert.ok(gestao.includes("pacientes/radar"), "Recuperação segue no grupo Pacientes");
    assert.ok(!novo.itensDoMenu("recepcao").some((i) => i.id === "comentarios-nps"), "recepção sem Comentários NPS quando a rota não responde 200 (ADR1)");
  });

  await test("CA58 (front): radar e dashboard não aparecem em espaço novo; a recepção ganha só a seção detratores", async () => {
    for (const space of ["recepcao", "enfermagem", "profissional", "gestao"]) {
      const antes = antigo.SPACES[space].sections;
      const depois = novo.SPACES[space].sections;
      for (const s of ["radar", "dashboard"]) assert.equal(depois.includes(s), antes.includes(s), `${space}: ${s}`);
    }
    assert.ok(novo.SPACES.recepcao.sections.includes("detratores"));
    assert.ok(!novo.SPACES.enfermagem.sections.includes("detratores") && !novo.SPACES.profissional.sections.includes("detratores"));
  });

  await test("R5 (rota do paciente): /n/:token abre a pesquisa pública, fora do painel", async () => {
    assert.deepEqual(novo.parseRoute("/n/AbC_123-xyz"), { kind: "nps", token: "AbC_123-xyz" });
    assert.deepEqual(novo.parseRoute("/n/AbC_123-xyz/"), { kind: "nps", token: "AbC_123-xyz" });
    assert.deepEqual(novo.parseRoute("/n"), { kind: "landing", slug: null }, "sem token, segue a landing");
    assert.deepEqual(novo.parseRoute("/admin/detratores"), { kind: "admin", section: "detratores" });
    assert.deepEqual(novo.parseRoute("/admin/comentarios-nps"), { kind: "admin", section: "comentarios-nps" });
  });
}
