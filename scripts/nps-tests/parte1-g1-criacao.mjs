/**
 * Parte 1, grupo G1.1: pesquisa criada ao concluir a consulta.
 * Unidade: RN1, RN2, RN3, RN9. Aceite (pelas rotas): CA1 a CA7.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { dataSp, horaSp, prepararParte1, servidorLocal, esperar, telefoneNovo } from "./_parte1.mjs";

const REF = "54512f2";

export default async function ({ test, assert, ajuda }) {
  const envio = await import("../../server/nps-envio.mjs");

  // ----------------------------- Unidade -----------------------------
  await test("RN9 (NPS): envio agendado para a conclusão + tempo configurado (30 min, 2 h, 24 h); na faixa 21h-8h vai às 8h seguintes", () => {
    const base = "2026-12-17T13:00:00.000Z"; // 10:00 em America/Sao_Paulo
    assert.equal(envio.calcularAgendamento(base, 30).toISOString(), "2026-12-17T13:30:00.000Z");
    assert.equal(envio.calcularAgendamento(base, 120).toISOString(), "2026-12-17T15:00:00.000Z");
    assert.equal(envio.calcularAgendamento(base, 1440).toISOString(), "2026-12-18T13:00:00.000Z");
    // Exceção: 20:00 + 2 h = 22:00 vai às 08:00 do dia seguinte; 05:00 + 2 h = 07:00 vai às 08:00 do mesmo dia.
    assert.equal(envio.calcularAgendamento("2026-12-17T23:00:00.000Z", 120).toISOString(), "2026-12-18T11:00:00.000Z");
    assert.equal(envio.calcularAgendamento("2026-12-17T08:00:00.000Z", 120).toISOString(), "2026-12-17T11:00:00.000Z");
    // 18:59 + 2 h = 20:59 fica; 19:00 + 2 h = 21:00 vai às 8h.
    assert.equal(envio.calcularAgendamento("2026-12-17T21:59:00.000Z", 120).toISOString(), "2026-12-17T23:59:00.000Z");
    assert.equal(envio.calcularAgendamento("2026-12-17T22:00:00.000Z", 120).toISOString(), "2026-12-18T11:00:00.000Z");
  });

  const relU = ajuda.criarRelogio("2026-12-17T13:00:00.000Z");
  const u = await prepararParte1(ajuda, { relogio: relU });
  try {
    await test("RN1 (NPS): só consulta realizada (completed) gera pesquisa; cancelada, falta e agendada não", async () => {
      const p = await u.paciente({ nome: "Ana RN1" });
      for (const st of ["cancelled", "no_show", "scheduled", "confirmed"]) {
        const a = await u.consulta(p.id);
        u.db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(st, a.id);
        const r = envio.onAppointmentStatusChanged(u.db, { clinicId: u.clinicId, appointmentId: a.id, de: "scheduled", para: st });
        assert.equal(r.criada, undefined, st);
        assert.equal(u.pesquisasDa(a.id).length, 0, st);
      }
      const a = await u.consulta(p.id);
      u.db.prepare("UPDATE appointments SET status = 'completed' WHERE id = ?").run(a.id);
      const r = envio.onAppointmentStatusChanged(u.db, { clinicId: u.clinicId, appointmentId: a.id, de: "scheduled", para: "completed" });
      assert.ok(r.criada, "pesquisa criada para completed");
      assert.equal(r.criada.status, "agendada");
    });

    await test("RN2 (NPS): no máximo uma pesquisa por consulta, mesmo que o status mude de realizada e volte", async () => {
      const p = await u.paciente({ nome: "Bia RN2" });
      const a = await u.consulta(p.id);
      u.db.prepare("UPDATE appointments SET status = 'completed' WHERE id = ?").run(a.id);
      assert.ok(envio.onAppointmentStatusChanged(u.db, { clinicId: u.clinicId, appointmentId: a.id, de: "scheduled", para: "completed" }).criada);
      // Segunda chamada direta: o INSERT OR IGNORE pela chave única appointment_id não cria outra.
      assert.equal(envio.criarPesquisa(u.db, { clinicId: u.clinicId, appointmentId: a.id }), null);
      assert.equal(u.pesquisasDa(a.id).length, 1);
    });

    await test("RN3 (NPS): com o NPS desligado na clínica nenhuma pesquisa é agendada; ligado, agenda", async () => {
      const p = await u.paciente({ nome: "Caio RN3" });
      u.configurarNpsClinica({ ativo: 0 });
      const a = await u.consulta(p.id);
      u.db.prepare("UPDATE appointments SET status = 'completed' WHERE id = ?").run(a.id);
      envio.onAppointmentStatusChanged(u.db, { clinicId: u.clinicId, appointmentId: a.id, de: "scheduled", para: "completed" });
      assert.equal(u.pesquisasDa(a.id).length, 0);
      u.configurarNpsClinica({ ativo: 1 });
      const b = await u.consulta(p.id);
      u.db.prepare("UPDATE appointments SET status = 'completed' WHERE id = ?").run(b.id);
      envio.onAppointmentStatusChanged(u.db, { clinicId: u.clinicId, appointmentId: b.id, de: "scheduled", para: "completed" });
      assert.equal(u.pesquisasDa(b.id).length, 1);
    });
  } finally {
    await u.fechar();
  }

  // ----------------------------- Aceite -----------------------------
  const rel = ajuda.criarRelogio("2026-12-17T13:00:00.000Z"); // 10:00 em America/Sao_Paulo
  const c = await prepararParte1(ajuda, { relogio: rel });
  try {
    await test("CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status tem exatamente uma pesquisa agendada para 12:00 do mesmo dia", async () => {
      c.configurarNpsClinica({ ativo: 1, tempo: 120 });
      const p = await c.paciente({ nome: "Maria Souza", consentimentos: ["granted"] });
      const a = await c.consulta(p.id);
      assert.equal(horaSp(rel.iso()), "10:00");
      const r = await c.mudarStatus(a.id, "completed", "status");
      assert.equal(r.status, 200);
      const ps = c.pesquisasDa(a.id);
      assert.equal(ps.length, 1, "exatamente uma pesquisa ligada à consulta");
      assert.equal(ps[0].status, "agendada");
      assert.equal(horaSp(ps[0].agendada_para), "12:00");
      assert.equal(dataSp(ps[0].agendada_para), dataSp(rel.iso()), "mesmo dia");
    });

    await test("CA2 (NPS): consultas cancelada, falta (no-show) e só agendada não têm pesquisa nem mensagem de pesquisa, mesmo depois do tempo configurado", async () => {
      await c.conectarWhatsApp();
      const casos = [];
      for (const st of ["cancelled", "no_show", null]) {
        const p = await c.paciente({ nome: `Paciente ${st || "agendada"}` });
        const a = await c.consulta(p.id);
        if (st) assert.equal((await c.mudarStatus(a.id, st, "status")).status, 200);
        casos.push({ p, a });
      }
      // Paciente com consentimento revogado e outro sem evento: pesquisa criada, mas nunca enviada.
      const rev = await c.paciente({ nome: "Paciente revogado", consentimentos: ["granted", "revoked"] });
      const sem = await c.paciente({ nome: "Paciente sem evento", consentimentos: [] });
      const ar = await c.consulta(rev.id);
      const as = await c.consulta(sem.id);
      await c.mudarStatus(ar.id, "completed", "status");
      await c.mudarStatus(as.id, "completed", "status");
      rel.avancar({ horas: 2, minutos: 5 });
      await c.varrer();
      for (const { p, a } of casos) {
        assert.equal(c.pesquisasDa(a.id).length, 0, `sem pesquisa: ${p.name}`);
        assert.equal(c.mensagensNpsPara(p.phone).length, 0, `sem mensagem: ${p.name}`);
      }
      for (const a of [ar, as]) assert.notEqual(c.pesquisasDa(a.id)[0]?.status, "enviada");
      rel.definir("2026-12-17T13:00:00.000Z");
    });

    await test("CA3 (NPS): realizada → agendada → realizada continua com exatamente uma pesquisa ligada à consulta", async () => {
      const p = await c.paciente({ nome: "Carla Volta" });
      const a = await c.consulta(p.id);
      assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
      assert.equal(c.pesquisasDa(a.id).length, 1);
      assert.equal((await c.mudarStatus(a.id, "scheduled", "status")).status, 200);
      assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
      assert.equal((await c.mudarStatus(a.id, "scheduled", "patch")).status, 200);
      assert.equal((await c.mudarStatus(a.id, "completed", "patch")).status, 200);
      assert.equal(c.pesquisasDa(a.id).length, 1, "nenhuma segunda pesquisa");
    });

    await test("CA4 (NPS): com o NPS desligado, a recepção marca a consulta como realizada e nenhuma pesquisa é agendada", async () => {
      c.configurarNpsClinica({ ativo: 0 });
      const recepcao = await c.entrar("recepcao");
      assert.equal(recepcao.status, 200);
      const p = await c.paciente({ nome: "Davi Desligado" });
      const a = await c.consulta(p.id);
      const r = await c.mudarStatus(a.id, "completed", "status", recepcao.H);
      assert.equal(r.status, 200);
      assert.equal(c.pesquisasDa(a.id).length, 0);
      c.configurarNpsClinica({ ativo: 1 });
    });

    await test("CA5 (NPS): concluídas por PATCH /appointments/:id e por POST /fila/:id/finalizar, cada consulta tem exatamente uma pesquisa agendada 2 h depois", async () => {
      c.configurarNpsClinica({ ativo: 1, tempo: 120 });
      const p1 = await c.paciente({ nome: "Eva Patch" });
      const p2 = await c.paciente({ nome: "Fábio Fila" });
      const a1 = await c.consulta(p1.id);
      const a2 = await c.consulta(p2.id);
      const t0 = rel.iso();
      assert.equal((await c.mudarStatus(a1.id, "completed", "patch")).status, 200);
      assert.equal((await c.mudarStatus(a2.id, "completed", "fila")).status, 200);
      for (const a of [a1, a2]) {
        const ps = c.pesquisasDa(a.id);
        assert.equal(ps.length, 1);
        assert.equal(ps[0].status, "agendada");
        assert.equal(ps[0].concluida_em, t0);
        assert.equal(new Date(ps[0].agendada_para).getTime() - new Date(t0).getTime(), 2 * 3600_000);
      }
    });

    await test("CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde 200 como hoje, grava completed, last_visit_at, promove no CRM e dispara appointment.completed", async () => {
      const receptor = await servidorLocal();
      try {
        const w = await c.req("/api/admin/webhooks", "POST", { name: "Teste", url: `${receptor.url}/hook`, events: ["appointment.completed"] });
        assert.equal(w.status, 201, w.text.slice(0, 200));
        const p = await c.paciente({ nome: "Gil Falha" });
        const a = await c.consulta(p.id);
        const antes = c.db.prepare("SELECT stage, last_visit_at FROM patients WHERE id = ?").get(p.id);
        const restaurar = c.envio.configurarNps({ falharGancho: true });
        let r;
        try {
          r = await c.mudarStatus(a.id, "completed", "status");
        } finally {
          restaurar();
        }
        assert.equal(r.status, 200);
        assert.equal(r.json.appointment.status, "completed");
        const ap = c.db.prepare("SELECT status FROM appointments WHERE id = ?").get(a.id);
        assert.equal(ap.status, "completed");
        const depois = c.db.prepare("SELECT stage, last_visit_at FROM patients WHERE id = ?").get(p.id);
        assert.equal(depois.last_visit_at, c.db.prepare("SELECT starts_at FROM appointments WHERE id = ?").get(a.id).starts_at);
        assert.notEqual(depois.last_visit_at, antes.last_visit_at);
        assert.equal(depois.stage, "avaliado", "promovido no CRM");
        const chegou = await esperar(() => receptor.recebidos.some((x) => x.json?.event === "appointment.completed" && x.json?.data?.appointmentId === a.id));
        assert.ok(chegou, "webhook appointment.completed disparado");
        assert.equal(c.pesquisasDa(a.id).length, 0, "a pesquisa falhou, a rota não");
      } finally {
        await receptor.fechar();
      }
    });
  } finally {
    await c.fechar();
  }

  await test("CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar", async () => {
    const ref = prepararReferencia(ajuda.RAIZ);
    const rodar = async (raiz, forcarFalha) => {
      const { createApp } = await import(pathToFileURL(path.join(raiz, "server", "index.mjs")).href);
      const { openDatabase } = await import(pathToFileURL(path.join(raiz, "server", "db.mjs")).href);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-ca7-"));
      const db = openDatabase(":memory:");
      const { app } = createApp({ db, silent: true, whatsappDir: path.join(dir, "wa"), examesDir: path.join(dir, "ex"), midiaDir: path.join(dir, "mi") });
      const server = app.listen(0, "127.0.0.1");
      await new Promise((r) => server.once("listening", r));
      const base = `http://127.0.0.1:${server.address().port}`;
      const h = async (url, method = "GET", body, headers = {}) => {
        const res = await fetch(base + url, { method, headers: { "Content-Type": "application/json", ...headers }, ...(body ? { body: JSON.stringify(body) } : {}) });
        const text = await res.text();
        return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : null };
      };
      let restaurar = () => {};
      try {
        const login = await h("/api/auth/demo-login", "POST", {});
        const H = { Cookie: (login.headers.get("set-cookie") || "").split(";")[0] };
        const out = {};
        for (const [via, tel] of [["patch", "11955550001"], ["fila", "11955550002"]]) {
          const p = await h("/api/admin/patients", "POST", { name: `Paciente ${via}`, phone: tel }, H);
          await h(`/api/admin/patients/${p.json.patient.id}/consents`, "POST", { category: "communication_whatsapp", status: "granted" }, H);
          const a = await h("/api/admin/appointments", "POST", { professionalId: "prof_helena", serviceId: "srv_consulta_clinica", patientId: p.json.patient.id, startsAt: "2026-12-17T09:00:00-03:00", allowOverlap: true }, H);
          if (forcarFalha) {
            const env = await import(pathToFileURL(path.join(raiz, "server", "nps-envio.mjs")).href);
            restaurar = env.configurarNps({ falharGancho: true });
          }
          const r = via === "patch"
            ? await h(`/api/admin/appointments/${a.json.appointment.id}`, "PATCH", { status: "completed" }, H)
            : await h(`/api/admin/fila/${a.json.appointment.id}/finalizar`, "POST", { tipo: "liberar" }, H);
          restaurar();
          const ap = db.prepare("SELECT * FROM appointments WHERE id = ?").get(a.json.appointment.id);
          const pa = db.prepare("SELECT * FROM patients WHERE id = ?").get(p.json.patient.id);
          out[via] = { status: r.status, campos: caminhos(r.json), consulta: normalizar(ap), paciente: normalizar(pa), statusConsulta: ap.status };
        }
        return out;
      } finally {
        restaurar();
        await new Promise((r) => server.close(() => r()));
        db.close();
      }
    };
    const antes = await rodar(ref, false);
    const agora = await rodar(ajuda.RAIZ, true);
    for (const via of ["patch", "fila"]) {
      assert.equal(agora[via].status, antes[via].status, `${via}: código HTTP`);
      assert.deepEqual(agora[via].campos, antes[via].campos, `${via}: campos da resposta`);
      assert.deepEqual(agora[via].consulta, antes[via].consulta, `${via}: valores gravados na consulta`);
      assert.deepEqual(agora[via].paciente, antes[via].paciente, `${via}: valores gravados no paciente`);
      assert.equal(agora[via].statusConsulta, "completed");
    }
  });
}

/** Extrai o servidor do commit 54512f2 numa pasta temporária, com o node_modules do repositório. */
function prepararReferencia(raiz) {
  const dir = path.join(os.tmpdir(), `pulso-ref-${REF}`);
  if (!fs.existsSync(path.join(dir, "server", "index.mjs"))) {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const tar = execFileSync("git", ["-C", raiz, "archive", REF, "server", "package.json"], { maxBuffer: 64 * 1024 * 1024 });
    execFileSync("tar", ["-x", "-C", dir], { input: tar });
    fs.symlinkSync(path.join(raiz, "node_modules"), path.join(dir, "node_modules"));
  }
  return dir;
}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const ID = /^[a-z]{2,6}_[0-9a-f]{16}$/;
/** Instantes dentro de texto (históricos em JSON, como stage_history_json e desfecho_json). */
const ISO_EM_TEXTO = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})/g;
/** Gerados ao criar a consulta, aleatórios a cada execução mesmo no mesmo commit. */
const ALEATORIOS = new Set(["confirm_token", "triage_token", "pix_txid", "pix_payload"]);
/** Valores gravados sem o que muda a cada execução (ids gerados, tokens aleatórios e instantes). */
function normalizar(row) {
  const out = {};
  for (const [k, v] of Object.entries(row || {})) {
    if (ALEATORIOS.has(k) && v) out[k] = "<aleatorio>";
    else if (typeof v === "string" && ISO.test(v)) out[k] = "<instante>";
    else if (typeof v === "string" && ID.test(v)) out[k] = "<id>";
    else if (typeof v === "string") out[k] = v.replace(ISO_EM_TEXTO, "<instante>");
    else out[k] = v;
  }
  return out;
}
/** Caminhos dos campos da resposta (com o tipo), para comparar a forma. */
function caminhos(v, pre = "") {
  if (Array.isArray(v)) return [`${pre}:array`];
  if (v && typeof v === "object") return Object.keys(v).sort().flatMap((k) => caminhos(v[k], pre ? `${pre}.${k}` : k));
  return [`${pre}:${v === null ? "null" : typeof v}`];
}
