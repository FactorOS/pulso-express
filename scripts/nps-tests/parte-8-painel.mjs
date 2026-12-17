/**
 * Parte 8 do NPS: front do painel Satisfação (NPS), tela T1, e Comentários NPS (T7).
 * Aceite: cada critério monta o contexto no banco da aplicação, lê o painel pela rota API4 e
 * desenha a tela com o que a rota devolveu. Enquanto API4 não está nesta branch (é da parte 4 e
 * só chega na integração), a rota responde 404 e o teste desenha a tela com a resposta do contrato
 * de API4 montada a partir do mesmo contexto; com a rota presente, vale o que ela devolve.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

async function importarTela(RAIZ, arquivo) {
  const esbuild = await import("esbuild");
  const r = await esbuild.build({
    entryPoints: [path.join(RAIZ, arquivo)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    loader: { ".css": "empty" },
    external: ["react", "react-dom", "react/jsx-runtime", "lucide-react"],
    logLevel: "silent",
  });
  const pasta = path.join(RAIZ, "node_modules", ".cache", "nps-tests");
  fs.mkdirSync(pasta, { recursive: true });
  const saida = path.join(pasta, `parte8-${process.pid}-${crypto.randomUUID()}.mjs`);
  fs.writeFileSync(saida, r.outputFiles.find((f) => f.path.endsWith(".js"))?.text ?? r.outputFiles[0].text);
  try {
    return await import(saida);
  } finally {
    fs.rmSync(saida, { force: true });
  }
}

/** Limpa o NPS da clínica (os dados de exemplo podem ter criado pesquisas) e devolve o que a preparação usa. */
async function prepararClinica(ctx, H) {
  const c = await ctx.http("/api/admin/context", { headers: H });
  if (c.status !== 200) throw new Error(`contexto da gestão: ${c.status}`);
  const clinicId = c.json.clinic.id;
  const { db } = ctx;
  for (const t of ["nps_detractor_events", "nps_detractors", "nps_responses", "nps_surveys"]) {
    try {
      db.prepare(`DELETE FROM ${t} WHERE clinic_id = ?`).run(clinicId);
    } catch {
      /* histórico protegido: as pesquisas da preparação ficam fora do período dos dados de exemplo */
    }
  }
  const profissional = db.prepare("SELECT id FROM professionals WHERE clinic_id = ? LIMIT 1").get(clinicId);
  let paciente = db.prepare("SELECT id FROM patients WHERE clinic_id = ? LIMIT 1").get(clinicId);
  if (!paciente) {
    const id = crypto.randomUUID();
    db.prepare("INSERT INTO patients (id, clinic_id, name, phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(
      id, clinicId, "Mariana Alves", "5511999990000", ctx.relogio.iso(), ctx.relogio.iso(),
    );
    paciente = { id };
  }
  const servico = db.prepare("SELECT id FROM services WHERE clinic_id = ? LIMIT 1").get(clinicId);
  return { clinicId, profissionalId: profissional?.id ?? null, pacienteId: paciente.id, servicoId: servico?.id ?? null, contexto: c.json };
}

