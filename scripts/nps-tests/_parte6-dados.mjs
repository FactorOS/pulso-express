/**
 * Preparação dos testes da parte 6 (Raio-X e demo do NPS). As rotas que criam pesquisas,
 * respostas e itens de detrator (partes 1 e 2) não estão nesta branch; a preparação grava
 * direto nas tabelas da base comum (E2 a E5), com as mesmas regras do banco (CHECK e gatilhos).
 */
let seq = 0;

export function idsDaClinica(db, clinicId = "cli_helena") {
  const pacientes = db.prepare("SELECT id, name, phone FROM patients WHERE clinic_id = ? ORDER BY id").all(clinicId);
  const profissionais = db.prepare("SELECT id, name FROM professionals WHERE clinic_id = ? ORDER BY id").all(clinicId);
  const servicos = db.prepare("SELECT id, name FROM services WHERE clinic_id = ? ORDER BY sort_order, id").all(clinicId);
  return { clinicId, pacientes, profissionais, servicos };
}

/**
 * Cria consulta concluída, pesquisa respondida, resposta e (nota 0 a 6) item na fila.
 * `respondidaEm` em ISO; `status` do item (novo, contatado, resolvido); `entrouEm` padrão = respondidaEm.
 */
export function criarResposta(db, ids, { nota, respondidaEm, comentario = null, status = "novo", entrouEm, i = seq } = {}) {
  seq += 1;
  const n = `${process.pid}_${seq}`;
  const pac = ids.pacientes[i % ids.pacientes.length];
  const prof = ids.profissionais[i % ids.profissionais.length];
  const svc = ids.servicos[i % ids.servicos.length];
  const resp = new Date(respondidaEm);
  const consulta = new Date(resp.getTime() - 3 * 3600_000).toISOString();
  const fimConsulta = new Date(resp.getTime() - 2 * 3600_000).toISOString();
  const aptId = `apt_t6_${n}`;
  db.prepare(
    `INSERT INTO appointments (id, clinic_id, patient_id, professional_id, service_id, title, starts_at, ends_at, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
  ).run(aptId, ids.clinicId, pac.id, prof.id, svc.id, svc.name, consulta, fimConsulta, consulta, consulta);
  const surveyId = `nps_t6_${n}`;
  db.prepare(
    `INSERT INTO nps_surveys (id, clinic_id, appointment_id, patient_id, professional_id, service_id, token, status, concluida_em, agendada_para, enviada_em, expira_em, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'respondida', ?, ?, ?, ?, ?)`,
  ).run(surveyId, ids.clinicId, aptId, pac.id, prof.id, svc.id, `tok_t6_${n}`, fimConsulta, fimConsulta, fimConsulta, new Date(resp.getTime() + 7 * 86400_000).toISOString(), fimConsulta);
  const faixa = nota >= 9 ? "promotor" : nota >= 7 ? "neutro" : "detrator";
  const respId = `npr_t6_${n}`;
  db.prepare(
    `INSERT INTO nps_responses (id, clinic_id, survey_id, patient_id, professional_id, service_id, nota, faixa, opcoes_json, comentario, respondida_em)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?)`,
  ).run(respId, ids.clinicId, surveyId, pac.id, prof.id, svc.id, nota, faixa, comentario, resp.toISOString());
  let detId = null;
  if (nota <= 6) {
    detId = `npd_t6_${n}`;
    const entrou = entrouEm || resp.toISOString();
    db.prepare(
      `INSERT INTO nps_detractors (id, clinic_id, survey_id, response_id, patient_id, status, entrou_em, contatado_em, resolvido_em, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      detId,
      ids.clinicId,
      surveyId,
      respId,
      pac.id,
      status,
      entrou,
      status === "contatado" || status === "resolvido" ? entrou : null,
      status === "resolvido" ? entrou : null,
      entrou,
    );
  }
  return { aptId, surveyId, respId, detId, paciente: pac, profissional: prof, servico: svc };
}

/** Respostas de um mês: p promotores, n neutros e d detratores, no dia `dia` (ISO). */
export function criarMes(db, ids, dia, { p = 0, n = 0, d = 0, statusDetrator = "resolvido" } = {}) {
  const out = [];
  for (let k = 0; k < p; k += 1) out.push(criarResposta(db, ids, { nota: k % 2 ? 9 : 10, respondidaEm: dia, i: k }));
  for (let k = 0; k < n; k += 1) out.push(criarResposta(db, ids, { nota: k % 2 ? 7 : 8, respondidaEm: dia, i: k + 1 }));
  for (let k = 0; k < d; k += 1) out.push(criarResposta(db, ids, { nota: 3, respondidaEm: dia, status: statusDetrator, i: k + 2 }));
  return out;
}

/** Apaga os dados do NPS da clínica (para cada cenário começar do zero). */
export function limparNps(db, clinicId = "cli_helena") {
  db.prepare("DELETE FROM nps_detractor_events WHERE clinic_id = ?").run(clinicId);
  db.prepare("DELETE FROM nps_detractors WHERE clinic_id = ?").run(clinicId);
  db.prepare("DELETE FROM nps_responses WHERE clinic_id = ?").run(clinicId);
  db.prepare("DELETE FROM nps_surveys WHERE clinic_id = ?").run(clinicId);
  db.prepare("DELETE FROM appointments WHERE clinic_id = ? AND id LIKE 'apt_t6_%'").run(clinicId);
}
