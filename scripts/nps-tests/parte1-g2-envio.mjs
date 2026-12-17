/**
 * Parte 1, grupo G1.2: envio pelo WhatsApp e não enviadas.
 * Unidade: RN4, RN6, RN43. Aceite (pelas rotas e pela varredura): CA8, CA11, CA12, CA13.
 */
import { prepararParte1 } from "./_parte1.mjs";

export default async function ({ test, assert, ajuda }) {
  const envio = await import("../../server/nps-envio.mjs");

  // ----------------------------- Unidade -----------------------------
  await test("RN43 (NPS): {paciente}, {profissional}, {clinica} e {link} viram nome do paciente, do profissional, da clínica e o link único", () => {
    const t = envio.montarMensagem("Oi {paciente}! {profissional} e {clinica} agradecem. {link} ({paciente})", {
      paciente: "Maria Souza",
      profissional: "Dr. Paulo",
      clinica: "Clínica Demo",
      link: "https://pulso.exemplo/n/abc",
    });
    assert.equal(t, "Oi Maria Souza! Dr. Paulo e Clínica Demo agradecem. https://pulso.exemplo/n/abc (Maria Souza)");
    assert.equal(envio.montarMensagem("{outra} {link}", { link: "L" }), "{outra} L");
    assert.equal(envio.linkDaPesquisa("https://pulso.exemplo/", "tok123"), "https://pulso.exemplo/n/tok123");
  });

  await test("RN6 (NPS): telefone válido tem 10 a 15 dígitos e é normalizado com 55; fora disso não há telefone válido", () => {
    assert.equal(envio.telefoneValido("(11) 98765-0001"), "5511987650001");
    assert.equal(envio.telefoneValido("5511987650001"), "5511987650001");
    assert.equal(envio.telefoneValido(""), null);
    assert.equal(envio.telefoneValido("12345"), null);
    assert.equal(envio.telefoneValido("1234567890123456"), null);
  });

  const relU = ajuda.criarRelogio("2026-12-17T13:00:00.000Z");
  const u = await prepararParte1(ajuda, { relogio: relU });
  try {
    await test("RN4 (NPS): consentimento é o último evento communication_whatsapp granted; revoked, declined ou sem evento não consentem", async () => {
      const casos = [
        [["granted"], true],
        [["granted", "revoked"], false],
        [["declined"], false],
        [[], false],
        [["revoked", "granted"], true],
      ];
      for (const [eventos, esperado] of casos) {
        const p = await u.paciente({ nome: `RN4 ${eventos.join("-") || "nada"}`, consentimentos: eventos });
        assert.equal(envio.temConsentimento(u.db, u.clinicId, p.id), esperado, eventos.join(","));
      }
    });

    await test("RN6 (NPS): sem telefone válido ou com WhatsApp desconectado, a pesquisa fica não enviada com o motivo e não é tentada de novo", async () => {
      const p1 = await u.paciente({ nome: "RN6 sem fone" });
      u.db.prepare("UPDATE patients SET phone = '' WHERE id = ?").run(p1.id);
      const p2 = await u.paciente({ nome: "RN6 desconectado" });
      const a1 = await u.consulta(p1.id);
      const a2 = await u.consulta(p2.id);
      await u.mudarStatus(a1.id, "completed");
      await u.mudarStatus(a2.id, "completed");
      relU.avancar({ horas: 2 });
      const r = await u.varrer();
      assert.equal(r.processadas, 2);
      const [s1] = u.pesquisasDa(a1.id);
      const [s2] = u.pesquisasDa(a2.id);
      assert.equal(s1.status, "nao_enviada");
      assert.equal(s1.motivo, "sem_telefone_valido");
      assert.equal(s2.status, "nao_enviada");
      assert.equal(s2.motivo, "whatsapp_desconectado");
      relU.avancar({ minutos: 1 });
      const r2 = await u.varrer();
      assert.equal(r2.processadas, 0, "nenhuma nova tentativa");
      assert.equal(u.pesquisasDa(a1.id)[0].status, "nao_enviada");
      assert.equal(u.pesquisasDa(a2.id)[0].status, "nao_enviada");
    });
  } finally {
    await u.fechar();
  }

  // ----------------------------- Aceite -----------------------------
  const rel = ajuda.criarRelogio("2026-12-17T13:00:00.000Z"); // 10:00 em America/Sao_Paulo
  const c = await prepararParte1(ajuda, { relogio: rel });
  try {
    await test("CA8 (NPS): às 12:00 a varredura envia: a pesquisa fica enviada e a mensagem gravada tem Maria Souza, Dr. Paulo, Clínica Demo e o endereço completo do link único", async () => {
      const texto = "Olá {paciente}, como foi com {profissional} na {clinica}? {link}";
      c.configurarNpsClinica({ ativo: 1, tempo: 120, texto, base: "https://pulso.clinicademo.com.br" });
      c.db.prepare("UPDATE clinics SET name = 'Clínica Demo' WHERE id = ?").run(c.clinicId);
      c.db.prepare("UPDATE professionals SET name = 'Dr. Paulo' WHERE id = 'prof_helena'").run();
      const gw = await c.conectarWhatsApp();
      const p = await c.paciente({ nome: "Maria Souza" });
      const a = await c.consulta(p.id);
      assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
      rel.definir("2026-12-17T15:00:00.000Z"); // 12:00
      await c.varrer();
      const [s] = c.pesquisasDa(a.id);
      assert.equal(s.status, "enviada");
      assert.equal(s.enviada_em, "2026-12-17T15:00:00.000Z");
      assert.ok(s.expira_em, "validade contada do envio");
      const msgs = c.mensagensNpsPara(p.phone);
      assert.equal(msgs.length, 1);
      const link = `https://pulso.clinicademo.com.br/n/${s.token}`;
      assert.equal(msgs[0].body, `Olá Maria Souza, como foi com Dr. Paulo na Clínica Demo? ${link}`);
      assert.equal(msgs[0].status, "sent");
      assert.equal(gw.recebidos.at(-1).json.text, msgs[0].body, "o texto que saiu pelo WhatsApp");
      assert.equal(gw.recebidos.at(-1).json.number, p.phone);
      assert.equal(s.wa_message_id, msgs[0].id);
    });

    await test("CA11 (NPS): só A (último evento granted) recebe; B (granted e revoked), C (declined) e D (sem evento) ficam não enviada com motivo sem consentimento", async () => {
      rel.definir("2026-12-17T13:00:00.000Z");
      c.configurarNpsClinica({ ativo: 1, tempo: 120 });
      const pac = {
        A: await c.paciente({ nome: "Paciente A", consentimentos: ["granted"] }),
        B: await c.paciente({ nome: "Paciente B", consentimentos: ["granted", "revoked"] }),
        C: await c.paciente({ nome: "Paciente C", consentimentos: ["declined"] }),
        D: await c.paciente({ nome: "Paciente D", consentimentos: [] }),
      };
      const ap = {};
      for (const k of Object.keys(pac)) {
        ap[k] = await c.consulta(pac[k].id);
        assert.equal((await c.mudarStatus(ap[k].id, "completed", "status")).status, 200);
        assert.equal(c.pesquisasDa(ap[k].id)[0].status, "agendada");
      }
      rel.avancar({ horas: 2 });
      await c.varrer();
      assert.equal(c.pesquisasDa(ap.A.id)[0].status, "enviada");
      assert.equal(c.mensagensNpsPara(pac.A.phone).length, 1);
      for (const k of ["B", "C", "D"]) {
        const [s] = c.pesquisasDa(ap[k].id);
        assert.equal(s.status, "nao_enviada", k);
        assert.equal(s.motivo, "sem_consentimento", k);
        assert.equal(c.mensagensNpsPara(pac[k].phone).length, 0, `${k} não recebe mensagem`);
      }
    });

    await test("CA12 (NPS): sem telefone cadastrado a pesquisa fica não enviada com motivo sem telefone válido; a recepção não vê o link nem ação de envio manual", async () => {
      rel.definir("2026-12-17T13:00:00.000Z");
      const antes = c.todasMensagensNps().length;
      const p = await c.paciente({ nome: "Sem Telefone" });
      c.db.prepare("UPDATE patients SET phone = '' WHERE id = ?").run(p.id);
      const a = await c.consulta(p.id);
      assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
      rel.avancar({ horas: 2 });
      await c.varrer();
      const [s] = c.pesquisasDa(a.id);
      assert.equal(s.status, "nao_enviada");
      assert.equal(s.motivo, "sem_telefone_valido");
      assert.equal(c.todasMensagensNps().length, antes, "nenhuma mensagem enviada");
      const recepcao = await c.entrar("recepcao");
      assert.equal(recepcao.status, 200);
      const secoes = ["/api/admin/fila", "/api/admin/appointments", "/api/admin/whatsapp/conversations", "/api/admin/patients", `/api/admin/patients/${p.id}`, "/api/admin/nps/detratores"];
      for (const url of secoes) {
        const r = await c.req(url, "GET", undefined, recepcao.H);
        assert.ok(!r.text.includes(s.token), `${url}: sem o token`);
        assert.ok(!r.text.includes(`/n/${s.token}`), `${url}: sem o link`);
        assert.ok(!/nps_survey|enviar_pesquisa|reenviar/i.test(r.text), `${url}: sem ação de envio manual`);
      }
      const rotas = c.app.router?.stack ? JSON.stringify(c.app.router.stack.map((l) => l.route?.path || l.regexp?.source || "")) : "";
      assert.ok(!/reenviar|enviar-pesquisa/.test(rotas), "sem rota de envio manual");
    });

    await test("CA13 (NPS): com o WhatsApp desconectado, nenhuma mensagem chega e a pesquisa fica não enviada com motivo WhatsApp desconectado", async () => {
      rel.definir("2026-12-17T13:00:00.000Z");
      await c.desconectarWhatsApp();
      const st = await c.req("/api/admin/whatsapp/status");
      assert.equal(st.json.status, "disconnected", "getStatus devolve desconectado");
      const enviadosAntes = c.gateway().recebidos.length;
      const p = await c.paciente({ nome: "Desconectado" });
      const a = await c.consulta(p.id);
      assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
      rel.avancar({ horas: 2 });
      await c.varrer();
      const [s] = c.pesquisasDa(a.id);
      assert.equal(s.status, "nao_enviada");
      assert.equal(s.motivo, "whatsapp_desconectado");
      assert.equal(c.mensagensNpsPara(p.phone).length, 0);
      assert.equal(c.gateway().recebidos.length, enviadosAntes, "nada saiu pelo gateway");
    });
  } finally {
    await c.fechar();
  }
}