/** Uma consulta concluída com a pesquisa enviada no instante `quando` e, com `nota`, respondida no mesmo dia. */
function criarPesquisa(ctx, p, quando, nota, comentario = null) {
  const { db } = ctx;
  const agora = ctx.relogio.iso();
  const ap = crypto.randomUUID();
  const fim = new Date(new Date(quando).getTime() - 60 * 60 * 1000).toISOString();
  const ini = new Date(new Date(fim).getTime() - 45 * 60 * 1000).toISOString();
  db.prepare(
    `INSERT INTO appointments (id, clinic_id, patient_id, professional_id, service_id, starts_at, ends_at, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
  ).run(ap, p.clinicId, p.pacienteId, p.profissionalId, p.servicoId, ini, fim, agora, agora);
  const sv = crypto.randomUUID();
  const expira = new Date(new Date(quando).getTime() + 7 * 86400000).toISOString();
  db.prepare(
    `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status,
       concluida_em, agendada_para, enviada_em, expira_em, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(sv, p.clinicId, ap, p.pacienteId, p.profissionalId, p.servicoId, crypto.randomBytes(24).toString("base64url"),
    nota === null ? "enviada" : "respondida", fim, quando, quando, expira, fim);
  if (nota !== null) {
    const faixa = nota >= 9 ? "promotor" : nota >= 7 ? "neutro" : "detrator";
    const respondida = new Date(new Date(quando).getTime() + 30 * 60 * 1000).toISOString();
    db.prepare(
      `INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, professional_id, service_id, nota, faixa, comentario, respondida_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(crypto.randomUUID(), p.clinicId, sv, p.pacienteId, p.profissionalId, p.servicoId, nota, faixa, comentario, respondida);
  }
}

/** Resposta de API4 pelo contrato, para o contexto dado, quando a rota ainda não está na branch. */
function painelDoContrato({ notas, enviadas, vazio = false }) {
  const pro = notas.filter((n) => n >= 9).length;
  const neu = notas.filter((n) => n >= 7 && n <= 8).length;
  const det = notas.filter((n) => n <= 6).length;
  const r = notas.length;
  const valor = r ? Math.round(((pro - det) / r) * 100) : null;
  const pc = (x) => (r ? Math.round((x / r) * 1000) / 10 : 0);
  return {
    vazio,
    npsAtivo: true,
    periodo: { inicio: "", fim: "", anteriorInicio: "", anteriorFim: "" },
    nps: { valor, variacao: null, respostas: r, poucasRespostas: r > 0 && r < 10, classificacao: null },
    distribuicao: { promotores: pro, neutros: neu, detratores: det, pctPromotores: pc(pro), pctNeutros: pc(neu), pctDetratores: pc(det) },
    taxa: {
      enviadas,
      respondidas: r,
      pct: enviadas ? Math.round((r / enviadas) * 1000) / 10 : null,
      naoEnviadas: { total: 0, semConsentimento: 0, semTelefoneValido: 0, whatsappDesconectado: 0, falhaEnvio: 0 },
    },
    serie6Meses: [],
    porProfissional: [],
    comentarios: { totais: { todos: r, detratores: det, comComentario: 0 }, itens: [], proximo: null },
  };
}

async function lerPainel(ctx, H, query, contrato) {
  const r = await ctx.http(`/api/admin/nps/painel?${new URLSearchParams(query)}`, { headers: H });
  if (r.status === 200) return { painel: r.json, fonte: "API4" };
  if (r.status === 404) return { painel: contrato(), fonte: "contrato de API4 (rota da parte 4 ausente nesta branch)" };
  throw new Error(`API4 respondeu ${r.status}: ${r.text.slice(0, 200)}`);
}

export default async function ({ test, assert, ajuda }) {
  const { criarAppNps, criarRelogio, RAIZ } = ajuda;
  const React = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const tela = await importarTela(RAIZ, "src/pages/AdminNps.tsx");
  const lib = await importarTela(RAIZ, "src/lib/nps-painel.ts");

  const desenhar = (props) => renderToStaticMarkup(React.createElement(tela.PainelNpsVista, props));
  const texto = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const conteudo = (html, marca) => {
    const m = html.match(new RegExp(`data-nps="${marca}"[^>]*>([^<]*)<`));
    return m ? m[1].trim() : null;
  };
  const largura = (html, marca) => {
    const m = html.match(new RegExp(`data-nps="${marca}"[^>]*style="width:\\s*([0-9.]+)%`));
    return m ? Number(m[1]) : null;
  };

  await test("CA30 (R12; RN22, RN23, RN25): painel de 30 dias com 16 enviadas e 10 respondidas mostra NPS 60, 70/20/10% e taxa de 63% (10 de 16)", async () => {
    const relogio = criarRelogio("2026-12-17T15:00:00.000Z");
    const ctx = await criarAppNps({ relogio });
    try {
      const g = await ctx.entrar();
      assert.equal(g.status, 200, "login da gestão");
      const p = await prepararClinica(ctx, g.H);
      const notas = [10, 10, 10, 10, 9, 9, 9, 8, 7, 3];
      // 16 pesquisas enviadas nos últimos 30 dias, cada uma respondida no mesmo dia que foi enviada.
      for (let i = 0; i < 16; i++) {
        const quando = new Date(relogio.agora().getTime() - (2 + i) * 86400000).toISOString();
        criarPesquisa(ctx, p, quando, i < notas.length ? notas[i] : null, i === 0 ? "Atendimento no horário." : null);
      }
      const { painel, fonte } = await lerPainel(ctx, g.H, { periodo: "30" }, () => painelDoContrato({ notas, enviadas: 16 }));
      console.log(`    CA30: painel lido de ${fonte}`);
      const html = desenhar({ context: p.contexto, painel, estado: "sucesso", periodo: "30", profissional: "", servico: "", agora: relogio.agora() });

      assert.equal(conteudo(html, "valor"), "60", "o card de NPS mostra 60");
      assert.ok(!html.includes('data-nps="poucas-respostas"') && !texto(html).includes("poucas respostas"), "sem o aviso poucas respostas");
      assert.equal(conteudo(html, "pct-promotores"), "70%", "70% promotores");
      assert.equal(conteudo(html, "pct-neutros"), "20%", "20% neutros");
      assert.equal(conteudo(html, "pct-detratores"), "10%", "10% detratores");
      assert.equal(largura(html, "seg-promotor"), 70, "barra: 70% de promotores");
      assert.equal(largura(html, "seg-neutro"), 20, "barra: 20% de neutros");
      assert.equal(largura(html, "seg-detrator"), 10, "barra: 10% de detratores");
      assert.equal(conteudo(html, "taxa"), "63%", "a taxa de resposta mostra 63%");
      assert.ok(texto(html).includes("10 de 16 pesquisas enviadas"), "a taxa diz 10 de 16");
      assert.ok(texto(html).includes("Distribuição das 10 respostas"), "distribuição das 10 respostas");
      assert.ok(texto(html).includes("Zona de qualidade"), "60 é Zona de qualidade (D10)");
    } finally {
      await ctx.fechar();
    }
  });

  await test("T1-S02 (RN22, RN23; D10): NPS sem resposta aparece —, com 1 a 9 respostas leva o aviso poucas respostas, e a zona segue o D10", async () => {
    assert.equal(lib.textoNps(null), "—");
    assert.equal(lib.textoNps(0), "0");
    assert.equal(lib.textoNps(-20), "−20");
    assert.deepEqual([-100, 0, 1, 49, 50, 74, 75, 100].map(lib.classificar), [
      "critica", "critica", "aperfeicoamento", "aperfeicoamento", "qualidade", "qualidade", "excelencia", "excelencia",
    ]);
    const poucas = painelDoContrato({ notas: [10, 9, 3], enviadas: 5 });
    const html = desenhar({ context: null, painel: poucas, estado: "sucesso", periodo: "30", profissional: "", servico: "" });
    assert.ok(html.includes('data-nps="poucas-respostas"'), "3 respostas: aviso poucas respostas");
    const nenhuma = painelDoContrato({ notas: [], enviadas: 4 });
    const h2 = desenhar({ context: null, painel: nenhuma, estado: "sucesso", periodo: "30", profissional: "", servico: "" });
    assert.equal(conteudo(h2, "valor"), "—", "sem resposta: —, nunca 0");
    assert.equal(lib.textoVariacao(6, "mes:2026-12"), "+6 vs. mês anterior");
    assert.equal(lib.textoVariacao(-3, "30"), "−3 vs. período anterior");
    assert.equal(
      lib.textoNaoEnviadas({ total: 4, semConsentimento: 2, semTelefoneValido: 1, whatsappDesconectado: 1, falhaEnvio: 0 }),
      "Não enviadas: 4 (2 sem consentimento, 1 sem telefone válido, 1 WhatsApp desconectado)",
    );
  });

  await test("T1-S01 (D4): filtros Período, Profissional e Serviço, nessa ordem, com Últimos 30 dias por padrão", async () => {
    const html = desenhar({
      context: { professionals: [{ id: "p1", name: "Dra. Helena" }], services: [{ id: "s1", name: "Consulta" }] },
      painel: null, estado: "carregando", periodo: "30", profissional: "", servico: "", agora: new Date("2026-12-17T15:00:00Z"),
    });
    const t = texto(html);
    assert.ok(t.indexOf("Período") < t.indexOf("Profissional") && t.indexOf("Profissional") < t.indexOf("Serviço"));
    assert.match(html, /<option value="30" selected="">Últimos 30 dias<\/option>/);
    assert.ok(t.includes("Todos (1)"));
    assert.ok(t.includes("Satisfação (NPS)") && t.includes("Pesquisa enviada pelo WhatsApp depois de cada consulta realizada."));
    assert.deepEqual(lib.montarQuery("mes:2026-11", "p1", ""), { periodo: "mes", mes: "2026-11", profissional: "p1" });
  });
}
