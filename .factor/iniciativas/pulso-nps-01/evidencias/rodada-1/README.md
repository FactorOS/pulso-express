# Evidências da verificação · PULSO-NPS-01

Rodada 1 (primeira rodada) · pasta rodada-1

## Resumo

- **Data:** 2026-12-17
- **Iniciativa:** PULSO-NPS-01 (PULSO-NPS-01)
- **Casos executados:** 89
- **Aprovados:** 80
- **Reprovados:** 8
- **Bloqueados:** 1
- **Defeitos:** 11 (5 em aberto)
- **Aceite do PM:** Rejeitado

**Critério de aprovação:** Todos os casos de aceite aprovados e nenhum Defeito aberto de severidade média, alta ou crítica.

| Tipo | Total | Aprovados | Reprovados | Bloqueados |
|---|---:|---:|---:|---:|
| Critérios de aceite | 69 | 62 | 6 | 1 |
| Requisitos não funcionais | 4 | 4 | 0 | 0 |
| Regressão | 16 | 14 | 2 | 0 |

**Versão testada**

| Repositório | Branch | Commit | PR |
|---|---|---|---|
| pulso-express | factor/pulso-nps-01-202612170413 | `9761d5e2a3ca774b9ce18424867704484ce5d775` | #1 |

## Critérios de aceite

### CT1 · CA1 · Aprovado

**Requisito:** Existe exatamente uma pesquisa ligada a essa consulta, com status agendada e horário de envio 12:00 do mesmo dia.

- **Resultado:** Aprovado
- **História:** H15 · Como gestão, quero que a consulta marcada como realizada (por qualquer caminho que grava completed) crie a pesquisa e agende o envio, para medir a satisfação de cada consulta. Limite: o caso da consulta que sai de realizada antes do envio depende da falta F2.
- **Resultado esperado:** Existe exatamente uma pesquisa ligada a essa consulta, com status agendada e horário de envio 12:00 do mesmo dia.
- **Observado:** Na saída de npm run build &amp;&amp; npm test no commit 9761d5e2, o teste «CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status…» aparece em \[OK\]. O teste marca a consulta como completed por POST /status às 10:00 (America/Sao\_Paulo), com NPS ligado e tempo de 120 min, e confere exatamente uma linha em nps\_surveys, status agendada e agendada\_para 12:00 do mesmo dia.

**O que foi feito**

1. Rodar \`npm run build &amp;&amp; npm test\` uma vez no lote 1 e guardar a saída; teste \[FAIL\] é falha do produto, build ou suíte que não rodam é impedimento
2. No resumo \[OK\]/\[FAIL\], localizar o teste «CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste o cenário do critério: POST /api/admin/appointments/:id/status com status completed às 10:00 (America/Sao\_Paulo)
4. Conferir a consulta na tabela nps\_surveys: quantidade de pesquisas, status e agendada\_para

**Evidência (texto):** Comando, linha \[OK\] do teste CA1 na saída da suíte e o cenário do teste · [textos/CT1.txt](textos/CT1.txt)

```
Caso CT1 (CA1) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status tem exatamente uma pesquisa agendada para 12:00 do mesmo dia (21ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 81-93 (commit 9761d5e2) ==
  81      await test("CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status tem exatamente uma pesquisa agendada para 12:00 do mesmo dia", async () => {
  82        c.configurarNpsClinica({ ativo: 1, tempo: 120 });
  83        const p = await c.paciente({ nome: "Maria Souza", consentimentos: ["granted"] });
  84        const a = await c.consulta(p.id);
  85        assert.equal(horaSp(rel.iso()), "10:00");
  86        const r = await c.mudarStatus(a.id, "completed", "status");
  87        assert.equal(r.status, 200);
  88        const ps = c.pesquisasDa(a.id);
  89        assert.equal(ps.length, 1, "exatamente uma pesquisa ligada à consulta");
  90        assert.equal(ps[0].status, "agendada");
  91        assert.equal(horaSp(ps[0].agendada_para), "12:00");
  92        assert.equal(dataSp(ps[0].agendada_para), dataSp(rel.iso()), "mesmo dia");
  93      });
```

### CT2 · CA2 · Aprovado

**Requisito:** Nenhuma das três consultas tem pesquisa criada e nenhuma mensagem de pesquisa é gravada para esses pacientes.

- **Resultado:** Aprovado
- **História:** H15 · Como gestão, quero que a consulta marcada como realizada (por qualquer caminho que grava completed) crie a pesquisa e agende o envio, para medir a satisfação de cada consulta. Limite: o caso da consulta que sai de realizada antes do envio depende da falta F2.
- **Resultado esperado:** Nenhuma das três consultas tem pesquisa criada e nenhuma mensagem de pesquisa é gravada para esses pacientes.
- **Observado:** O teste «CA2 (NPS): consultas cancelada, falta (no-show) e só agendada…» aparece em \[OK\]. O teste grava cancelled, no\_show e mantém uma só agendada, avança o relógio 2 h 05 min, roda a varredura e confere 0 pesquisas em nps\_surveys e 0 mensagens de pesquisa para os três pacientes.

**O que foi feito**

1. Usar a saída da suíte do lote 1 (\`npm run build &amp;&amp; npm test\`); teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA2 (NPS): consultas cancelada, falta (no-show) e só agendada não têm pesquisa» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste que grava os três status e roda a varredura de envios depois do tempo configurado (2 h)
4. Conferir que nenhuma linha de nps\_surveys existe para as três consultas e que nenhuma mensagem de pesquisa foi gravada para esses pacientes

**Evidência (texto):** Comando, linha \[OK\] do teste CA2 na saída da suíte e o cenário do teste · [textos/CT2.txt](textos/CT2.txt)

```
Caso CT2 (CA2) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA2 (NPS): consultas cancelada, falta (no-show) e só agendada não têm pesquisa nem mensagem de pesquisa, mesmo depois do tempo configurado (93ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 95-119 (commit 9761d5e2) ==
  95      await test("CA2 (NPS): consultas cancelada, falta (no-show) e só agendada não têm pesquisa nem mensagem de pesquisa, mesmo depois do tempo configurado", async () => {
  96        await c.conectarWhatsApp();
  97        const casos = [];
  98        for (const st of ["cancelled", "no_show", null]) {
  99          const p = await c.paciente({ nome: `Paciente ${st || "agendada"}` });
 100          const a = await c.consulta(p.id);
 101          if (st) assert.equal((await c.mudarStatus(a.id, st, "status")).status, 200);
 102          casos.push({ p, a });
 103        }
 104        // Paciente com consentimento revogado e outro sem evento: pesquisa criada, mas nunca enviada.
 105        const rev = await c.paciente({ nome: "Paciente revogado", consentimentos: ["granted", "revoked"] });
 106        const sem = await c.paciente({ nome: "Paciente sem evento", consentimentos: [] });
 107        const ar = await c.consulta(rev.id);
 108        const as = await c.consulta(sem.id);
 109        await c.mudarStatus(ar.id, "completed", "status");
 110        await c.mudarStatus(as.id, "completed", "status");
 111        rel.avancar({ horas: 2, minutos: 5 });
 112        await c.varrer();
 113        for (const { p, a } of casos) {
 114          assert.equal(c.pesquisasDa(a.id).length, 0, `sem pesquisa: ${p.name}`);
 115          assert.equal(c.mensagensNpsPara(p.phone).length, 0, `sem mensagem: ${p.name}`);
 116        }
 117        for (const a of [ar, as]) assert.notEqual(c.pesquisasDa(a.id)[0]?.status, "enviada");
 118        rel.definir("2026-12-17T13:00:00.000Z");
 119      });
```

### CT3 · CA3 · Aprovado

**Requisito:** A consulta continua com exatamente uma pesquisa ligada a ela; nenhuma segunda pesquisa é criada.

- **Resultado:** Aprovado
- **História:** H15 · Como gestão, quero que a consulta marcada como realizada (por qualquer caminho que grava completed) crie a pesquisa e agende o envio, para medir a satisfação de cada consulta. Limite: o caso da consulta que sai de realizada antes do envio depende da falta F2.
- **Resultado esperado:** A consulta continua com exatamente uma pesquisa ligada a ela; nenhuma segunda pesquisa é criada.
- **Observado:** O teste «CA3 (NPS): realizada → agendada → realizada continua com exatamente uma pesquisa…» aparece em \[OK\]. O teste faz completed → scheduled → completed por POST /status e de novo por PATCH, e confere 1 linha em nps\_surveys para a consulta ao final.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA3 (NPS): realizada → agendada → realizada continua com exatamente uma pesquisa» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste a sequência de status: completed, depois agendada, depois completed de novo
4. Conferir a contagem de linhas de nps\_surveys da consulta após a volta

**Evidência (texto):** Comando, linha \[OK\] do teste CA3 na saída da suíte e o cenário do teste · [textos/CT3.txt](textos/CT3.txt)

```
Caso CT3 (CA3) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA3 (NPS): realizada → agendada → realizada continua com exatamente uma pesquisa ligada à consulta (25ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 121-131 (commit 9761d5e2) ==
 121      await test("CA3 (NPS): realizada → agendada → realizada continua com exatamente uma pesquisa ligada à consulta", async () => {
 122        const p = await c.paciente({ nome: "Carla Volta" });
 123        const a = await c.consulta(p.id);
 124        assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
 125        assert.equal(c.pesquisasDa(a.id).length, 1);
 126        assert.equal((await c.mudarStatus(a.id, "scheduled", "status")).status, 200);
 127        assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
 128        assert.equal((await c.mudarStatus(a.id, "scheduled", "patch")).status, 200);
 129        assert.equal((await c.mudarStatus(a.id, "completed", "patch")).status, 200);
 130        assert.equal(c.pesquisasDa(a.id).length, 1, "nenhuma segunda pesquisa");
 131      });
```

### CT4 · CA4 · Aprovado

**Requisito:** Nenhuma pesquisa é agendada para a consulta.

- **Resultado:** Aprovado
- **História:** H15 · Como gestão, quero que a consulta marcada como realizada (por qualquer caminho que grava completed) crie a pesquisa e agende o envio, para medir a satisfação de cada consulta. Limite: o caso da consulta que sai de realizada antes do envio depende da falta F2.
- **Resultado esperado:** Nenhuma pesquisa é agendada para a consulta.
- **Observado:** O teste «CA4 (NPS): com o NPS desligado, a recepção marca a consulta como realizada…» aparece em \[OK\]. Com o NPS desligado, o usuário recepcao marca a consulta como completed por POST /status (200) e nps\_surveys fica com 0 pesquisas para a consulta.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA4 (NPS): com o NPS desligado, a recepção marca a consulta como realizada» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste que a recepção marca a consulta como realizada (POST /status)
4. Conferir que nps\_surveys não tem pesquisa para a consulta

**Evidência (texto):** Comando, linha \[OK\] do teste CA4 na saída da suíte e o cenário do teste · [textos/CT4.txt](textos/CT4.txt)

```
Caso CT4 (CA4) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA4 (NPS): com o NPS desligado, a recepção marca a consulta como realizada e nenhuma pesquisa é agendada (331ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 133-143 (commit 9761d5e2) ==
 133      await test("CA4 (NPS): com o NPS desligado, a recepção marca a consulta como realizada e nenhuma pesquisa é agendada", async () => {
 134        c.configurarNpsClinica({ ativo: 0 });
 135        const recepcao = await c.entrar("recepcao");
 136        assert.equal(recepcao.status, 200);
 137        const p = await c.paciente({ nome: "Davi Desligado" });
 138        const a = await c.consulta(p.id);
 139        const r = await c.mudarStatus(a.id, "completed", "status", recepcao.H);
 140        assert.equal(r.status, 200);
 141        assert.equal(c.pesquisasDa(a.id).length, 0);
 142        c.configurarNpsClinica({ ativo: 1 });
 143      });
```

### CT5 · CA5 · Aprovado

**Requisito:** Cada uma das duas consultas tem exatamente uma pesquisa agendada para 2 h depois da conclusão.

- **Resultado:** Aprovado
- **História:** H15 · Como gestão, quero que a consulta marcada como realizada (por qualquer caminho que grava completed) crie a pesquisa e agende o envio, para medir a satisfação de cada consulta. Limite: o caso da consulta que sai de realizada antes do envio depende da falta F2.
- **Resultado esperado:** Cada uma das duas consultas tem exatamente uma pesquisa agendada para 2 h depois da conclusão.
- **Observado:** O teste «CA5 (NPS): concluídas por PATCH /appointments/:id e por POST /fila/:id/finalizar…» aparece em \[OK\]. Uma consulta concluída por PATCH e outra por POST /fila/:id/finalizar têm cada uma 1 pesquisa, status agendada, agendada\_para = conclusão + 2 h (7.200.000 ms).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA5 (NPS): concluídas por PATCH /appointments/:id e por POST /fila/:id/finalizar» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste que uma consulta é concluída por PATCH /api/admin/appointments/:id com status completed e a outra por POST /api/admin/fila/:id/finalizar
4. Conferir em nps\_surveys uma só pesquisa agendada por consulta, com agendada\_para igual à conclusão + 2 h

**Evidência (texto):** Comando, linha \[OK\] do teste CA5 na saída da suíte e o cenário do teste · [textos/CT5.txt](textos/CT5.txt)

```
Caso CT5 (CA5) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA5 (NPS): concluídas por PATCH /appointments/:id e por POST /fila/:id/finalizar, cada consulta tem exatamente uma pesquisa agendada 2 h depois (45ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 145-161 (commit 9761d5e2) ==
 145      await test("CA5 (NPS): concluídas por PATCH /appointments/:id e por POST /fila/:id/finalizar, cada consulta tem exatamente uma pesquisa agendada 2 h depois", async () => {
 146        c.configurarNpsClinica({ ativo: 1, tempo: 120 });
 147        const p1 = await c.paciente({ nome: "Eva Patch" });
 148        const p2 = await c.paciente({ nome: "Fábio Fila" });
 149        const a1 = await c.consulta(p1.id);
 150        const a2 = await c.consulta(p2.id);
 151        const t0 = rel.iso();
 152        assert.equal((await c.mudarStatus(a1.id, "completed", "patch")).status, 200);
 153        assert.equal((await c.mudarStatus(a2.id, "completed", "fila")).status, 200);
 154        for (const a of [a1, a2]) {
 155          const ps = c.pesquisasDa(a.id);
 156          assert.equal(ps.length, 1);
 157          assert.equal(ps[0].status, "agendada");
 158          assert.equal(ps[0].concluida_em, t0);
 159          assert.equal(new Date(ps[0].agendada_para).getTime() - new Date(t0).getTime(), 2 * 3600_000);
 160        }
 161      });
```

### CT6 · CA6 · Aprovado

**Requisito:** A rota responde com o mesmo código de sucesso de hoje; a consulta fica com status completed, patients.last\_visit\_at é atualizado, o paciente é promovido no CRM e o webhook appointment.completed é disparado.

- **Resultado:** Aprovado
- **História:** H16 · Como recepção, quero que marcar a consulta como realizada em POST /api/admin/appointments/:id/status continue gravando o status, last\_visit\_at, o CRM e o webhook appointment.completed, mesmo se a pesquisa falhar (preservar).
- **Resultado esperado:** A rota responde com o mesmo código de sucesso de hoje; a consulta fica com status completed, patients.last\_visit\_at é atualizado, o paciente é promovido no CRM e o webhook appointment.completed é disparado.
- **Observado:** O teste «CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde 200…» aparece em \[OK\]. Com configurarNps({ falharGancho: true }), POST /status responde 200 com appointment.status completed, a consulta fica completed, last\_visit\_at muda para o starts\_at da consulta, stage vira avaliado (CRM), o webhook appointment.completed chega ao receptor e nenhuma pesquisa é criada.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde…» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste a chamada POST /api/admin/appointments/:id/status com status completed e a falha forçada
4. Conferir o código HTTP e a resposta, status completed, patients.last\_visit\_at, a promoção no CRM e o webhook appointment.completed disparado

**Evidência (texto):** Comando, linha \[OK\] do teste CA6 na saída da suíte e o cenário do teste · [textos/CT6.txt](textos/CT6.txt)

```
Caso CT6 (CA6) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde 200 como hoje, grava completed, last_visit_at, promove no CRM e dispara appointment.completed (44ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 163-192 (commit 9761d5e2) ==
 163      await test("CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde 200 como hoje, grava completed, last_visit_at, promove no CRM e dispara appointment.completed", async () => {
 164        const receptor = await servidorLocal();
 165        try {
 166          const w = await c.req("/api/admin/webhooks", "POST", { name: "Teste", url: `${receptor.url}/hook`, events: ["appointment.completed"] });
 167          assert.equal(w.status, 201, w.text.slice(0, 200));
 168          const p = await c.paciente({ nome: "Gil Falha" });
 169          const a = await c.consulta(p.id);
 170          const antes = c.db.prepare("SELECT stage, last_visit_at FROM patients WHERE id = ?").get(p.id);
 171          const restaurar = c.envio.configurarNps({ falharGancho: true });
 172          let r;
 173          try {
 174            r = await c.mudarStatus(a.id, "completed", "status");
 175          } finally {
 176            restaurar();
 177          }
 178          assert.equal(r.status, 200);
 179          assert.equal(r.json.appointment.status, "completed");
 180          const ap = c.db.prepare("SELECT status FROM appointments WHERE id = ?").get(a.id);
 181          assert.equal(ap.status, "completed");
 182          const depois = c.db.prepare("SELECT stage, last_visit_at FROM patients WHERE id = ?").get(p.id);
 183          assert.equal(depois.last_visit_at, c.db.prepare("SELECT starts_at FROM appointments WHERE id = ?").get(a.id).starts_at);
 184          assert.notEqual(depois.last_visit_at, antes.last_visit_at);
 185          assert.equal(depois.stage, "avaliado", "promovido no CRM");
 186          const chegou = await esperar(() => receptor.recebidos.some((x) => x.json?.event === "appointment.completed" && x.json?.data?.appointmentId === a.id));
 187          assert.ok(chegou, "webhook appointment.completed disparado");
 188          assert.equal(c.pesquisasDa(a.id).length, 0, "a pesquisa falhou, a rota não");
 189        } finally {
 190          await receptor.fechar();
 191        }
 192      });
```

### CT7 · CA7 · Aprovado

**Requisito:** Nas duas rotas, a entrega devolve o mesmo código HTTP e os mesmos campos de resposta do commit 54512f2, e a consulta e o paciente ficam com os mesmos valores gravados, com status completed.

- **Resultado:** Aprovado
- **História:** H17 · Como equipe da clínica, quero que a edição do agendamento (PATCH /api/admin/appointments/:id) e o fechamento pela Fila (POST /api/admin/fila/:id/finalizar) continuem gravando completed com os efeitos de hoje, mesmo se a pesquisa falhar (preservar).
- **Resultado esperado:** Nas duas rotas, a entrega devolve o mesmo código HTTP e os mesmos campos de resposta do commit 54512f2, e a consulta e o paciente ficam com os mesmos valores gravados, com status completed.
- **Observado:** O teste «CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2…» aparece em \[OK\]. O teste sobe o servidor do commit 54512f2 (git archive em pasta temporária) e o da entrega com a criação da pesquisa forçada a falhar, conclui uma consulta por PATCH e outra por /fila/:id/finalizar e compara código HTTP, caminhos dos campos da resposta e valores normalizados gravados na consulta e no paciente: iguais, com status completed.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o…» de scripts/nps-tests/parte1-g1-criacao.mjs
3. Conferir no teste que uma consulta é concluída por PATCH /api/admin/appointments/:id com status completed e a outra por POST /api/admin/fila/:id/finalizar, nas duas versões
4. Comparar código HTTP, campos da resposta e valores gravados na consulta e no paciente, ignorando ids, tokens e instantes

**Evidência (texto):** Comando, linha \[OK\] do teste CA7 na saída da suíte e o cenário do teste (referência 54512f2 extraída por git archive) · [textos/CT7.txt](textos/CT7.txt)

```
Caso CT7 (CA7) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1509ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g1-criacao.mjs, linhas 197-250 (commit 9761d5e2) ==
 197    await test("CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar", async () => {
 198      const ref = prepararReferencia(ajuda.RAIZ);
 199      const rodar = async (raiz, forcarFalha) => {
 200        const { createApp } = await import(pathToFileURL(path.join(raiz, "server", "index.mjs")).href);
 201        const { openDatabase } = await import(pathToFileURL(path.join(raiz, "server", "db.mjs")).href);
 202        const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pulso-ca7-"));
 203        const db = openDatabase(":memory:");
 204        const { app } = createApp({ db, silent: true, whatsappDir: path.join(dir, "wa"), examesDir: path.join(dir, "ex"), midiaDir: path.join(dir, "mi") });
 205        const server = app.listen(0, "127.0.0.1");
 206        await new Promise((r) => server.once("listening", r));
 207        const base = `http://127.0.0.1:${server.address().port}`;
 208        const h = async (url, method = "GET", body, headers = {}) => {
 209          const res = await fetch(base + url, { method, headers: { "Content-Type": "application/json", ...headers }, ...(body ? { body: JSON.stringify(body) } : {}) });
 210          const text = await res.text();
 211          return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : null };
 212        };
 213        let restaurar = () => {};
 214        try {
 215          const login = await h("/api/auth/demo-login", "POST", {});
 216          const H = { Cookie: (login.headers.get("set-cookie") || "").split(";")[0] };
 217          const out = {};
 218          for (const [via, tel] of [["patch", "11955550001"], ["fila", "11955550002"]]) {
 219            const p = await h("/api/admin/patients", "POST", { name: `Paciente ${via}`, phone: tel }, H);
 220            await h(`/api/admin/patients/${p.json.patient.id}/consents`, "POST", { category: "communication_whatsapp", status: "granted" }, H);
 221            const a = await h("/api/admin/appointments", "POST", { professionalId: "prof_helena", serviceId: "srv_consulta_clinica", patientId: p.json.patient.id, startsAt: "2026-12-17T09:00:00-03:00", allowOverlap: true }, H);
 222            if (forcarFalha) {
 223              const env = await import(pathToFileURL(path.join(raiz, "server", "nps-envio.mjs")).href);
 224              restaurar = env.configurarNps({ falharGancho: true });
 225            }
 226            const r = via === "patch"
 227              ? await h(`/api/admin/appointments/${a.json.appointment.id}`, "PATCH", { status: "completed" }, H)
 228              : await h(`/api/admin/fila/${a.json.appointment.id}/finalizar`, "POST", { tipo: "liberar" }, H);
 229            restaurar();
 230            const ap = db.prepare("SELECT * FROM appointments WHERE id = ?").get(a.json.appointment.id);
 231            const pa = db.prepare("SELECT * FROM patients WHERE id = ?").get(p.json.patient.id);
 232            out[via] = { status: r.status, campos: caminhos(r.json), consulta: normalizar(ap), paciente: normalizar(pa), statusConsulta: ap.status };
 233          }
 234          return out;
 235        } finally {
 236          restaurar();
 237          await new Promise((r) => server.close(() => r()));
 238          db.close();
 239        }
 240      };
 241    
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT8 · CA8 · Aprovado

**Requisito:** A pesquisa muda para enviada e a mensagem gravada para o paciente tem os nomes Maria Souza, Dr. Paulo e Clínica Demo no lugar das variáveis e o endereço completo do link único da pesquisa no texto.

- **Resultado:** Aprovado
- **História:** H18 · Como gestão, quero que a pesquisa agendada seja enviada pelo WhatsApp da clínica na hora certa, com o link único no texto, fora da faixa das 21h às 8h e só a quem pode recebê-la, para o paciente responder.
- **Resultado esperado:** A pesquisa muda para enviada e a mensagem gravada para o paciente tem os nomes Maria Souza, Dr. Paulo e Clínica Demo no lugar das variáveis e o endereço completo do link único da pesquisa no texto.
- **Observado:** O teste «CA8 (NPS): às 12:00 a varredura envia…» aparece em \[OK\]. Às 12:00 a varredura deixa a pesquisa enviada (enviada\_em 15:00Z) e a mensagem gravada é exatamente «Olá Maria Souza, como foi com Dr. Paulo na Clínica Demo? https://pulso.clinicademo.com.br/n/\<token\>», status sent, igual ao texto que saiu pelo gateway.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA8 (NPS): às 12:00 a varredura envia…» de scripts/nps-tests/parte1-g2-envio.mjs, com o relógio em 12:00 e a varredura de envios rodando
3. Conferir o status da pesquisa e a mensagem gravada em wa\_messages (nomes no lugar das variáveis e endereço completo do link único)

**Evidência (texto):** Comando, linha \[OK\] do teste CA8 na saída da suíte e o cenário do teste · [textos/CT8.txt](textos/CT8.txt)

```
Caso CT8 (CA8) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA8 (NPS): às 12:00 a varredura envia: a pesquisa fica enviada e a mensagem gravada tem Maria Souza, Dr. Paulo, Clínica Demo e o endereço completo do link único (24ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g2-envio.mjs, linhas 79-102 (commit 9761d5e2) ==
  79      await test("CA8 (NPS): às 12:00 a varredura envia: a pesquisa fica enviada e a mensagem gravada tem Maria Souza, Dr. Paulo, Clínica Demo e o endereço completo do link único", async () => {
  80        const texto = "Olá {paciente}, como foi com {profissional} na {clinica}? {link}";
  81        c.configurarNpsClinica({ ativo: 1, tempo: 120, texto, base: "https://pulso.clinicademo.com.br" });
  82        c.db.prepare("UPDATE clinics SET name = 'Clínica Demo' WHERE id = ?").run(c.clinicId);
  83        c.db.prepare("UPDATE professionals SET name = 'Dr. Paulo' WHERE id = 'prof_helena'").run();
  84        const gw = await c.conectarWhatsApp();
  85        const p = await c.paciente({ nome: "Maria Souza" });
  86        const a = await c.consulta(p.id);
  87        assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
  88        rel.definir("2026-12-17T15:00:00.000Z"); // 12:00
  89        await c.varrer();
  90        const [s] = c.pesquisasDa(a.id);
  91        assert.equal(s.status, "enviada");
  92        assert.equal(s.enviada_em, "2026-12-17T15:00:00.000Z");
  93        assert.ok(s.expira_em, "validade contada do envio");
  94        const msgs = c.mensagensNpsPara(p.phone);
  95        assert.equal(msgs.length, 1);
  96        const link = `https://pulso.clinicademo.com.br/n/${s.token}`;
  97        assert.equal(msgs[0].body, `Olá Maria Souza, como foi com Dr. Paulo na Clínica Demo? ${link}`);
  98        assert.equal(msgs[0].status, "sent");
  99        assert.equal(gw.recebidos.at(-1).json.text, msgs[0].body, "o texto que saiu pelo WhatsApp");
 100        assert.equal(gw.recebidos.at(-1).json.number, p.phone);
 101        assert.equal(s.wa_message_id, msgs[0].id);
 102      });
```

### CT9 · CA9 · Aprovado

**Requisito:** Nenhuma mensagem de pesquisa é enviada entre 21:00 e 07:59; as duas pesquisas passam a enviadas às 08:00.

- **Resultado:** Aprovado
- **História:** H18 · Como gestão, quero que a pesquisa agendada seja enviada pelo WhatsApp da clínica na hora certa, com o link único no texto, fora da faixa das 21h às 8h e só a quem pode recebê-la, para o paciente responder.
- **Resultado esperado:** Nenhuma mensagem de pesquisa é enviada entre 21:00 e 07:59; as duas pesquisas passam a enviadas às 08:00.
- **Observado:** O teste «CA9 (NPS): de 21:00 a 08:05, nenhuma mensagem de pesquisa sai…» aparece em \[OK\]. Com envios calculados para 21:30 e 07:30 do dia seguinte, o relógio avança minuto a minuto de 21:00 a 08:05 com a varredura: 0 mensagens entre 21:00 e 07:59 e as duas pesquisas passam a enviadas às 08:00 (enviada\_em 08:00).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA9 (NPS): de 21:00 a 08:05, nenhuma mensagem de pesquisa sai…» de scripts/nps-tests/parte1-g3-prazos.mjs; o relógio do teste avança de 21:00 até 08:05 do dia seguinte com a varredura rodando
3. Conferir as mensagens gravadas entre 21:00 e 07:59 e o horário em que cada pesquisa passa a enviada

**Evidência (texto):** Comando, linha \[OK\] do teste CA9 na saída da suíte e o cenário do teste · [textos/CT9.txt](textos/CT9.txt)

```
Caso CT9 (CA9) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA9 (NPS): de 21:00 a 08:05, nenhuma mensagem de pesquisa sai entre 21:00 e 07:59; as pesquisas de 21:30 e de 07:30 passam a enviadas às 08:00 (954ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g3-prazos.mjs, linhas 67-104 (commit 9761d5e2) ==
  67    await test("CA9 (NPS): de 21:00 a 08:05, nenhuma mensagem de pesquisa sai entre 21:00 e 07:59; as pesquisas de 21:30 e de 07:30 passam a enviadas às 08:00", async () => {
  68      const rel = ajuda.criarRelogio("2026-12-17T10:30:00.000Z"); // 07:30 em America/Sao_Paulo
  69      const c = await prepararParte1(ajuda, { relogio: rel });
  70      try {
  71        await c.conectarWhatsApp();
  72        // Envio calculado para 07:30 do dia seguinte: concluída às 07:30 com tempo de 24 h.
  73        c.configurarNpsClinica({ ativo: 1, tempo: 1440 });
  74        const pb = await c.paciente({ nome: "Paciente 0730" });
  75        const ab = await c.consulta(pb.id, { hora: "07:00" });
  76        assert.equal((await c.mudarStatus(ab.id, "completed", "status")).status, 200);
  77        // Envio calculado para 21:30: concluída às 19:30 com tempo de 2 h.
  78        rel.definir("2026-12-17T22:30:00.000Z"); // 19:30
  79        c.configurarNpsClinica({ ativo: 1, tempo: 120 });
  80        const pa = await c.paciente({ nome: "Paciente 2130" });
  81        const aa = await c.consulta(pa.id, { hora: "19:00" });
  82        assert.equal((await c.mudarStatus(aa.id, "completed", "status")).status, 200);
  83        const sa = c.pesquisasDa(aa.id)[0];
  84        const sb = c.pesquisasDa(ab.id)[0];
  85        assert.equal(new Date(sa.concluida_em).getTime() + 120 * 60_000, new Date("2026-12-18T00:30:00.000Z").getTime(), "calculado 21:30");
  86        assert.equal(new Date(sb.concluida_em).getTime() + 1440 * 60_000, new Date("2026-12-18T10:30:00.000Z").getTime(), "calculado 07:30");
  87        rel.definir("2026-12-18T00:00:00.000Z"); // 21:00
  88        const fim = new Date("2026-12-18T11:05:00.000Z").getTime(); // 08:05
  89        let enviadasAs = null;
  90        while (rel.agora().getTime() <= fim) {
  91          await c.varrer();
  92          const hora = horaSp(rel.iso());
  93          const msgs = c.mensagensNpsPara(pa.phone).length + c.mensagensNpsPara(pb.phone).length;
  94          if (hora >= "21:00" || hora < "08:00") assert.equal(msgs, 0, `nenhuma mensagem às ${hora}`);
  95          if (enviadasAs === null && c.pesquisasDa(aa.id)[0].status === "enviada" && c.pesquisasDa(ab.id)[0].status === "enviada") enviadasAs = hora;
  96          rel.avancar({ minutos: 1 });
  97        }
  98        assert.equal(enviadasAs, "08:00", "as duas passam a enviadas às 08:00");
  99        assert.equal(horaSp(c.pesquisasDa(aa.id)[0].enviada_em), "08:00");
 100        assert.equal(horaSp(c.pesquisasDa(ab.id)[0].enviada_em), "08:00");
 101      } finally {
 102        await c.fechar();
 103      }
 104    });
```

### CT10 · CA10 · Aprovado

**Requisito:** Nenhuma mensagem de pesquisa é enviada ao paciente A e a nova pesquisa dele não fica enviada; a pesquisa do paciente B muda para enviada.

- **Resultado:** Aprovado
- **História:** H18 · Como gestão, quero que a pesquisa agendada seja enviada pelo WhatsApp da clínica na hora certa, com o link único no texto, fora da faixa das 21h às 8h e só a quem pode recebê-la, para o paciente responder.
- **Resultado esperado:** Nenhuma mensagem de pesquisa é enviada ao paciente A e a nova pesquisa dele não fica enviada; a pesquisa do paciente B muda para enviada.
- **Observado:** O teste «CA10 (NPS): com intervalo de 90 dias, A (recebeu há 30 dias) não recebe…» aparece em \[OK\]. Com intervalo de 90 dias, A (pesquisa enviada há 30 dias) não recebe mensagem nova e a nova pesquisa fica cancelada com motivo intervalo (não enviada); a nova pesquisa de B (última há 120 dias) fica enviada.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA10 (NPS): com intervalo de 90 dias, A (recebeu há 30 dias) não recebe e B…» de scripts/nps-tests/parte1-g3-prazos.mjs; a hora de envio das duas novas pesquisas chega e a varredura roda
3. Conferir mensagens gravadas e status de cada nova pesquisa (A e B)

**Evidência (texto):** Comando, linha \[OK\] do teste CA10 na saída da suíte e o cenário do teste · [textos/CT10.txt](textos/CT10.txt)

```
Caso CT10 (CA10) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA10 (NPS): com intervalo de 90 dias, A (recebeu há 30 dias) não recebe e a nova pesquisa não fica enviada; B (recebeu há 120 dias) passa a enviada (786ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g3-prazos.mjs, linhas 106-141 (commit 9761d5e2) ==
 106    await test("CA10 (NPS): com intervalo de 90 dias, A (recebeu há 30 dias) não recebe e a nova pesquisa não fica enviada; B (recebeu há 120 dias) passa a enviada", async () => {
 107      const rel = ajuda.criarRelogio("2026-08-19T13:00:00.000Z"); // 120 dias antes de 17/12, 10:00
 108      const c = await prepararParte1(ajuda, { relogio: rel, nps: { intervalo: 90, tempo: 120 } });
 109      try {
 110        await c.conectarWhatsApp();
 111        const A = await c.paciente({ nome: "Paciente A" });
 112        const B = await c.paciente({ nome: "Paciente B" });
 113        const b1 = await c.consulta(B.id);
 114        await c.mudarStatus(b1.id, "completed");
 115        rel.avancar({ horas: 2 });
 116        await c.varrer();
 117        assert.equal(c.pesquisasDa(b1.id)[0].status, "enviada", "B recebeu há 120 dias");
 118        rel.definir("2026-11-17T13:00:00.000Z"); // 30 dias antes
 119        const a1 = await c.consulta(A.id);
 120        await c.mudarStatus(a1.id, "completed");
 121        rel.avancar({ horas: 2 });
 122        await c.varrer();
 123        assert.equal(c.pesquisasDa(a1.id)[0].status, "enviada", "A recebeu há 30 dias, não respondida");
 124        rel.definir("2026-12-17T13:00:00.000Z");
 125        const a2 = await c.consulta(A.id);
 126        const b2 = await c.consulta(B.id);
 127        await c.mudarStatus(a2.id, "completed");
 128        await c.mudarStatus(b2.id, "completed");
 129        const msgsA = c.mensagensNpsPara(A.phone).length;
 130        rel.avancar({ horas: 2 });
 131        await c.varrer();
 132        assert.equal(c.mensagensNpsPara(A.phone).length, msgsA, "nenhuma mensagem nova ao paciente A");
 133        const [sa] = c.pesquisasDa(a2.id);
 134        assert.notEqual(sa.status, "enviada");
 135        assert.equal(sa.status, "cancelada");
 136        assert.equal(sa.motivo, "intervalo");
 137        assert.equal(c.pesquisasDa(b2.id)[0].status, "enviada");
 138      } finally {
 139        await c.fechar();
 140      }
 141    });
```

### CT11 · CA11 · Aprovado

**Requisito:** Só a pesquisa de A muda para enviada; B, C e D não recebem mensagem e suas pesquisas ficam com status não enviada e motivo sem consentimento.

- **Resultado:** Aprovado
- **História:** H19 · Como gestão, quero que a pesquisa que não pode ser enviada fique com status não enviada e o motivo (sem consentimento, sem telefone válido, WhatsApp desconectado), sem envio manual pela recepção.
- **Resultado esperado:** Só a pesquisa de A muda para enviada; B, C e D não recebem mensagem e suas pesquisas ficam com status não enviada e motivo sem consentimento.
- **Observado:** O teste «CA11 (NPS): só A (último evento granted) recebe…» aparece em \[OK\]. Passadas 2 h, só a pesquisa de A fica enviada com 1 mensagem; B (granted e revoked), C (declined) e D (sem evento) ficam nao\_enviada com motivo sem\_consentimento e 0 mensagens.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA11 (NPS): só A (último evento granted) recebe; B, C e D…» de scripts/nps-tests/parte1-g2-envio.mjs; chega a hora de envio das quatro pesquisas
3. Conferir mensagens gravadas, status e motivo de cada uma

**Evidência (texto):** Comando, linha \[OK\] do teste CA11 na saída da suíte e o cenário do teste · [textos/CT11.txt](textos/CT11.txt)

```
Caso CT11 (CA11) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA11 (NPS): só A (último evento granted) recebe; B (granted e revoked), C (declined) e D (sem evento) ficam não enviada com motivo sem consentimento (67ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g2-envio.mjs, linhas 104-129 (commit 9761d5e2) ==
 104      await test("CA11 (NPS): só A (último evento granted) recebe; B (granted e revoked), C (declined) e D (sem evento) ficam não enviada com motivo sem consentimento", async () => {
 105        rel.definir("2026-12-17T13:00:00.000Z");
 106        c.configurarNpsClinica({ ativo: 1, tempo: 120 });
 107        const pac = {
 108          A: await c.paciente({ nome: "Paciente A", consentimentos: ["granted"] }),
 109          B: await c.paciente({ nome: "Paciente B", consentimentos: ["granted", "revoked"] }),
 110          C: await c.paciente({ nome: "Paciente C", consentimentos: ["declined"] }),
 111          D: await c.paciente({ nome: "Paciente D", consentimentos: [] }),
 112        };
 113        const ap = {};
 114        for (const k of Object.keys(pac)) {
 115          ap[k] = await c.consulta(pac[k].id);
 116          assert.equal((await c.mudarStatus(ap[k].id, "completed", "status")).status, 200);
 117          assert.equal(c.pesquisasDa(ap[k].id)[0].status, "agendada");
 118        }
 119        rel.avancar({ horas: 2 });
 120        await c.varrer();
 121        assert.equal(c.pesquisasDa(ap.A.id)[0].status, "enviada");
 122        assert.equal(c.mensagensNpsPara(pac.A.phone).length, 1);
 123        for (const k of ["B", "C", "D"]) {
 124          const [s] = c.pesquisasDa(ap[k].id);
 125          assert.equal(s.status, "nao_enviada", k);
 126          assert.equal(s.motivo, "sem_consentimento", k);
 127          assert.equal(c.mensagensNpsPara(pac[k].phone).length, 0, `${k} não recebe mensagem`);
 128        }
 129      });
```

### CT12 · CA12 · Aprovado

**Requisito:** Nenhuma mensagem é enviada; a pesquisa fica com status não enviada e motivo sem telefone válido; em nenhuma dessas telas aparece o link da pesquisa ou uma ação para enviá-la à mão.

- **Resultado:** Aprovado
- **História:** H19 · Como gestão, quero que a pesquisa que não pode ser enviada fique com status não enviada e o motivo (sem consentimento, sem telefone válido, WhatsApp desconectado), sem envio manual pela recepção.
- **Resultado esperado:** Nenhuma mensagem é enviada; a pesquisa fica com status não enviada e motivo sem telefone válido; em nenhuma dessas telas aparece o link da pesquisa ou uma ação para enviá-la à mão.
- **Observado:** O teste «CA12 (NPS): sem telefone cadastrado a pesquisa fica não enviada com motivo sem telefone válido…» aparece em \[OK\]. Sem telefone, a pesquisa fica nao\_enviada com motivo sem\_telefone\_valido e nenhuma mensagem sai; logado como recepcao, as respostas de /api/admin/fila, /appointments, /whatsapp/conversations, /patients, /patients/:id e /nps/detratores não contêm o token, o link /n/\<token\> nem ação de envio manual, e não há rota de reenvio.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA12 (NPS): sem telefone cadastrado a pesquisa fica não enviada com motivo…» de scripts/nps-tests/parte1-g2-envio.mjs; chega a hora de envio
3. Conferir mensagens gravadas, status e motivo da pesquisa
4. Conferir nas respostas das rotas da recepção (atendimentos, agenda, conversas, pacientes e aba Detratores) que não há o link da pesquisa nem ação para enviá-la à mão

**Evidência (texto):** Comando, linha \[OK\] do teste CA12 na saída da suíte e o cenário do teste · [textos/CT12.txt](textos/CT12.txt)

```
Caso CT12 (CA12) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA12 (NPS): sem telefone cadastrado a pesquisa fica não enviada com motivo sem telefone válido; a recepção não vê o link nem ação de envio manual (336ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g2-envio.mjs, linhas 131-155 (commit 9761d5e2) ==
 131      await test("CA12 (NPS): sem telefone cadastrado a pesquisa fica não enviada com motivo sem telefone válido; a recepção não vê o link nem ação de envio manual", async () => {
 132        rel.definir("2026-12-17T13:00:00.000Z");
 133        const antes = c.todasMensagensNps().length;
 134        const p = await c.paciente({ nome: "Sem Telefone" });
 135        c.db.prepare("UPDATE patients SET phone = '' WHERE id = ?").run(p.id);
 136        const a = await c.consulta(p.id);
 137        assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
 138        rel.avancar({ horas: 2 });
 139        await c.varrer();
 140        const [s] = c.pesquisasDa(a.id);
 141        assert.equal(s.status, "nao_enviada");
 142        assert.equal(s.motivo, "sem_telefone_valido");
 143        assert.equal(c.todasMensagensNps().length, antes, "nenhuma mensagem enviada");
 144        const recepcao = await c.entrar("recepcao");
 145        assert.equal(recepcao.status, 200);
 146        const secoes = ["/api/admin/fila", "/api/admin/appointments", "/api/admin/whatsapp/conversations", "/api/admin/patients", `/api/admin/patients/${p.id}`, "/api/admin/nps/detratores"];
 147        for (const url of secoes) {
 148          const r = await c.req(url, "GET", undefined, recepcao.H);
 149          assert.ok(!r.text.includes(s.token), `${url}: sem o token`);
 150          assert.ok(!r.text.includes(`/n/${s.token}`), `${url}: sem o link`);
 151          assert.ok(!/nps_survey|enviar_pesquisa|reenviar/i.test(r.text), `${url}: sem ação de envio manual`);
 152        }
 153        const rotas = c.app.router?.stack ? JSON.stringify(c.app.router.stack.map((l) => l.route?.path || l.regexp?.source || "")) : "";
 154        assert.ok(!/reenviar|enviar-pesquisa/.test(rotas), "sem rota de envio manual");
 155      });
```

### CT13 · CA13 · Aprovado

**Requisito:** Nenhuma mensagem chega ao paciente e a pesquisa fica com status não enviada e motivo WhatsApp desconectado.

- **Resultado:** Aprovado
- **História:** H19 · Como gestão, quero que a pesquisa que não pode ser enviada fique com status não enviada e o motivo (sem consentimento, sem telefone válido, WhatsApp desconectado), sem envio manual pela recepção.
- **Resultado esperado:** Nenhuma mensagem chega ao paciente e a pesquisa fica com status não enviada e motivo WhatsApp desconectado.
- **Observado:** O teste «CA13 (NPS): com o WhatsApp desconectado, nenhuma mensagem chega…» aparece em \[OK\]. Com /api/admin/whatsapp/status devolvendo disconnected, passada a hora de envio a pesquisa fica nao\_enviada com motivo whatsapp\_desconectado, 0 mensagens para o paciente e nada sai pelo gateway.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA13 (NPS): com o WhatsApp desconectado, nenhuma mensagem chega…» de scripts/nps-tests/parte1-g2-envio.mjs; chega a hora de envio
3. Conferir mensagens gravadas, status e motivo da pesquisa

**Evidência (texto):** Comando, linha \[OK\] do teste CA13 na saída da suíte e o cenário do teste · [textos/CT13.txt](textos/CT13.txt)

```
Caso CT13 (CA13) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA13 (NPS): com o WhatsApp desconectado, nenhuma mensagem chega e a pesquisa fica não enviada com motivo WhatsApp desconectado (20ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte1-g2-envio.mjs, linhas 157-173 (commit 9761d5e2) ==
 157      await test("CA13 (NPS): com o WhatsApp desconectado, nenhuma mensagem chega e a pesquisa fica não enviada com motivo WhatsApp desconectado", async () => {
 158        rel.definir("2026-12-17T13:00:00.000Z");
 159        await c.desconectarWhatsApp();
 160        const st = await c.req("/api/admin/whatsapp/status");
 161        assert.equal(st.json.status, "disconnected", "getStatus devolve desconectado");
 162        const enviadosAntes = c.gateway().recebidos.length;
 163        const p = await c.paciente({ nome: "Desconectado" });
 164        const a = await c.consulta(p.id);
 165        assert.equal((await c.mudarStatus(a.id, "completed", "status")).status, 200);
 166        rel.avancar({ horas: 2 });
 167        await c.varrer();
 168        const [s] = c.pesquisasDa(a.id);
 169        assert.equal(s.status, "nao_enviada");
 170        assert.equal(s.motivo, "whatsapp_desconectado");
 171        assert.equal(c.mensagensNpsPara(p.phone).length, 0);
 172        assert.equal(c.gateway().recebidos.length, enviadosAntes, "nada saiu pelo gateway");
 173      });
```

### CT14 · CA14 · Aprovado

**Requisito:** As duas pesquisas ficam canceladas e nenhuma mensagem de pesquisa é enviada.

- **Resultado:** Aprovado
- **História:** H20 · Como gestão, quero que, ao desligar o NPS, os envios de pesquisa pendentes da clínica sejam cancelados, para nenhum paciente receber pesquisa depois disso.
- **Resultado esperado:** As duas pesquisas ficam canceladas e nenhuma mensagem de pesquisa é enviada.
- **Observado:** O teste «CA14: com duas pesquisas agendadas para daqui a 2 h, a gestão desliga e salva…» aparece em \[OK\]. Com duas pesquisas agendadas, PUT /api/admin/nps/configuracoes com ativo false responde 200; passadas 2 h 05 min e a varredura, as duas ficam canceladas, enviada\_em nulo, e a contagem de mensagens de saída não muda.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA14: com duas pesquisas agendadas para daqui a 2 h, a gestão desliga e salva…» de scripts/nps-tests/parte3-configuracoes.mjs; a gestão desliga o NPS (PUT /api/admin/nps/configuracoes) e o relógio passa da hora de envio das duas
3. Conferir status das duas pesquisas e as mensagens gravadas

**Evidência (texto):** Comando, linha \[OK\] do teste CA14 na saída da suíte e o cenário do teste · [textos/CT14.txt](textos/CT14.txt)

```
Caso CT14 (CA14) · reaproveitado da Fase 4
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA14: com duas pesquisas agendadas para daqui a 2 h, a gestão desliga e salva; passada a hora, as duas estão canceladas e nenhuma mensagem de pesquisa é enviada (751ms)

== Resumo da suite (contagem na saida) ==
[OK]: 201 · [FAIL]: 8

== Cenario do teste: scripts/nps-tests/parte3-configuracoes.mjs, linhas 236-256 (commit 9761d5e2) ==
 236    await test("CA14: com duas pesquisas agendadas para daqui a 2 h, a gestão desliga e salva; passada a hora, as duas estão canceladas e nenhuma mensagem de pesquisa é enviada", async () => {
 237      const relogio = criarRelogio("2026-12-17T13:00:00.000Z");
 238      const ctx = await criarAppNps({ relogio });
 239      try {
 240        const g = await ctx.entrar();
 241        assert.equal((await ctx.http(URL_CFG, { headers: g.H })).json.ativo, true, "NPS ligado");
 242        await agendarDuas(ctx, relogio);
 243        const msgsAntes = ctx.db.prepare("SELECT COUNT(*) AS n FROM wa_messages WHERE direction = 'out'").get().n;
 244        const r = await put(ctx, g.H, { ativo: false });
 245        assert.equal(r.status, 200, r.text);
 246        relogio.avancar({ horas: 2, minutos: 5 });
 247        const { varrerEnvios } = await import("../../server/nps-envio.mjs");
 248        await varrerEnvios(ctx.db, ctx.wa, relogio.agora());
 249        const linhas = ctx.db.prepare("SELECT status, enviada_em FROM nps_surveys WHERE id LIKE 'nps_p3_%'").all();
 250        assert.deepEqual(linhas.map((l) => l.status), ["cancelada", "cancelada"]);
 251        assert.ok(linhas.every((l) => l.enviada_em === null), "nenhuma enviada");
 252        assert.equal(ctx.db.prepare("SELECT COUNT(*) AS n FROM wa_messages WHERE direction = 'out'").get().n, msgsAntes, "nenhuma mensagem sai");
 253      } finally {
 254        await ctx.fechar();
 255      }
 256    });
```

### CT15 · CA15 · Reprovado

**Requisito:** A página abre sem pedir login, com Clínica Demo, Retorno e 17/12/2026 no cabeçalho, a pergunta "Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?" e 11 botões de 0 a 10, como em 02-pesquisa-paciente; cada seção T2-S01, T2-S02, T2-S03 e T2-S05 igual às linhas da Especificação e ao Material, dentro da tolerância (até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal); as marcas do protótipo não aparecem.

- **Resultado:** Reprovado
- **História:** H21 · Como paciente, quero abrir a pesquisa pelo link no celular, sem login, ver a clínica, o serviço e a data e dar a nota de 0 a 10 com teclado ou leitor de tela.
- **Resultado esperado:** A página abre sem pedir login, com Clínica Demo, Retorno e 17/12/2026 no cabeçalho, a pergunta "Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?" e 11 botões de 0 a 10, como em 02-pesquisa-paciente; cada seção T2-S01, T2-S02, T2-S03 e T2-S05 igual às linhas da Especificação e ao Material, dentro da tolerância (até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal); as marcas do protótipo não aparecem.
- **Observado:** Página abre em /n/\<token\> sem login (sem campo de senha); cabeçalho 'CD · Clínica Demo · Pesquisa rápida · leva 20 segundos'; linha 'Consulta de 17/12/2026 · Retorno'; pergunta 'Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?'; 11 botões 0 a 10 (0-5 na 1ª linha, 6-10 na 2ª); sem marcas do protótipo. Conferência visual (getComputedStyle): T2-S01 cabeçalho 0-77 px, selo 40x40 em x 20, nome 15 px peso 800, subtítulo correto; T2-S02 linha da consulta rgb(31,86,255) 13 px, pergunta 24 px Plus Jakarta Sans; T2-S03 grade de 6 colunas, botões 52x48 (Especificação 50x48, dentro de 4 px), legendas '0 · Nada provável' e '10 · Com certeza'; T2-S05 botão Enviar avaliação 350x54, rgb(31,86,255), raio 14 px. Diferença: o rodapé ('... expira em 7 dias.') tem cor computada rgb(76,86,107) (#4c566b) e 11 px, onde a Especificação escreve 12 px #7a8396 (rgb(122,131,150)): a cor difere 46 a 45 por canal, acima da tolerância de 8; o tamanho (1 px) fica dentro da tolerância. Captura comparada com o Material 02-pesquisa-paciente.png: mesma disposição de cabeçalho, pergunta, grade, botão e rodapé.
- **Defeitos:** DF2

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA15 (R5): o link abre sem login com Clínica Demo…» de scripts/nps-tests/parte-7-pesquisa.mjs
2. Abrir o link da mensagem no Chromium a 390 px, sem login; tirar print da página inteira
3. Ler o cabeçalho, a pergunta e contar os botões de nota
4. Conferir visualmente cada seção da Especificação: T2-S01 cabeçalho (faixa y 0 a 76, selo 40 x 40 em x 20, nome 15 px peso 800, subtítulo 'Pesquisa rápida · leva 20 segundos'), T2-S02 consulta e pergunta (linha azul #1f56ff 13 px, pergunta 24 px Plus Jakarta Sans), T2-S03 botões (grade de 6 colunas, 50 x 48 px, 0 a 5 na 1ª linha e 6 a 10 na 2ª, legenda 0 · Nada provável e 10 · Com certeza), T2-S05 botão Enviar avaliação (350 x 54, #1f56ff, raio 14 px) e rodapé 12 px #7a8396 com 'expira em 7 dias'
5. Ler com getComputedStyle cor, fonte, tamanho, peso e raio de cada elemento citado; medir posição e caixa por getBoundingClientRect; comparar com as linhas da Especificação e com o print do Material

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT15.txt](textos/CT15.txt)

```
Caso CT15 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA15 (R5): o link abre sem login com Clínica Demo, Retorno e 17/12/2026, a pergunta para Maria e 11 botões de 0 a 10 (426ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
GET http://127.0.0.1:4401/n/<token> sem sessão
Leitura da página: {"url":"/n/gT-dcdC734s5fPqqPS77GdU8","senha":false,"cabecalho":"CD\nClínica Demo\nPesquisa rápida · leva 20 segundos","consulta":"Consulta de 17/12/2026 · Retorno","pergunta":"Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?","botoes":["0","1","2","3","4","5","6","7","8","9","10"],"marcasPrototipo":false,"rodape":"Sua resposta vai só para a clínica. Este link vale para uma resposta e expira em 7 dias."}

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 27-50 ==
  27      await test("CA15 (R5): o link abre sem login com Clínica Demo, Retorno e 17/12/2026, a pergunta para Maria e 11 botões de 0 a 10", async () => {
  28        const { token } = prepararPesquisa(ctx.db, {
  29          clinica: "Clínica Demo",
  30          paciente: "Maria Souza",
  31          servico: "Retorno",
  32          consultaEm: "2026-12-17T12:00:00.000Z",
  33        });
  34        await abrirPesquisa(token);
  35        const t = await pagina.avaliar(`(() => ({
  36          url: location.pathname,
  37          cabecalho: document.querySelector('.pnps-cabecalho')?.innerText || '',
  38          consulta: document.querySelector('.pnps-consulta')?.innerText || '',
  39          pergunta: document.querySelector('h1')?.innerText || '',
  40          botoes: [...document.querySelectorAll('fieldset button')].map((b) => b.textContent.trim()),
  41          senha: !!document.querySelector('input[type=password]'),
  42        }))()`);
  43        assert.equal(t.url, `/n/${token}`, "continua na página da pesquisa, sem ir para o login");
  44        assert.equal(t.senha, false, "não pede login");
  45        assert.match(t.cabecalho, /Clínica Demo/);
  46        assert.match(t.consulta, /17\/12\/2026/);
  47        assert.match(t.consulta, /Retorno/);
  48        assert.equal(t.pergunta, "Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?");
  49        assert.deepEqual(t.botoes, ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  50      });
```

**Evidência (print):** Pesquisa aberta sem login a 390 px: cabeçalho Clínica Demo, consulta Retorno 17/12/2026, pergunta e 11 botões · [prints/CT15.png](prints/CT15.png)

![Pesquisa aberta sem login a 390 px: cabeçalho Clínica Demo, consulta Retorno 17/12/2026, pergunta e 11 botões](prints/CT15.png)

**Evidência (texto):** getComputedStyle e getBoundingClientRect das seções T2-S01, T2-S02, T2-S03 e T2-S05 · [textos/CT15-estilo.json](textos/CT15-estilo.json)

```
{
  "body": {
    "sel": "body",
    "texto": "",
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(237, 240, 245)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "none"
  },
  "pagina": {
    "sel": ".pnps-pagina",
    "texto": "",
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(245, 247, 251)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "none"
  },
  "cabecalho": {
    "sel": ".pnps-cabecalho",
    "texto": "",
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 77,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(255, 255, 255)",
    "border": "",
    "borderRadius": "0px",
    "padding": "18px 20px",
    "gap": "12px",
    "gridTemplateColumns": "none"
  },
  "selo": {
    "sel": ".pnps-selo",
    "texto": "CD",
    "x": 20,
    "y": 18,
    "w": 40,
    "h": 40,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "800",
    "fontSize": "14px",
    "color": "rgb(31, 86, 255)",
    "background": "rgb(233, 239, 255)",
    "border": "0px none rgb(31, 86, 255)",
    "borderRadius": "12px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "40px"
  },
  "nome": {
    "sel": ".pnps-clinica",
    "texto": "Clínica Demo",
    "x": 72,
    "y": 19,
    "w": 189,
    "h": 21,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "800",
    "fontSize": "15px",
    "color": "rgb(13, 20, 36)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "none"
  },
  "subtitulo": {
    "sel": ".pnps-subtitulo",
    "texto": "Pesquisa rápida · leva 20 segundos",
    "x": 72,
    "y": 40,
    "w": 189,
    "h": 17,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "12px",
    "color": "rgb(76, 86, 107)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(76, 86, 107)",
    "borderRadius": "0px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "none"
  },
  "consulta": {
    "sel": ".pnps-consulta",
    "texto": "Consulta de 17/12/2026 · Retorno",
    "x": 20,
    "y": 101,
    "w": 350,
    "h": 18,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "700",
    "fontSize": "13px",
    "color": "rgb(31, 86, 255)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(31, 86, 255)",
    "borderRadius": "0px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "none"
  },
  "pergunta": {
    "sel": ".pnps-pergunta",
    "texto": "Maria, de 0 a 10, quanto você recomendaria a clínica a um am",
    "x": 20,
    "y": 127,
    "w": 350,
    "h": 90,
    "fontFamily": "\"Plus Jakarta Sans Variable\", \"Plus Jakarta Sans\", \"Manrope Variable\", sans-serif",
    "fontWeight": "700",
    "fontSize": "24px",
    "color": "rgb(13, 20, 36)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "padding": "0px",
    "gap": "normal",
    "gridTemplateColumns": "none"
  },
  "grade": {
    "sel": "fieldset.pnps-notas > div, .pnps-grade",
    "texto": ""
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT16 · CA16 · Aprovado

**Requisito:** Os 11 botões recebem foco em ordem de 0 a 10; o leitor anuncia cada um com o número da nota no nome acessível; Enter seleciona a nota 8 e a pergunta seguinte aparece.

- **Resultado:** Aprovado
- **História:** H21 · Como paciente, quero abrir a pesquisa pelo link no celular, sem login, ver a clínica, o serviço e a data e dar a nota de 0 a 10 com teclado ou leitor de tela.
- **Resultado esperado:** Os 11 botões recebem foco em ordem de 0 a 10; o leitor anuncia cada um com o número da nota no nome acessível; Enter seleciona a nota 8 e a pergunta seguinte aparece.
- **Observado:** Só com Tab, o foco passou pelos 11 botões na ordem 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10; a árvore de acessibilidade do Chromium lista os 11 botões com nome 'Nota N de 10'; com o foco na nota 8 (Shift+Tab), Enter marcou só a nota 8 (aria-pressed) e apareceu a pergunta seguinte 'O que podemos melhorar?'.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA16 (R5, RNF4): só com Tab os 11 botões recebem foco…» de scripts/nps-tests/parte-7-pesquisa.mjs
3. Abrir o link da pesquisa a 390 px e percorrer a página só com Tab, anotando a ordem do foco e o nome acessível de cada um dos 11 botões na árvore de acessibilidade
4. No botão da nota 8 apertar Enter; tirar print da pergunta seguinte

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT16.txt](textos/CT16.txt)

```
Caso CT16 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA16 (R5, RNF4): só com Tab os 11 botões recebem foco de 0 a 10, cada um com o número no nome acessível, e Enter na nota 8 mostra a pergunta seguinte (381ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Recarga com tecla Enter: {"ordemFoco":["Nota 0 de 10","Nota 1 de 10","Nota 2 de 10","Nota 3 de 10","Nota 4 de 10","Nota 5 de 10","Nota 6 de 10","Nota 7 de 10","Nota 8 de 10","Nota 9 de 10","Nota 10 de 10"],"botoesArvoreAx":["Nota 0 de 10","Nota 1 de 10","Nota 2 de 10","Nota 3 de 10","Nota 4 de 10","Nota 5 de 10","Nota 6 de 10","Nota 7 de 10","Nota 8 de 10","Nota 9 de 10","Nota 10 de 10"],"focoAntesDaTecla":"Nota 8 de 10","depois":{"escolhidos":["8"],"seguinte":"O que podemos melhorar?"}}

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 52-82 ==
  52      await test("CA16 (R5, RNF4): só com Tab os 11 botões recebem foco de 0 a 10, cada um com o número no nome acessível, e Enter na nota 8 mostra a pergunta seguinte", async () => {
  53        const { token } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
  54        await abrirPesquisa(token);
  55        const ordem = [];
  56        for (let i = 0; i < 25 && ordem.length < 11; i++) {
  57          await pagina.tecla("Tab");
  58          const foco = await pagina.avaliar(`(() => {
  59            const el = document.activeElement;
  60            return el && el.closest('fieldset') && el.tagName === 'BUTTON' ? el.getAttribute('aria-label') : null;
  61          })()`);
  62          if (foco) ordem.push(foco);
  63        }
  64        assert.deepEqual(
  65          ordem,
  66          lib.NOTAS.map((n) => `Nota ${n} de 10`),
  67          "foco em ordem de 0 a 10",
  68        );
  69        const ax = await pagina.arvoreAcessibilidade();
  70        const botoesAx = ax.filter((n) => n.papel === "button" && /^Nota \d+ de 10$/.test(n.nome || ""));
  71        assert.equal(botoesAx.length, 11, "11 botões na árvore de acessibilidade");
  72        botoesAx.forEach((b, i) => assert.equal(b.nome, `Nota ${i} de 10`));
  73        const semTabindex = await pagina.avaliar(`[...document.querySelectorAll('fieldset button')].every((b) => b.type === 'button' && b.tabIndex === 0)`);
  74        assert.ok(semTabindex, "botões nativos type=button sem tabindex positivo");
  75        // volta o foco até a nota 8 e aciona com Enter
  76        await pagina.avaliar(`document.querySelector('[aria-label="Nota 8 de 10"]').focus()`);
  77        await pagina.tecla("Enter");
  78        await pagina.esperar(`document.querySelector('[aria-label="Nota 8 de 10"]').getAttribute('aria-pressed') === 'true'`, { oque: "nota 8 escolhida" });
  79        const escolhidos = await pagina.avaliar(`[...document.querySelectorAll('fieldset button[aria-pressed="true"]')].map((b) => b.textContent)`);
  80        assert.deepEqual(escolhidos, ["8"], "só a nota 8 fica escolhida");
  81        await pagina.esperar(`document.body.innerText.includes('O que podemos melhorar?')`, { oque: "pergunta seguinte da nota 8" });
  82      });
```

**Evidência (print):** Nota Nota 8 de 10 acionada com Enter só pelo teclado: pergunta seguinte visível · [prints/CT16.png](prints/CT16.png)

![Nota Nota 8 de 10 acionada com Enter só pelo teclado: pergunta seguinte visível](prints/CT16.png)

### CT17 · CA17 · Aprovado

**Requisito:** Os dois links são diferentes e nenhum contém algum dos ids conhecidos; o endereço com o caractere trocado mostra o estado link inválido, sem dados da pesquisa.

- **Resultado:** Aprovado
- **História:** H21 · Como paciente, quero abrir a pesquisa pelo link no celular, sem login, ver a clínica, o serviço e a data e dar a nota de 0 a 10 com teclado ou leitor de tela.
- **Resultado esperado:** Os dois links são diferentes e nenhum contém algum dos ids conhecidos; o endereço com o caractere trocado mostra o estado link inválido, sem dados da pesquisa.
- **Observado:** Os dois links (/n/\<token de 24 caracteres\>) são diferentes e nenhum contém os ids conhecidos da pesquisa, da consulta, do paciente, da clínica ou do profissional; com o último caractere do token trocado, a API responde 404 'Link inválido. Confira se o endereço está completo.' (SURVEY\_NOT\_FOUND) e a página mostra só 'Link inválido · Não encontramos uma pesquisa neste endereço...', sem dados da pesquisa.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA17 (RN10, API9): dois links diferentes, sem ids…» de scripts/nps-tests/parte-2-publico.mjs
3. Ler os dois links enviados e comparar entre si e com cada um dos ids conhecidos
4. Abrir um terceiro endereço igual a um dos links com um caractere do token trocado e conferir a resposta

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT17.txt](textos/CT17.txt)

```
Caso CT17 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA17 (RN10, API9): dois links diferentes, sem ids internos; um caractere trocado dá link inválido sem dados [PRD₀ R7] (365ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Links: http://127.0.0.1:4401/n/<token de 24> | http://127.0.0.1:4401/n/<token de 24> · tokens diferentes: true · tamanho 24/24
Ids conhecidos (pesquisa, consulta, paciente, clínica, profissional): ["nps_p7_248fc387","apt_p7_248fc387","pac_p7_248fc387","cli_helena","prof_helena","nps_p7_4f27c16e","apt_p7_4f27c16e","pac_p7_4f27c16e","cli_helena","prof_helena"]
Ids contidos em cada link: [[],[]]
GET /api/public/nps/<token A> -> 200 {"estado":"aberta","pacientePrimeiroNome":"Maria","clinica":"Clínica Demo","profissional":"Dra. Helena Vilar","servico":"Retorno","dataConsulta":"2026-12-17","horaConsulta":"09:00","validadeDias":7,"e
GET /api/public/nps/<token A com o último caractere trocado> -> 404 {"error":"Link inválido. Confira se o endereço está completo.","code":"SURVEY_NOT_FOUND"}
Página /n/<token trocado>: "!\nLink inválido\n\nNão encontramos uma pesquisa neste endereço. Confira se o link da mensagem foi aberto por inteiro."

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 78-99 ==
  78      await test("CA17 (RN10, API9): dois links diferentes, sem ids internos; um caractere trocado dá link inválido sem dados", async () => {
  79        const a = pesquisaEnviada(db, { relogio, clinicId });
  80        const b = pesquisaEnviada(db, { relogio, clinicId });
  81        assert.notEqual(a.link, b.link, "os dois links são diferentes");
  82        for (const p of [a, b]) {
  83          assert.match(p.token, /^[A-Za-z0-9_-]{24}$/);
  84          for (const id of [a.ap.id, a.ap.patient_id, a.ap.clinic_id, a.id, b.ap.id, b.ap.patient_id, b.id]) {
  85            assert.ok(!p.link.includes(id), `o link ${p.link} não contém o id ${id}`);
  86          }
  87        }
  88        const ok = await http(`/api/public/nps/${a.token}`);
  89        assert.equal(ok.status, 200);
  90        assert.equal(ok.json.estado, "aberta");
  91        const ruim = await http(`/api/public/nps/${trocarUm(a.token)}`);
  92        assert.equal(ruim.status, 404, "endereço com um caractere trocado");
  93        assert.equal(ruim.json.code, "SURVEY_NOT_FOUND", "estado link inválido");
  94        for (const campo of ["clinica", "pacientePrimeiroNome", "profissional", "servico", "opcoes", "dataConsulta"]) {
  95          assert.ok(!(campo in ruim.json), `link inválido sem ${campo}`);
  96        }
  97        const clinica = db.prepare("SELECT name FROM clinics WHERE id = ?").get(clinicId).name;
  98        assert.ok(!ruim.text.includes(clinica), "link inválido não mostra a clínica");
  99      });
```

### CT18 · CA18 · Aprovado

**Requisito:** Com nota 9 aparece "O que você mais gostou?"; com nota 5 aparece "O que podemos melhorar?"; as duas opções ficam marcadas ao mesmo tempo; o campo de comentário mostra o limite de 1.000 caracteres e o botão de enviar funciona com ele vazio.

- **Resultado:** Aprovado
- **História:** H22 · Como paciente, quero ver depois da nota a pergunta seguinte da minha faixa, com opções rápidas e comentário opcional, para explicar a nota.
- **Resultado esperado:** Com nota 9 aparece "O que você mais gostou?"; com nota 5 aparece "O que podemos melhorar?"; as duas opções ficam marcadas ao mesmo tempo; o campo de comentário mostra o limite de 1.000 caracteres e o botão de enviar funciona com ele vazio.
- **Observado:** Nota 9: aparece 'Que bom! O que você mais gostou?'; nota 5: 'O que podemos melhorar?'. Em cada uma, duas opções ficaram marcadas juntas (Pontualidade e Recepção; Tempo de espera e Preço), o comentário mostra '0/1.000' com maxlength 1000, e Enviar avaliação com o comentário vazio levou a 'Obrigado, Maria!'; no banco, as duas pesquisas ficaram respondidas (nota 9 promotor e nota 5 detrator) com as duas opções e sem comentário.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA18 (R6, RN21, RN14): nota 9 mostra…» de scripts/nps-tests/parte-7-pesquisa.mjs
3. Na primeira pesquisa escolher a nota 9, marcar duas opções rápidas, não escrever comentário; tirar print
4. Na segunda pesquisa escolher a nota 5, marcar duas opções rápidas, não escrever comentário; tirar print
5. Enviar cada uma com o comentário vazio

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT18.txt](textos/CT18.txt)

```
Caso CT18 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA18 (R6, RN21, RN14): nota 9 mostra "O que você mais gostou?", nota 5 "O que podemos melhorar?"; duas opções marcadas juntas; limite de 1.000 no comentário; envio com comentário vazio [PRD₀ R9] (824ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Nota 9: {"titulo":"Que bom! O que você mais gostou?","marcadas":["Pontualidade","Recepção"],"maxlength":1000,"contador":"Comentário (opcional)\n0/1.000","comentario":""} · após Enviar: "Obrigado, Maria!" · banco: {"survey":{"status":"respondida"},"respostas":[{"nota":9,"faixa":"promotor","opcoes_json":"[\"pontualidade\",\"recepcao\"]","tam":null,"comentario":null}]}
Nota 5: {"titulo":"O que podemos melhorar?","marcadas":["Tempo de espera","Preço"],"maxlength":1000,"contador":"Comentário (opcional)\n0/1.000","comentario":""} · após Enviar: "Obrigado, Maria!" · banco: {"survey":{"status":"respondida"},"respostas":[{"nota":5,"faixa":"detrator","opcoes_json":"[\"tempo_espera\",\"preco\"]","tam":null,"comentario":null}]}

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 84-112 ==
  84      await test("CA18 (R6, RN21, RN14): nota 9 mostra \"O que você mais gostou?\", nota 5 \"O que podemos melhorar?\"; duas opções marcadas juntas; limite de 1.000 no comentário; envio com comentário vazio", async () => {
  85        for (const [nota, pergunta] of [
  86          [9, "O que você mais gostou?"],
  87          [5, "O que podemos melhorar?"],
  88        ]) {
  89          const { token, surveyId } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
  90          await abrirPesquisa(token);
  91          await pagina.clicar(`[aria-label="Nota ${nota} de 10"]`);
  92          await pagina.esperar(`document.querySelector('.pnps-cartao-titulo')?.innerText.includes(${JSON.stringify(pergunta)})`, { oque: `pergunta da nota ${nota}` });
  93          await pagina.clicar(".pnps-opcao:nth-of-type(1)");
  94          await pagina.clicar(".pnps-opcao:nth-of-type(2)");
  95          const marcadas = await pagina.avaliar(`[...document.querySelectorAll('.pnps-opcao[aria-pressed="true"]')].length`);
  96          assert.equal(marcadas, 2, `nota ${nota}: as duas opções marcadas ao mesmo tempo`);
  97          const campo = await pagina.avaliar(`(() => {
  98            const t = document.querySelector('.pnps-comentario textarea');
  99            return { max: t.maxLength, valor: t.value, contador: document.querySelector('.pnps-contador').innerText };
 100          })()`);
 101          assert.equal(campo.max, 1000, "o campo aceita até 1.000 caracteres");
 102          assert.equal(campo.valor, "", "comentário vazio");
 103          assert.match(campo.contador, /1\.000/, "o campo mostra o limite de 1.000 caracteres");
 104          await pagina.clicar(".pnps-enviar");
 105          await pagina.esperar(`document.body.innerText.includes('Obrigado')`, { oque: `agradecimento após enviar a nota ${nota} sem comentário` });
 106          const r = ctx.db.prepare("SELECT nota, comentario, opcoes_json FROM nps_responses WHERE survey_id = ?").get(surveyId);
 107          assert.ok(r, "resposta gravada");
 108          assert.equal(r.nota, nota);
 109          assert.ok(!r.comentario, "sem comentário");
 110          assert.equal(JSON.parse(r.opcoes_json).length, 2, "as duas opções gravadas");
 111        }
 112      });
```

**Evidência (print):** Nota 9: pergunta da faixa, duas opções marcadas e comentário vazio com limite de 1.000 · [prints/CT18-nota9.png](prints/CT18-nota9.png)

![Nota 9: pergunta da faixa, duas opções marcadas e comentário vazio com limite de 1.000](prints/CT18-nota9.png)

**Evidência (print):** Nota 5: pergunta da faixa, duas opções marcadas e comentário vazio com limite de 1.000 · [prints/CT18-nota5.png](prints/CT18-nota5.png)

![Nota 5: pergunta da faixa, duas opções marcadas e comentário vazio com limite de 1.000](prints/CT18-nota5.png)

### CT19 · CA19 · Aprovado

**Requisito:** A pesquisa passa a respondida com nota 9, a opção pontualidade e o comentário "Ótimo atendimento" gravados, e a resposta aparece nos comentários do painel da gestão.

- **Resultado:** Aprovado
- **História:** H23 · Como paciente, quero enviar a resposta (nota, opções e comentário) e tê-la gravada fora do prontuário, com nota válida, comentário limitado e tratado contra injeção e limite de requisições na rota.
- **Resultado esperado:** A pesquisa passa a respondida com nota 9, a opção pontualidade e o comentário "Ótimo atendimento" gravados, e a resposta aparece nos comentários do painel da gestão.
- **Observado:** Nota 9 com Pontualidade e 'Ótimo atendimento' enviada pela página a 390 px levou ao agradecimento; no banco a pesquisa ficou respondida com nota 9 (promotor), opção pontualidade e comentário 'Ótimo atendimento'; no painel Satisfação (NPS) da gestão a 1280 px, a resposta aparece nos comentários recentes ('“Ótimo atendimento”').

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA19 (R7, RN17): nota 9 com pontualidade e…» de scripts/nps-tests/parte-7-pesquisa.mjs
3. Dar nota 9, marcar a opção pontualidade, escrever "Ótimo atendimento" e enviar; tirar print do agradecimento
4. Como gestão, abrir os comentários recentes do painel a 1280 px e tirar print; conferir a pesquisa gravada (nota, opção, comentário)

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT19.txt](textos/CT19.txt)

```
Caso CT19 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA19 (R7, RN17): nota 9 com pontualidade e "Ótimo atendimento" deixa a pesquisa respondida com tudo gravado e a resposta nos comentários do painel da gestão (437ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Banco depois do envio: {"survey":{"status":"respondida"},"respostas":[{"nota":9,"faixa":"promotor","opcoes_json":"[\"pontualidade\"]","tam":17,"comentario":"Ótimo atendimento"}]}
demo-login gestão: 200
Painel /admin/nps: comentário 'Ótimo atendimento' encontrado: true · item: "“Ótimo atendimento”"

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 114-140 ==
 114      await test("CA19 (R7, RN17): nota 9 com pontualidade e \"Ótimo atendimento\" deixa a pesquisa respondida com tudo gravado e a resposta nos comentários do painel da gestão", async () => {
 115        const { token, surveyId } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
 116        await abrirPesquisa(token);
 117        await pagina.clicar('[aria-label="Nota 9 de 10"]');
 118        await pagina.esperar(`[...document.querySelectorAll('.pnps-opcao')].some((b) => b.innerText === 'Pontualidade')`, { oque: "opção Pontualidade" });
 119        await pagina.avaliar(`[...document.querySelectorAll('.pnps-opcao')].find((b) => b.innerText === 'Pontualidade').click()`);
 120        await pagina.avaliar(`document.querySelector('.pnps-comentario textarea').focus()`);
 121        await pagina.digitar("Ótimo atendimento");
 122        await pagina.esperar(`document.querySelector('.pnps-contador').innerText.startsWith('17/')`, { oque: "contador com 17 caracteres" });
 123        await pagina.clicar(".pnps-enviar");
 124        await pagina.esperar(`document.body.innerText.includes('Obrigado')`, { oque: "agradecimento" });
 125        const s = ctx.db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(surveyId);
 126        assert.equal(s.status, "respondida", "pesquisa respondida");
 127        const r = ctx.db.prepare("SELECT id, nota, comentario, opcoes_json FROM nps_responses WHERE survey_id = ?").get(surveyId);
 128        assert.equal(r.nota, 9);
 129        assert.equal(r.comentario, "Ótimo atendimento");
 130        const pub = await ctx.http(`/api/public/nps/${token}`);
 131        const pontualidade = (pub.json?.opcoes?.promotor || []).find((o) => o.rotulo === "Pontualidade");
 132        assert.ok(pontualidade, "API9 traz a opção Pontualidade nas notas 9 e 10");
 133        assert.deepEqual(JSON.parse(r.opcoes_json), [pontualidade.codigo], "a opção pontualidade gravada");
 134        const gestao = await ctx.entrar();
 135        const c = await ctx.http("/api/admin/nps/comentarios?filtro=com_comentario", { headers: gestao.H });
 136        assert.equal(c.status, 200, "comentários do painel (API5) para a gestão");
 137        const item = (c.json?.itens || []).find((i) => i.id === r.id || i.comentario === "Ótimo atendimento");
 138        assert.ok(item, "a resposta aparece nos comentários do painel");
 139        assert.equal(item.nota, 9);
 140      });
```

**Evidência (print):** Agradecimento depois de enviar nota 9, Pontualidade e 'Ótimo atendimento' · [prints/CT19-agradecimento.png](prints/CT19-agradecimento.png)

![Agradecimento depois de enviar nota 9, Pontualidade e 'Ótimo atendimento'](prints/CT19-agradecimento.png)

**Evidência (print):** Painel Satisfação (NPS) da gestão a 1280 px, comentários recentes com a resposta · [prints/CT19-painel.png](prints/CT19-painel.png)

![Painel Satisfação (NPS) da gestão a 1280 px, comentários recentes com a resposta](prints/CT19-painel.png)

### CT20 · CA20 · Aprovado

**Requisito:** As quatro respostas são recusadas com erro de validação e a pesquisa continua não respondida, sem nota gravada.

- **Resultado:** Aprovado
- **História:** H23 · Como paciente, quero enviar a resposta (nota, opções e comentário) e tê-la gravada fora do prontuário, com nota válida, comentário limitado e tratado contra injeção e limite de requisições na rota.
- **Resultado esperado:** As quatro respostas são recusadas com erro de validação e a pesquisa continua não respondida, sem nota gravada.
- **Observado:** Os quatro POST /api/public/nps/\<token\>/resposta (sem nota, nota 11, nota −1, nota 7.5) voltaram 400 'Escolha uma nota de 0 a 10.' (INVALID\_SCORE); a pesquisa continuou com status enviada e sem linha em nps\_responses.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA20 (RN13): sem nota, nota 11, nota −1 e nota 7.5…» de scripts/nps-tests/parte-2-publico.mjs
3. Enviar à rota de resposta, em sequência: corpo sem nota, nota 11, nota −1 e nota 7.5
4. Conferir o erro de cada uma e que a pesquisa continua sem nota gravada

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT20.txt](textos/CT20.txt)

```
Caso CT20 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA20 (RN13): sem nota, nota 11, nota −1 e nota 7.5 são recusadas com erro de validação e a pesquisa continua não respondida [PRD₀ R9] (5ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
POST /api/public/nps/<token>/resposta {"opcoes":[],"comentario":""} -> 400 {"error":"Escolha uma nota de 0 a 10.","code":"INVALID_SCORE"}
POST /api/public/nps/<token>/resposta {"nota":11} -> 400 {"error":"Escolha uma nota de 0 a 10.","code":"INVALID_SCORE"}
POST /api/public/nps/<token>/resposta {"nota":-1} -> 400 {"error":"Escolha uma nota de 0 a 10.","code":"INVALID_SCORE"}
POST /api/public/nps/<token>/resposta {"nota":7.5} -> 400 {"error":"Escolha uma nota de 0 a 10.","code":"INVALID_SCORE"}
Banco depois das quatro: {"survey":{"status":"enviada"},"respostas":[]}

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 165-174 ==
 165      await test("CA20 (RN13): sem nota, nota 11, nota −1 e nota 7.5 são recusadas com erro de validação e a pesquisa continua não respondida", async () => {
 166        const a = pesquisaEnviada(db, { relogio, clinicId });
 167        for (const corpo of [{ opcoes: [] }, { nota: 11 }, { nota: -1 }, { nota: 7.5 }]) {
 168          const r = await post(a.token, corpo);
 169          assert.equal(r.status, 400, JSON.stringify(corpo));
 170          assert.equal(r.json.code, "INVALID_SCORE", JSON.stringify(corpo));
 171        }
 172        assert.equal(db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(a.id).status, "enviada");
 173        assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0, "sem nota gravada");
 174      });
```

### CT21 · CA21 · Aprovado

**Requisito:** Nenhum comentário gravado passa de 1.000 caracteres; nas três telas nenhum alerta abre e a palavra ruim não aparece em negrito, ou seja, nenhuma marcação do comentário é interpretada.

- **Resultado:** Aprovado
- **História:** H23 · Como paciente, quero enviar a resposta (nota, opções e comentário) e tê-la gravada fora do prontuário, com nota válida, comentário limitado e tratado contra injeção e limite de requisições na rota.
- **Resultado esperado:** Nenhum comentário gravado passa de 1.000 caracteres; nas três telas nenhum alerta abre e a palavra ruim não aparece em negrito, ou seja, nenhuma marcação do comentário é interpretada.
- **Observado:** A nota 3 com comentário de 1.001 caracteres foi recusada (400 'O comentário pode ter até 1000 caracteres.', COMMENT\_TOO\_LONG) e a pesquisa continuou enviada, sem resposta; o maior comentário gravado em nps\_responses tem 17 caracteres. A nota 4 com '\<script\>alert(1)\</script\>\<b\>ruim\</b\>' foi gravada sem marcação ('alert(1) ruim'). No painel Satisfação (NPS), no Raio-X do Dia e na Recuperação, aba Detratores (NPS), a 1280 px, o comentário aparece como texto 'alert(1) ruim', nenhum alerta abriu (0 diálogos), não há \<script\> com alert(1) no DOM e 'ruim' não está em \<b\>/\<strong\>.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA21 (RN14, RN15): comentário de 1.001 caracteres é re…» de scripts/nps-tests/parte-2-publico.mjs
3. Enviar as duas respostas e conferir o tamanho do comentário gravado da nota 3
4. Como gestão, abrir os comentários do painel, o chip Detratores do Raio-X e a aba Detratores; tirar um print de cada tela com o comentário da nota 4

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT21.txt](textos/CT21.txt)

```
Caso CT21 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA21 (RN14, RN15): comentário de 1.001 caracteres é recusado; o de script e negrito é gravado sem marcação [PRD₀ R9] (4ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
POST nota 3 com comentário de 1001 caracteres -> 400 {"error":"O comentário pode ter até 1000 caracteres.","code":"COMMENT_TOO_LONG"}
Banco nota 3: {"survey":{"status":"enviada"},"respostas":[]}
Banco nota 4: {"survey":{"status":"respondida"},"respostas":[{"nota":4,"faixa":"detrator","opcoes_json":"[]","tam":13,"comentario":"alert(1) ruim"}]}
Maior comentário gravado em nps_responses: [{"maior":13}]
/admin/nps: comentário visível como texto literal: false · 'ruim' em <b>/<strong>: false · <script> com alert(1) no DOM: 0 · url /admin/nps · comentário 'alert(1) ruim' visível como texto: true
/admin/dashboard: comentário visível como texto literal: false · 'ruim' em <b>/<strong>: false · <script> com alert(1) no DOM: 0 · url /admin/dashboard · comentário 'alert(1) ruim' visível como texto: true
/admin/recuperacao: comentário visível como texto literal: false · 'ruim' em <b>/<strong>: false · <script> com alert(1) no DOM: 0 · url /admin/recuperacao · comentário 'alert(1) ruim' visível como texto: true
Alertas abertos nas três telas: 0

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 181-195 ==
 181      await test("CA21 (RN14, RN15): comentário de 1.001 caracteres é recusado; o de script e negrito é gravado sem marcação", async () => {
 182        const a = pesquisaEnviada(db, { relogio, clinicId });
 183        const b = pesquisaEnviada(db, { relogio, clinicId });
 184        const longo = await post(a.token, { nota: 3, opcoes: [], comentario: "x".repeat(1001) });
 185        assert.equal(longo.status, 400);
 186        assert.equal(longo.json.code, "COMMENT_TOO_LONG");
 187        const html = await post(b.token, { nota: 4, opcoes: ["tempo_espera"], comentario: "<script>alert(1)</script><b>ruim</b>" });
 188        assert.equal(html.status, 201);
 189        const maior = db.prepare("SELECT MAX(length(comentario)) AS m FROM nps_responses").get().m || 0;
 190        assert.ok(maior <= 1000, "nenhum comentário gravado passa de 1.000 caracteres");
 191        const c = db.prepare("SELECT comentario FROM nps_responses WHERE survey_id = ?").get(b.id).comentario;
 192        assert.ok(!/[<>]/.test(c), `sem marcação gravada: ${c}`);
 193        assert.ok(c.includes("ruim"), "o texto do paciente fica");
 194        assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0);
 195      });
```

**Evidência (print):** /admin/nps a 1280 px com o comentário da nota 4 · [prints/CT21-painel.png](prints/CT21-painel.png)

![/admin/nps a 1280 px com o comentário da nota 4](prints/CT21-painel.png)

**Evidência (print):** /admin/dashboard a 1280 px com o comentário da nota 4 · [prints/CT21-raiox.png](prints/CT21-raiox.png)

![/admin/dashboard a 1280 px com o comentário da nota 4](prints/CT21-raiox.png)

**Evidência (print):** /admin/recuperacao a 1280 px com o comentário da nota 4 · [prints/CT21-detratores.png](prints/CT21-detratores.png)

![/admin/recuperacao a 1280 px com o comentário da nota 4](prints/CT21-detratores.png)

### CT22 · CA22 · Aprovado

**Requisito:** Nem a nota 4 nem o comentário "Demorou muito" aparecem no prontuário, e o registro do prontuário da consulta é o mesmo de antes da resposta.

- **Resultado:** Aprovado
- **História:** H23 · Como paciente, quero enviar a resposta (nota, opções e comentário) e tê-la gravada fora do prontuário, com nota válida, comentário limitado e tratado contra injeção e limite de requisições na rota.
- **Resultado esperado:** Nem a nota 4 nem o comentário "Demorou muito" aparecem no prontuário, e o registro do prontuário da consulta é o mesmo de antes da resposta.
- **Observado:** Depois da resposta nota 4 com 'Demorou muito' (201), o profissional responsável (Dra. Helena Vilar, demo 'clinico') abriu o paciente: GET /api/admin/patients/:id e GET /api/admin/appointments/:id devolveram 200 com corpo idêntico ao de antes da resposta e sem 'Demorou muito'; a tela do paciente (folha de rosto, Prontuário (0)) não mostra a nota nem o comentário.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA22 (RN36): nota 4 e…» de scripts/nps-tests/parte-2-publico.mjs
3. Entrar como o profissional responsável, abrir o prontuário do paciente e a consulta respondida; tirar print
4. Comparar o registro do prontuário da consulta com o de antes da resposta

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT22.txt](textos/CT22.txt)

```
Caso CT22 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA22 (RN36): nota 4 e "Demorou muito" não entram no prontuário; o registro da consulta fica igual [PRD₀ R18] (21ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Profissional da consulta: prof_helena · demo-login como 'clinico': 200
POST nota 4 'Demorou muito' -> 201 {"ok":true,"faixa":"detrator","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false}
GET /api/admin/patients/:id: antes 200, depois 200; corpo idêntico: true; contém 'Demorou muito': false; 4167 caracteres
GET /api/admin/appointments/:id: antes 200, depois 200; corpo idêntico: true; contém 'Demorou muito': false; 1887 caracteres
Tela do prontuário: {"url":"/admin/pacientes/pac_p7_58c12255","demorou":false,"titulo":"Pulso\nHM\nDra. Helena Vilar · Clínica Médica\nClínica Médica, Check-up & Longevidade\nDra. Helena Vilar · Clínica Médica\nBuscar\n⌘K\nConsultório\nEntrou como Dra. Hel"}

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 217-249 ==
 217      await test("CA22 (RN36): nota 4 e \"Demorou muito\" não entram no prontuário; o registro da consulta fica igual", async () => {
 218        const a = pesquisaEnviada(db, { relogio, clinicId });
 219        const gestao = await ctx.entrar();
 220        const H = { ...gestao.H, "X-Clinic-Id": a.ap.clinic_id };
 221        const ler = async () => ({
 222          pac: await http(`/api/admin/patients/${a.ap.patient_id}`, { headers: H }),
 223          con: await http(`/api/admin/appointments/${a.ap.id}`, { headers: H }),
 224        });
 225        const fotografia = () => {
 226          const tabelas = db
 227            .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'nps_%' AND name NOT LIKE 'sqlite_%' ORDER BY name")
 228            .all()
 229            .map((t) => t.name);
 230          const h = crypto.createHash("sha256");
 231          for (const t of tabelas) h.update(t + JSON.stringify(db.prepare(`SELECT * FROM "${t}" ORDER BY rowid`).all()));
 232          return h.digest("hex");
 233        };
 234        const antes = await ler();
 235        assert.equal(antes.pac.status, 200, "a gestão abre o prontuário do paciente");
 236        assert.equal(antes.con.status, 200, "e a consulta respondida");
 237        const banco = fotografia();
 238        const r = await post(a.token, { nota: 4, opcoes: [], comentario: "Demorou muito" });
 239        assert.equal(r.status, 201);
 240        assert.equal(fotografia(), banco, "nenhuma tabela fora do NPS (prontuário incluído) foi gravada pela resposta");
 241        const depois = await ler();
 242        for (const k of ["pac", "con"]) {
 243          assert.ok(!depois[k].text.includes("Demorou muito"), `${k}: comentário fora do prontuário`);
 244          assert.ok(!/nps|nota/i.test(Object.keys(depois[k].json || {}).join(",")), `${k}: sem campo de NPS`);
 245          assert.equal(depois[k].status, antes[k].status);
 246        }
 247        assert.deepEqual(depois.pac.json.notes ?? null, antes.pac.json.notes ?? null, "evoluções do prontuário iguais");
 248        assert.deepEqual(depois.con.json, antes.con.json, "registro da consulta igual ao de antes da resposta");
 249      });
```

**Evidência (print):** Prontuário do paciente aberto pelo profissional responsável depois da resposta nota 4 · [prints/CT22-prontuario.png](prints/CT22-prontuario.png)

![Prontuário do paciente aberto pelo profissional responsável depois da resposta nota 4](prints/CT22-prontuario.png)

### CT23 · CA23 · Aprovado

**Requisito:** As 20 primeiras passam pelo limitador e são gravadas; a 21ª é recusada pelo limitador e a pesquisa dela continua não respondida.

- **Resultado:** Aprovado
- **História:** H23 · Como paciente, quero enviar a resposta (nota, opções e comentário) e tê-la gravada fora do prontuário, com nota válida, comentário limitado e tratado contra injeção e limite de requisições na rota.
- **Resultado esperado:** As 20 primeiras passam pelo limitador e são gravadas; a 21ª é recusada pelo limitador e a pesquisa dela continua não respondida.
- **Observado:** Sem PULSO\_PUBLIC\_RATE\_MAX (padrão da entrega), 21 POST /api/public/nps/\<token\>/resposta do mesmo IP em 0,1 s, cada um para uma pesquisa diferente: os 20 primeiros voltaram 201 e cada pesquisa ficou respondida com 1 resposta; o 21º voltou 429 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.' (RATE\_LIMITED, Retry-After 900) e a pesquisa dele continuou enviada, sem resposta gravada.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA23 (RN16, RNF2): sem PULSO\_PUBLIC\_RATE\_MAX, 21 respo…» de scripts/nps-tests/parte-2-publico.mjs
3. Enviar, do mesmo IP e em menos de 15 min, 21 POST de resposta, um para cada pesquisa
4. Conferir o resultado de cada POST e a situação de cada pesquisa

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT23.txt](textos/CT23.txt)

```
Caso CT23 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA23 (RN16, RNF2): sem PULSO_PUBLIC_RATE_MAX, 21 respostas do mesmo IP em 15 min: 20 gravadas e a 21ª recusada pelo limitador [PRD₀ R10] (855ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Observação do preparo: uma primeira tentativa usou o servidor com PULSO_PUBLIC_RATE_MAX=100000, valor que scripts/nps-tests/_ajuda.mjs define para os testes; as 21 passaram por isso. O servidor foi reiniciado sem a variável (valor padrão da entrega, como no teste CA23) e as 21 chamadas abaixo são as que valem.
PULSO_PUBLIC_RATE_MAX no processo do servidor: não definido (removido antes do app subir, como no teste CA23) · servidor novo (nenhum POST público antes)
POST 1/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 2/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 3/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 4/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 5/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 6/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 7/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 8/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 9/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 10/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 11/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 12/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 13/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 14/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 15/21 -> 201 {
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT24 · CA24 · Aprovado

**Requisito:** A página mostra a mensagem de pesquisa já respondida, sem os botões de nota; a API recusa a nota 2 e a resposta gravada continua com nota 9.

- **Resultado:** Aprovado
- **História:** H24 · Como paciente, quero ver mensagem clara quando o link expirou (pesquisa encerrada), quando a pesquisa já foi respondida e quando o link é inválido.
- **Resultado esperado:** A página mostra a mensagem de pesquisa já respondida, sem os botões de nota; a API recusa a nota 2 e a resposta gravada continua com nota 9.
- **Observado:** Depois da resposta nota 9 pela página, o mesmo link reaberto a 390 px mostra 'Pesquisa já respondida · Esta pesquisa já recebeu uma resposta. Cada link vale para uma resposta só. Obrigado!', sem botões de nota (0); POST com nota 2 voltou 409 'Esta pesquisa já foi respondida.' (SURVEY\_ALREADY\_ANSWERED) e a resposta gravada continua com nota 9.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA24 (RN11): respondida com 9, o link mostra já respon…» de scripts/nps-tests/parte-2-publico.mjs
3. Abrir o mesmo link de novo a 390 px; tirar print
4. Enviar uma nova resposta com nota 2 pela API e conferir a recusa e a nota gravada

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT24.txt](textos/CT24.txt)

```
Caso CT24 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA24 (RN11): respondida com 9, o link mostra já respondida e a API recusa a nota 2; a resposta continua 9 [PRD₀ R8] (4ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Resposta nota 9 pela página; link reaberto: "HV\nDra. Helena Vilar · Clínica Médica\nPesquisa de satisfação\n✓\nPesquisa já respondida\n\nEsta pesquisa já recebeu uma resposta. Cada link vale para uma resposta só. Obrigado!" · botões de nota: 0
POST nota 2 -> 409 {"error":"Esta pesquisa já foi respondida. Obrigado!","code":"SURVEY_ALREADY_ANSWERED"}
Banco: {"survey":{"status":"respondida"},"respostas":[{"nota":9,"faixa":"promotor","google_cliques":0,"comentario":null}]}

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 267-280 ==
 267      await test("CA24 (RN11): respondida com 9, o link mostra já respondida e a API recusa a nota 2; a resposta continua 9", async () => {
 268        const a = pesquisaEnviada(db, { relogio, clinicId });
 269        const r1 = await post(a.token, { nota: 9, opcoes: ["pontualidade"] });
 270        assert.equal(r1.status, 201);
 271        const g = await http(`/api/public/nps/${a.token}`);
 272        assert.equal(g.status, 200);
 273        assert.equal(g.json.estado, "respondida", "mensagem de pesquisa já respondida");
 274        assert.equal(g.json.resposta.nota, 9);
 275        const r2 = await post(a.token, { nota: 2, opcoes: [] });
 276        assert.equal(r2.status, 409);
 277        assert.equal(r2.json.code, "SURVEY_ALREADY_ANSWERED");
 278        const linhas = db.prepare("SELECT nota FROM nps_responses WHERE survey_id = ?").all(a.id);
 279        assert.deepEqual(linhas.map((l) => l.nota), [9]);
 280      });
```

**Evidência (print):** Mesmo link reaberto a 390 px depois da resposta nota 9: pesquisa já respondida, sem botões de nota · [prints/CT24.png](prints/CT24.png)

![Mesmo link reaberto a 390 px depois da resposta nota 9: pesquisa já respondida, sem botões de nota](prints/CT24.png)

### CT25 · CA25 · Aprovado

**Requisito:** A página mostra pesquisa encerrada, sem os botões de nota, e a API recusa a resposta; a pesquisa continua sem nota.

- **Resultado:** Aprovado
- **História:** H24 · Como paciente, quero ver mensagem clara quando o link expirou (pesquisa encerrada), quando a pesquisa já foi respondida e quando o link é inválido.
- **Resultado esperado:** A página mostra pesquisa encerrada, sem os botões de nota, e a API recusa a resposta; a pesquisa continua sem nota.
- **Observado:** Com validade de 7 dias, consulta em 07/12 e envio em 08/12 (servidor em 17/12/2026 15:00Z), a página a 390 px mostra 'Pesquisa encerrada · O prazo para responder esta pesquisa terminou...', sem botões de nota; POST com nota 8 voltou 410 'Esta pesquisa foi encerrada.' (SURVEY\_EXPIRED) e a pesquisa continua enviada, sem resposta gravada.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA25 (RN12): validade de 7 dias, consulta há 10 e envi…» de scripts/nps-tests/parte-2-publico.mjs
3. Abrir o link no Chromium a 390 px; tirar print
4. Enviar uma resposta com nota 8 pela API e conferir a recusa e que a pesquisa continua sem nota

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT25.txt](textos/CT25.txt)

```
Caso CT25 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA25 (RN12): validade de 7 dias, consulta há 10 e envio há 9: pesquisa encerrada, API recusa a nota 8 e a pesquisa continua sem nota [PRD₀ R8] (3ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Agora do servidor 2026-12-17T15:00Z; consulta 2026-12-07T15:00Z, enviada 2026-12-08T15:00Z, validade 7 dias
Página: "!\nPesquisa encerrada\n\nO prazo para responder esta pesquisa terminou. Obrigado pelo interesse em avaliar o atendimento." · botões de nota: 0
POST nota 8 -> 410 {"error":"Esta pesquisa foi encerrada.","code":"SURVEY_EXPIRED"}
Banco: {"survey":{"status":"enviada"},"respostas":[]}

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 136-148 ==
 136      await test("CA25 (RN12): validade de 7 dias, consulta há 10 e envio há 9: pesquisa encerrada, API recusa a nota 8 e a pesquisa continua sem nota", async () => {
 137        const a = pesquisaEnviada(db, { relogio, clinicId, diasConsulta: 10, diasEnvio: 9, validade: 7 });
 138        const g = await http(`/api/public/nps/${a.token}`);
 139        assert.equal(g.status, 410);
 140        assert.equal(g.json.code, "SURVEY_EXPIRED");
 141        assert.equal(g.json.estado, "encerrada", "a página mostra pesquisa encerrada");
 142        assert.ok(!("opcoes" in g.json), "sem os botões de nota");
 143        const p = await post(a.token, { nota: 8, opcoes: [] });
 144        assert.equal(p.status, 410, "a API recusa a resposta");
 145        assert.equal(p.json.code, "SURVEY_EXPIRED");
 146        assert.equal(db.prepare("SELECT COUNT(*) AS n FROM nps_responses WHERE survey_id = ?").get(a.id).n, 0, "sem nota");
 147        assert.equal(db.prepare("SELECT status FROM nps_surveys WHERE id = ?").get(a.id).status, "enviada");
 148      });
```

**Evidência (print):** Link com consulta há 10 dias e envio há 9 (validade 7): pesquisa encerrada, sem botões de nota · [prints/CT25.png](prints/CT25.png)

![Link com consulta há 10 dias e envio há 9 (validade 7): pesquisa encerrada, sem botões de nota](prints/CT25.png)

### CT26 · CA26 · Aprovado

**Requisito:** A página mostra a mensagem de link inválido, diferente das mensagens de pesquisa encerrada e de já respondida, sem nome de clínica, paciente ou serviço.

- **Resultado:** Aprovado
- **História:** H24 · Como paciente, quero ver mensagem clara quando o link expirou (pesquisa encerrada), quando a pesquisa já foi respondida e quando o link é inválido.
- **Resultado esperado:** A página mostra a mensagem de link inválido, diferente das mensagens de pesquisa encerrada e de já respondida, sem nome de clínica, paciente ou serviço.
- **Observado:** Com um token que o sistema nunca gerou, a página a 390 px mostra 'Link inválido · Não encontramos uma pesquisa neste endereço. Confira se o link da mensagem foi aberto por inteiro.', texto diferente de 'Pesquisa encerrada' (CT25) e de 'Pesquisa já respondida' (CT24), sem nome de clínica, paciente, profissional ou serviço.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA26 (R8, RN10): token que o sistema nunca gerou mostr…» de scripts/nps-tests/parte-7-pesquisa.mjs
3. Abrir o endereço no Chromium a 390 px; tirar print
4. Comparar com as mensagens de pesquisa encerrada (CT25) e de já respondida (CT24)

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT26.txt](textos/CT26.txt)

```
Caso CT26 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA26 (R8, RN10): token que o sistema nunca gerou mostra link inválido, diferente de encerrada e de já respondida, sem nome de clínica, paciente ou serviço [PRD₀ R7] (1008ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
GET /n/NuncaGeradoPeloSistema24: "!\nLink inválido\n\nNão encontramos uma pesquisa neste endereço. Confira se o link da mensagem foi aberto por inteiro."
Nomes de clínica/paciente/serviço/profissional no texto: []
Texto de já respondida (CT24): "HV\nDra. Helena Vilar · Clínica Médica\nPesquisa de satisfação\n✓\nPesquisa já respondida\n\nEsta pesquisa já recebeu uma resposta. Cada link vale para uma resposta só. Obrigado!"
Texto de encerrada (CT25): "!\nPesquisa encerrada\n\nO prazo para responder esta pesquisa terminou. Obrigado pelo interesse em avaliar o atendimento."
Diferente das duas: true

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 160-192 ==
 160      await test("CA26 (R8, RN10): token que o sistema nunca gerou mostra link inválido, diferente de encerrada e de já respondida, sem nome de clínica, paciente ou serviço", async () => {
 161        const nomes = { clinica: "Clínica Demo", paciente: "Maria Souza", servico: "Retorno" };
 162        // encerrada: enviada há 16 dias com validade de 7 (RN12)
 163        const encerrada = prepararPesquisa(ctx.db, { ...nomes, enviadaEm: "2026-12-01T13:00:00.000Z", validadeDias: 7 });
 164        // já respondida: respondida pela rota real antes de abrir (RN11)
 165        const respondida = prepararPesquisa(ctx.db, { ...nomes });
 166        const post = await ctx.http(`/api/public/nps/${respondida.token}/resposta`, {
 167          method: "POST",
 168          headers: { "Content-Type": "application/json" },
 169          body: JSON.stringify({ nota: 8, opcoes: [] }),
 170        });
 171        assert.equal(post.status, 201, "resposta gravada pela API10");
 172        const ler = async (token) => {
 173          await abrirPesquisa(token);
 174          return pagina.avaliar(`(() => ({
 175            estado: document.querySelector('.pnps-aviso')?.dataset.estado || null,
 176            titulo: document.querySelector('.pnps-aviso-titulo')?.innerText || '',
 177            texto: document.body.innerText,
 178          }))()`);
 179        };
 180        const invalido = await ler("nuncaGeradoXXXXXXXXXXXXX");
 181        const exp = await ler(encerrada.token);
 182        const resp = await ler(respondida.token);
 183        assert.equal(invalido.estado, "invalido");
 184        assert.equal(invalido.titulo, "Link inválido");
 185        assert.equal(exp.estado, "encerrada");
 186        assert.equal(resp.estado, "respondida");
 187        assert.equal(new Set([invalido.titulo, exp.titulo, resp.titulo]).size, 3, "três mensagens diferentes");
 188        for (const proibido of ["Clínica Demo", "Helena", "Maria", "Souza", "Retorno"]) {
 189          assert.ok(!invalido.texto.includes(proibido), `link inválido sem "${proibido}"`);
 190        }
 191        assert.ok(!(await pagina.avaliar(`!!document.querySelector('fieldset button')`)), "já respondida não mostra os botões de nota");
 192      });
```

**Evidência (print):** Token que o sistema nunca gerou a 390 px: link inválido · [prints/CT26.png](prints/CT26.png)

![Token que o sistema nunca gerou a 390 px: link inválido](prints/CT26.png)

### CT27 · CA27 · Aprovado

**Requisito:** Nota 10 vê o agradecimento com o botão Avaliar no Google; nota 8 vê o agradecimento simples, sem botão; nota 4 vê o agradecimento dizendo que a clínica vai entrar em contato, sem botão; na de nota 10 cada seção T3-S01 a T3-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal) e o quadro laranja não aparece.

- **Resultado:** Aprovado
- **História:** H25 · Como paciente, quero ver depois de enviar o agradecimento da faixa da minha nota (promotor, neutro ou detrator).
- **Resultado esperado:** Nota 10 vê o agradecimento com o botão Avaliar no Google; nota 8 vê o agradecimento simples, sem botão; nota 4 vê o agradecimento dizendo que a clínica vai entrar em contato, sem botão; na de nota 10 cada seção T3-S01 a T3-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal) e o quadro laranja não aparece.
- **Observado:** Nota 10: agradecimento 'Obrigado, Maria!' com o cartão 'Pode ajudar outros pacientes?' e o botão Avaliar no Google; nota 8: agradecimento simples, sem cartão nem botão; nota 4: 'Sentimos muito. A clínica vai entrar em contato com você em até 1 dia útil.', sem cartão nem botão. Conferência visual da nota 10 (getComputedStyle): T3-S01 cabeçalho 0-77 px com subtítulo 'Pesquisa enviada'; T3-S02 bloco do check 84x84 rgb(231,246,236) (#e7f6ec) com traço rgb(21,128,61) (#15803d), 'Obrigado, Maria!' centralizado; T3-S03 cartão x 24 a 366, 5 estrelas amarelas, título 'Pode ajudar outros pacientes?', botão Avaliar no Google rgb(31,86,255) x 45 a 345; T3-S04 'Agora não' sublinhado rgb(76,86,107) (#4c566b), fundo rgb(245,247,251). Diferenças dentro da tolerância (até 1 px). Captura igual ao Material 03-obrigado-google.png na disposição; o quadro laranja do protótipo não aparece.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA27 (R9, RN17, RN18, RN19): nota 10 vê Avaliar n…» de scripts/nps-tests/parte-7-pesquisa.mjs
2. Enviar a primeira pesquisa com nota 10, a segunda com nota 8 e a terceira com nota 4; tirar print do agradecimento de cada uma
3. Na de nota 10, conferir cada seção da Especificação: T3-S01 cabeçalho (faixa y 0 a 76, subtítulo 'Pesquisa enviada'), T3-S02 confirmação (círculo 84 px #e7f6ec com check #15803d, 'Obrigado, {Primeiro nome}!' centralizado), T3-S03 cartão do Google (x 24 a 365, 5 estrelas #f5a524, 'Pode ajudar outros pacientes?', botão Avaliar no Google #1f56ff x 45 a 344), T3-S04 link 'Agora não' sublinhado #4c566b e fundo #f5f7fb
4. Ler com getComputedStyle cor, fonte, tamanho e peso e com getBoundingClientRect a caixa de cada elemento citado; comparar com as linhas e com o Material
5. Nas de nota 8 e 4, conferir a ausência do botão e do cartão do Google

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT27.txt](textos/CT27.txt)

```
Caso CT27 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA27 (R9, RN17, RN18, RN19): nota 10 vê Avaliar no Google, nota 8 o agradecimento simples sem botão e nota 4 o aviso de contato sem botão (1259ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Nota 10: "HV\nDra. Helena Vilar · Clínica Médica\nPesquisa enviada\nObrigado, Maria!\n\nSua nota 10 já chegou para a equipe da Dra. Helena Vilar.\n\nPode ajudar outros pacientes?\n\nLeva 1 minuto. Sua avaliação no Google ajuda quem está procurando um médico de confiança.\n\nAvaliar no Google\nAgora não" · {"botao":1,"cartao":true,"laranja":false}
Nota 8: "HV\nDra. Helena Vilar · Clínica Médica\nPesquisa enviada\nObrigado, Maria!\n\nSua nota 8 já chegou para a equipe da Dra. Helena Vilar." · {"botao":0,"cartao":false,"laranja":false}
Nota 4: "HV\nDra. Helena Vilar · Clínica Médica\nPesquisa enviada\nObrigado, Maria!\n\nSua nota 4 já chegou para a equipe da Dra. Helena Vilar.\n\nSentimos muito. A clínica vai entrar em contato com você em até 1 dia útil." · {"botao":0,"cartao":false,"laranja":false}

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 225-227 ==
 225      await test("CA27 (R9, RN17, RN18, RN19): nota 10 vê Avaliar no Google, nota 8 o agradecimento simples sem botão e nota 4 o aviso de contato sem botão", async () => {
 226        for (const nota of [10, 8, 4]) conferirAgradecimento(await responderNaTela(nota), nota);
 227      });
```

**Evidência (print):** Agradecimento depois da nota 10 a 390 px · [prints/CT27-nota10.png](prints/CT27-nota10.png)

![Agradecimento depois da nota 10 a 390 px](prints/CT27-nota10.png)

**Evidência (texto):** getComputedStyle e getBoundingClientRect das seções T3-S01 a T3-S04 (nota 10) · [textos/CT27-estilo.json](textos/CT27-estilo.json)

```
{
  "pagina": {
    "cls": "pnps-pagina",
    "texto": "",
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(245, 247, 251)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "textAlign": "start",
    "textDecoration": "none",
    "fill": "rgb(0, 0, 0)",
    "stroke": "none"
  },
  "cabecalho": {
    "cls": "pnps-cabecalho",
    "texto": "",
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 77,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(255, 255, 255)",
    "border": "",
    "borderRadius": "0px",
    "textAlign": "start",
    "textDecoration": "none",
    "fill": "rgb(0, 0, 0)",
    "stroke": "none"
  },
  "subtitulo": {
    "cls": "pnps-subtitulo",
    "texto": "Pesquisa enviada",
    "x": 72,
    "y": 40,
    "w": 237,
    "h": 17,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "12px",
    "color": "rgb(76, 86, 107)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(76, 86, 107)",
    "borderRadius": "0px",
    "textAlign": "start",
    "textDecoration": "none",
    "fill": "rgb(0, 0, 0)",
    "stroke": "none"
  },
  "obrigado_titulo": {
    "cls": "pnps-obrigado-titulo",
    "texto": "Obrigado, Maria!",
    "x": 24,
    "y": 219,
    "w": 342,
    "h": 33,
    "fontFamily": "\"Plus Jakarta Sans Variable\", \"Plus Jakarta Sans\", \"Manrope Variable\", sans-serif",
    "fontWeight": "700",
    "fontSize": "26px",
    "color": "rgb(13, 20, 36)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "textAlign": "center",
    "textDecoration": "none",
    "fill": "rgb(0, 0, 0)",
    "stroke": "none"
  },
  "obrigado_frase": {
    "cls": "pnps-obrigado-frase",
    "texto": "",
    "x": 24,
    "y": 262,
    "w": 342,
    "h": 45,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "15px",
    "color": "rgb(76, 86, 107)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(76, 86, 107)",
    "borderRadius": "0px",
    "textAlign": "center",
    "textDecoration": "none",
    "fill": "rgb(0, 0, 0)",
    "stroke": "none"
  },
  "circulo": {
    "cls": "pnps-check",
    "texto": "",
    "x": 153,
    "y": 113,
    "w": 84,
    "h": 84,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(231, 246, 236)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "28px",
    "textAlign": "center",
    "textDecoration": "none",
    "fill": "rgb(0, 0, 0)",
    "stroke": "none"
  },
  "check": {
    "cls": "",
    "texto": "",
    "x": 174,
    "y": 134,
    "w": 42,
    "h": 42,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(13, 20, 36)",
    "borderRadius": "0px",
    "textAlign": "center",
    "textDecoration": "none",
    "fill": "none",
    "stroke": "rgb(21, 128, 61)"
  },
  "google_cartao": {
    "cls": "pnps-google-cartao",
    "texto": "",
    "x": 24,
    "y": 329,
    "w": 342,
    "h": 281,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(255, 255, 255)",
    "border": "1px solid rgb(227, 231, 239)",
    "borderRadius": "20px",
    "textAlign": "center",
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (print):** Agradecimento depois da nota 8 a 390 px · [prints/CT27-nota8.png](prints/CT27-nota8.png)

![Agradecimento depois da nota 8 a 390 px](prints/CT27-nota8.png)

**Evidência (print):** Agradecimento depois da nota 4 a 390 px · [prints/CT27-nota4.png](prints/CT27-nota4.png)

![Agradecimento depois da nota 4 a 390 px](prints/CT27-nota4.png)

### CT28 · CA28 · Aprovado

**Requisito:** O navegador abre o link do Google configurado pela clínica, passando por uma rota do próprio Pulso, e essa pesquisa passa a ter um clique registrado.

- **Resultado:** Aprovado
- **História:** H26 · Como paciente promotor, quero o botão Avaliar no Google que abre o link da clínica, e como gestão quero o clique registrado por rota do Pulso.
- **Resultado esperado:** O navegador abre o link do Google configurado pela clínica, passando por uma rota do próprio Pulso, e essa pesquisa passa a ter um clique registrado.
- **Observado:** Na página de agradecimento da nota 10, o botão Avaliar no Google aponta para a rota do Pulso /api/public/nps/\<token\>/google, que responde 302 com Location https://g.page/r/clinica-demo-pulso/review (o link configurado); no Chromium o clique abriu o destino externo (URL final https://www.google.com/, para onde o g.page encaminha). google\_cliques da pesquisa passou de 0 para 1.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA28 (RN19, API11): nota 10 com o pedido ligado e o li…» de scripts/nps-tests/parte-2-publico.mjs
3. Na página de agradecimento a 390 px, clicar em Avaliar no Google; tirar print antes do clique e do endereço aberto
4. Conferir o endereço de destino (passa por rota do Pulso e chega ao link configurado) e o número de cliques registrados para a pesquisa

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT28.txt](textos/CT28.txt)

```
Caso CT28 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA28 (RN19, API11): nota 10 com o pedido ligado e o link: o clique passa pela rota do Pulso, abre o link do Google e registra um clique (6ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Link do Google configurado: https://g.page/r/clinica-demo-pulso/review (a rede externa é simulada por context.route; o endereço pedido é o real)
href do botão: /api/public/nps/<token>/google
Navegações: ["http://127.0.0.1:4401/n/<token>"] · URL final: https://www.google.com/
Cliques antes: [{"nota":10,"faixa":"promotor","google_cliques":0,"comentario":null}] · depois: [{"nota":10,"faixa":"promotor","google_cliques":1,"comentario":null}]
Conferência do redirecionamento numa pesquisa igual: GET /api/public/nps/<token>/google -> 302 Location: https://g.page/r/clinica-demo-pulso/review

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 395-421 ==
 395      await test("CA28 (RN19, API11): nota 10 com o pedido ligado e o link: o clique passa pela rota do Pulso, abre o link do Google e registra um clique", async () => {
 396        const link = "https://g.page/r/clinica-demo/review";
 397        configurar(db, clinicId, { googleAtivo: true, googleLink: link });
 398        const a = pesquisaEnviada(db, { relogio, clinicId });
 399        const r = await post(a.token, { nota: 10, opcoes: [] });
 400        assert.equal(r.status, 201);
 401        assert.equal(r.json.googleDisponivel, true, "a página de agradecimento tem o botão");
 402        const g0 = await http(`/api/public/nps/${a.token}`);
 403        assert.equal(g0.json.resposta.googleDisponivel, true);
 404        const antes = db.prepare("SELECT google_cliques, google_clicado_em FROM nps_responses WHERE survey_id = ?").get(a.id);
 405        assert.equal(antes.google_cliques, 0, "nenhum clique registrado");
 406        const c = await http(`/api/public/nps/${a.token}/google`);
 407        assert.equal(c.status, 302, "rota do próprio Pulso redireciona");
 408        assert.equal(c.headers.get("location"), link, "abre o link do Google configurado pela clínica");
 409        const depois = db.prepare("SELECT google_cliques, google_clicado_em FROM nps_responses WHERE survey_id = ?").get(a.id);
 410        assert.equal(depois.google_cliques, 1, "a pesquisa passa a ter um clique registrado");
 411        assert.equal(depois.google_clicado_em, relogio.iso());
 412        relogio.avancar({ minutos: 5 });
 413        try {
 414          await http(`/api/public/nps/${a.token}/google`);
 415        } finally {
 416          relogio.avancar({ minutos: -5 });
 417        }
 418        const dois = db.prepare("SELECT google_cliques, google_clicado_em FROM nps_responses WHERE survey_id = ?").get(a.id);
 419        assert.equal(dois.google_cliques, 2);
 420        assert.equal(dois.google_clicado_em, relogio.iso(), "o primeiro clique fica gravado");
 421      });
```

**Evidência (print):** Agradecimento da nota 10 com o botão Avaliar no Google, antes do clique · [prints/CT28-antes.png](prints/CT28-antes.png)

![Agradecimento da nota 10 com o botão Avaliar no Google, antes do clique](prints/CT28-antes.png)

**Evidência (print):** Endereço aberto depois do clique (Google simulado pelo teste) · [prints/CT28-destino.png](prints/CT28-destino.png)

![Endereço aberto depois do clique (Google simulado pelo teste)](prints/CT28-destino.png)

### CT29 · CA29 · Aprovado

**Requisito:** Nas duas, a página de agradecimento aparece sem o botão Avaliar no Google.

- **Resultado:** Aprovado
- **História:** H26 · Como paciente promotor, quero o botão Avaliar no Google que abre o link da clínica, e como gestão quero o clique registrado por rota do Pulso.
- **Resultado esperado:** Nas duas, a página de agradecimento aparece sem o botão Avaliar no Google.
- **Observado:** Clínica Dra. Helena Vilar com o pedido do Google desligado (google\_ativo 0) e clínica Instituto OdontoPrime com o pedido ligado e link vazio (google\_ativo 1, google\_link ''): nas duas, nota 10 mostra o agradecimento 'Obrigado, Maria!' sem o botão Avaliar no Google (0 botões).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA29 (RN19): pedido desligado numa clínica e link vazi…» de scripts/nps-tests/parte-2-publico.mjs
3. Em cada clínica, responder a pesquisa com nota 10
4. Tirar print da página de agradecimento de cada clínica

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT29.txt](textos/CT29.txt)

```
Caso CT29 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA29 (RN19): pedido desligado numa clínica e link vazio na outra: nota 10 sem o botão Avaliar no Google (13ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Clínicas no banco: [{"id":"cli_helena","name":"Dra. Helena Vilar · Clínica Médica"},{"id":"cli_odontoprime","name":"Instituto OdontoPrime"}]
desligado: config [{"clinic_id":"cli_helena","google_ativo":0,"google_link":"https://g.page/r/clinica-demo-pulso/review"}] · página: "HV\nDra. Helena Vilar · Clínica Médica\nPesquisa enviada\nObrigado, Maria!\n\nSua nota 10 já chegou para a equipe da Dra. Helena Vilar." · botões Avaliar no Google: 0
link-vazio: config [{"clinic_id":"cli_odontoprime","google_ativo":1,"google_link":""}] · página: "IO\nInstituto OdontoPrime\nPesquisa enviada\nObrigado, Maria!\n\nSua nota 10 já chegou para a equipe do Dr. Bruno Alencar." · botões Avaliar no Google: 0

== Cenario do teste: scripts/nps-tests/parte-2-publico.mjs, linhas 423-446 ==
 423      await test("CA29 (RN19): pedido desligado numa clínica e link vazio na outra: nota 10 sem o botão Avaliar no Google", async () => {
 424        const base = db.prepare("SELECT * FROM clinics WHERE id = ?").get(clinicId);
 425        const outra = makeId("cli");
 426        const cols = Object.keys(base);
 427        db.prepare(`INSERT INTO clinics (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(
 428          ...cols.map((k) => (k === "id" ? outra : k === "slug" ? `${base.slug}-nps-${outra.slice(-6)}` : k === "name" ? "Clínica Sem Google" : base[k])),
 429        );
 430        configurar(db, clinicId, { googleAtivo: false, googleLink: "https://g.page/r/clinica-demo/review" });
 431        configurar(db, outra, { googleAtivo: true, googleLink: "" });
 432        const prim = pesquisaEnviada(db, { relogio, clinicId });
 433        const seg = pesquisaEnviada(db, { relogio, clinicId });
 434        db.prepare("UPDATE nps_surveys SET clinic_id = ? WHERE id = ?").run(outra, seg.id);
 435        for (const p of [prim, seg]) {
 436          const r = await post(p.token, { nota: 10, opcoes: [] });
 437          assert.equal(r.status, 201);
 438          assert.equal(r.json.googleDisponivel, false, "agradecimento sem o botão");
 439          const g = await http(`/api/public/nps/${p.token}`);
 440          assert.equal(g.json.resposta.googleDisponivel, false);
 441          const c = await http(`/api/public/nps/${p.token}/google`);
 442          assert.equal(c.status, 404, "o clique não redireciona");
 443          assert.equal(db.prepare("SELECT google_cliques FROM nps_responses WHERE survey_id = ?").get(p.id).google_cliques, 0);
 444        }
 445        assert.equal((await post(seg.token, { nota: 10 })).status, 409);
 446      });
```

**Evidência (print):** Agradecimento da nota 10 com o pedido do Google desligado · [prints/CT29-desligado.png](prints/CT29-desligado.png)

![Agradecimento da nota 10 com o pedido do Google desligado](prints/CT29-desligado.png)

**Evidência (print):** Agradecimento da nota 10 com o pedido do Google ligado e link vazio · [prints/CT29-link-vazio.png](prints/CT29-link-vazio.png)

![Agradecimento da nota 10 com o pedido do Google ligado e link vazio](prints/CT29-link-vazio.png)

### CT30 · CA30 · Aprovado

**Requisito:** O card de NPS mostra 60, sem o aviso poucas respostas; a distribuição mostra 70% promotores, 20% neutros e 10% detratores, com a barra nessas proporções; a taxa de resposta mostra 63% (10 de 16); cada seção T1-S01 a T1-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO do protótipo.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** O card de NPS mostra 60, sem o aviso poucas respostas; a distribuição mostra 70% promotores, 20% neutros e 10% detratores, com a barra nessas proporções; a taxa de resposta mostra 63% (10 de 16); cada seção T1-S01 a T1-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO do protótipo.
- **Observado:** Tela correta: título Satisfação (NPS) (h1 30px, Plus Jakarta Sans, 800), não o assistente nem as Novidades. Card NPS 60 Zona de qualidade +30, sem aviso poucas respostas; distribuição 70% promotores, 20% neutros, 10% detratores, barra de 14 px com segmentos 302/86/43 px em #15803d, #a3acbd, #d45a14; taxa 63% (10 de 16). Card NPS com linear-gradient(160deg, #1f56ff, #123ad1); barra do mês corrente #1f56ff e demais #c9d6ff; cabeçalho Profissional \| Respostas \| Detratores \| NPS; pílulas Todos 10, Detratores 1, Com comentário 4; quadrado de nota 40x40; selo da faixa por linha; divisória visível entre linhas de comentário no print (border-bottom de .nps-comentario é 0px, a linha vem de outro elemento); sem selo NOVO. Ressalvas (tolerância 30 px): filtros Período x 882-1028, Profissional 1036-1146, Serviço 1154-1242 (Material \~916-1056, 1067-1170, 1181-1262; bordas direitas a 20-28 px, esquerdas a 27-34 px por largura de conteúdo); título x 280 (272); cards y 105-312 (Material 108-265: o card Taxa tem a linha Não enviadas que o cenário exige). Diferença de estrutura: o menu lateral da entrega tem os grupos OPERAÇÃO (Raio-X do Dia, Atendimentos, Agenda Blindada, Conversas), PACIENTES (Pacientes, CRM Kanban, Recuperação, Satisfação (NPS)), CAIXA &amp; SUS, CRESCIMENTO e SISTEMA, com Satisfação (NPS) em y 550-588; o Material mostra o menu começando por PACIENTES, com Satisfação (NPS) em y 248-288 e só Pacientes, CRM Kanban, Recuperação, Satisfação (NPS), Financeiro &amp; Pix, Relatórios e Configurações. Com a decisão do PM, o menu da entrega (Satisfação (NPS) logo após Recuperação, sem selo NOVO) atende; as demais diferenças ficam dentro da tolerância de 30 px (ressalvas) e a divisória entre comentários aparece no print. DF3, DF4 e DF5 não se reproduzem.
- **Defeitos:** DF3, DF4, DF5

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA30 (R12; RN22, RN23, RN25): painel de 30 dias c…» de scripts/nps-tests/parte-8-painel.mjs
2. Abrir o painel Satisfação (NPS) com o período de 30 dias; tirar print da página inteira
3. Ler o card de NPS, a distribuição e a taxa de resposta
4. Conferir cada seção da Especificação: T1-S01 menu, título 30 px Plus Jakarta Sans e filtros (Período, Profissional, Serviço, padrão Últimos 30 dias; sem selo NOVO), T1-S02 faixa de três cards (NPS com degradê #1f56ff a #123ad1, barra de 14 px com #15803d, #a3acbd e #d45a14, Taxa de resposta), T1-S03 NPS mês a mês e Por profissional (barra do mês corrente #1f56ff, demais #c9d6ff, cabeçalho Profissional \| Respostas \| Detratores \| NPS), T1-S04 Comentários recentes (filtros Todos, Detratores, Com comentário; quadrado de nota 40 px; selo da faixa)
5. Ler com getComputedStyle cor, fonte, tamanho e peso e com getBoundingClientRect a caixa de cada elemento; comparar com as linhas e com o Material

**Evidência (print):** Painel Satisfação (NPS) da clínica CA30 a 1280x1040, com cards, gráfico, tabela e comentários · [prints/CT30-2.png](prints/CT30-2.png)

![Painel Satisfação (NPS) da clínica CA30 a 1280x1040, com cards, gráfico, tabela e comentários](prints/CT30-2.png)

**Evidência (print):** Mesma execução: card Comentários recentes · [prints/CT30-comentarios-2.png](prints/CT30-comentarios-2.png)

![Mesma execução: card Comentários recentes](prints/CT30-comentarios-2.png)

**Evidência (texto):** getComputedStyle e getBoundingClientRect da mesma página · [textos/CT30-estilo-2.json](textos/CT30-estilo-2.json)

```
{
 "titulo": {
  "box": {
   "x": 280,
   "y": 24,
   "w": 433,
   "h": 36
  },
  "css": {
   "fontFamily": "\"Plus Jakarta Sans Variable\", \"Plus Jakarta Sans Local\", \"Plus Jakarta Sans\", \"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
   "fontWeight": "800",
   "fontSize": "30px",
   "color": "rgb(13, 20, 36)",
   "backgroundColor": "rgba(0, 0, 0, 0)",
   "backgroundImage": "none",
   "borderTop": "0px none rgb(13, 20, 36)",
   "borderBottom": "0px none rgb(13, 20, 36)",
   "borderRadius": "0px",
   "padding": "0px"
  },
  "texto": "Satisfação (NPS)"
 },
 "filtros": [
  {
   "box": {
    "x": 882,
    "y": 46,
    "w": 146,
    "h": 42
   },
   "valor": "Últimos 30 dias",
   "css": {
    "fontSize": "13px",
    "borderTop": "1px solid rgb(215, 220, 230)",
    "borderRadius": "12px",
    "backgroundColor": "rgb(255, 255, 255)"
   }
  },
  {
   "box": {
    "x": 1036,
    "y": 46,
    "w": 110,
    "h": 42
   },
   "valor": "Todos (2)",
   "css": {
    "fontSize": "13px",
    "borderTop": "1px solid rgb(215, 220, 230)",
    "borderRadius": "12px",
    "backgroundColor": "rgb(255, 255, 255)"
   }
  },
  {
   "box": {
    "x": 1154,
    "y": 46,
    "w": 88,
    "h": 42
   },
   "valor": "Todos",
   "css": {
    "fontSize": "13px",
    "borderTop": "1px solid rgb(215, 220, 230)",
    "borderRadius": "12px",
    "backgroundColor": "rgb(255, 255, 255)"
   }
  }
 ],
 "cards": [
  {
   "box": {
    "x": 280,
    "y": 105,
    "w": 230,
    "h": 207
   },
   "css": {
    "backgroundColor": "rgba(0, 0, 0, 0)",
    "backgroundImage": "linear-gradient(160deg, rgb(31, 86, 255), rgb(18, 58, 209))",
    "borderRadius": "22px",
    "color": "rgb(255, 255, 255)"
   },
   "texto": "NPS do período 60 Zona de qualidade · +30 vs. período anterior"
  },
  {
   "box": {
    "x": 524,
    "y": 105,
    "w": 474,
    "h": 207
   },
   "css": {
    "backgroundColor": "rgb(255, 255, 255)",
    "backgroundImage": "none",
    "borderRadius": "22px",
    "color": "rgb(13, 20, 36)"
   },
   "texto": "Distribuição das 10 respostas 70% Promotores (9–10) 20% Neutros (7–8) 10% Detratores (0–6)"
  },
  {
   "box": {
    "x": 1012,
    "y": 105,
    "w": 230,
    "h": 207
   },
   "css": {
    "backgroundColor": "rgb(255, 255, 255)",
    "backgroundImage": "none",
    "borderRadius": "22px",
    "color": "rgb(13, 20, 36)"
   },
   "texto": "Taxa de resposta 63% 10 de 16 pesquisas enviadas Não enviadas: 4 (2 sem consentimento, 1 sem telefone válido, 1 WhatsApp desconectado)"
  }
 ],
 "barraDistribuicao": [
  {
   "box": {
    "x": 544,
    "y": 161,
    "w": 434,
    "h": 14
   },
   "bg": "rgb(238, 240, 244)"
  },
  {
   "box": {
    "x": 544,
    "y": 161,
    "w": 302,
    "h": 14
   },
   "bg": "rgb(21, 128, 61)"
  },
  {
   "box": {
    "x": 847,
    "y": 161,
    "w": 86,
    "h": 14
   },
   "bg": "rgb(163, 172, 189)"
  },
  {
   "box": {
    "x": 935,
    "y": 161,
    "w": 43,
    "h": 14
   },
   "bg": "rgb(212, 90, 20)"
  }
 ],
 "menu": [
  {
   "texto": "Raio-X do Dia",
   "box": {
    "x": 25,
    "y": 242,
    "w": 214,
    "h": 38
   }
  },
  {
   "texto": "Recuperação",
   "box": {
    "x": 25,
    "y": 511,
    "w": 214,
    "h": 38
   }
  },
  {
   "texto": "Satisfação (NPS)",
   "box": {
    "x": 25,
    "y": 550,
    "w": 214,
    "h": 38
   }
  }
 ],
 "grupos": [
  [
   "OPERAÇÃO",
   "Raio-X do Dia",
   "Atendimentos",
   "Agenda Blindada",
   "Conversas"
  ],
  [
   "PACIENTES",
   "Pacientes",
   "CRM Kanban",
   "Recuperação",
   "Satisfação (NPS)"
  ],
  [
   "CAIXA & SUS",
   "Financeiro & Pix",
   "Serviços",
   "Contratos",
   "Relatórios",
   "Radar SUS",
   "BPA automático"
  ],
  [
   "CRESCIMENTO",
   "Estúdio do Site",
   "Agência & API",
   "Pedágio"
  ],
  [
   "SISTEMA",
   "Meu perfil",
   "IA da clínica",
   "Configurações"
  ]
 ],
 "secoes": [
  {
   "texto": "NPS mês a mês",
   "box": {
    "x": 300,
    "y": 350,
    "w": 434,
    "h": 24
   },
   "css": {
    "fontSize": "16px",
    "fontWeight
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Saída do CA30, preparo e leituras da tela · [textos/CT30-2.txt](textos/CT30-2.txt)

```
# CT30 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
355:     CA30: painel lido de API4
356:   [OK] CA30 (R12; RN22, RN23, RN25): painel de 30 dias com 16 enviadas e 10 respondidas mostra NPS 60, 70/20/10% e taxa de 63% (10 de 16) [PRD₀ R11, R13] (735ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Título: Satisfação (NPS)
Card: NPS do período | 60 | Zona de qualidade · +30 vs. período anterior | Distribuição das 10 respostas | 70% Promotores (9–10) | 20% Neutros (7–8) | 10% Detratores (0–6) | Taxa de resposta | 63% | 10 de 16 pesquisas enviadas | Não enviadas: 4 (2 sem consentimento, 1 sem telefone válido, 1 WhatsApp desconectado) | 
Grupos do menu: [["OPERAÇÃO", "Raio-X do Dia", "Atendimentos", "Agenda Blindada", "Conversas"], ["PACIENTES", "Pacientes", "CRM Kanban", "Recuperação", "Satisfação (NPS)"], ["CAIXA & SUS", "Financeiro & Pix", "Serviços", "Contratos", "Relatórios", "Radar SUS", "BPA automático"], ["CRESCIMENTO", "Estúdio do Site", "Agência & API", "Pedágio"], ["SISTEMA", "Meu perfil", "IA da clínica", "Configurações"]]
Material: .factor/iniciativas/pulso-nps-01/prototipo/01-painel-nps.png (commit 54512f2), cópia em prints/material-T1-2.png
Leituras computadas: textos/CT30-estilo-2.json
```

**Evidência (print):** Material 01-painel-nps.png · [prints/material-T1-2.png](prints/material-T1-2.png)

![Material 01-painel-nps.png](prints/material-T1-2.png)

### CT31 · CA31 · Aprovado

**Requisito:** Os cards, o gráfico mês a mês, a tabela por profissional e os comentários aparecem renderizados em até 2 s do início da navegação.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** Os cards, o gráfico mês a mês, a tabela por profissional e os comentários aparecem renderizados em até 2 s do início da navegação.
- **Observado:** Clínica com 10.000 respostas (contagem lida no banco); três medidas no Chromium do pedido de navegação aos cards, gráfico mês a mês, tabela por profissional (8 linhas) e comentários (20) renderizados: 621/525/539 ms, todas abaixo de 2 s. Na terceira, print do painel Satisfação (NPS) com NPS −46, 1680 respostas no período padrão de 30 dias, gráfico, tabela e comentários (não o assistente). O painel Performance do DevTools foi substituído pela medida por script (performance.now).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA31 (NPS, RNF1): com 10.000 respostas, API4 devolve c…» de scripts/nps-tests/parte-4-painel.mjs
3. Abrir o painel Satisfação (NPS) com o painel Performance do Chromium gravando e medir do início da navegação até cards, gráfico, tabela e comentários renderizados
4. Repetir a medida 3 vezes, registrar as três e tirar print da tela renderizada e do painel Performance

**Evidência (print):** Painel renderizado na terceira medida, 10.000 respostas · [prints/CT31-2.png](prints/CT31-2.png)

![Painel renderizado na terceira medida, 10.000 respostas](prints/CT31-2.png)

**Evidência (texto):** Saída do CA31 e medidas · [textos/CT31-2.txt](textos/CT31-2.txt)

```
# CT31 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
311:     CA31: massa 1244 ms; API4 14/12/12 ms (mediana 12); API5 página 2 3 ms
312:   [OK] CA31 (NPS, RNF1): com 10.000 respostas, API4 devolve cards, série, tabela por profissional e comentários numa ida, bem abaixo de 2 s (1956ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Contagem de respostas da clínica (nps_responses, SELECT COUNT): 10000
Tempos do pedido de navegação (performance.timeOrigin) até h1 Satisfação (NPS), 3 cards, NPS mês a mês, linhas da tabela por profissional e comentários renderizados (waitForFunction a cada 10 ms): 621/525/539 ms
Terceira medida: {"titulo": "Satisfação (NPS)", "card": "NPS do período | −46 | Zona crítica · −1 vs. período anterior | Distribuição das 1680 respostas | 18% Promotores (9–10) | 18% Neutros (7–8) | 64% Detratores (0–6) | Taxa de resposta | 100% | 1680 de 1680 pesquisas enviadas | ", "linhasTabela": 8, "comentarios": 20}
Ambiente: Linux 1b5997c9-8fc2-432e-ada3-8f8633ddfade 7.0.0-44-generic #44~24.04.1-Ubuntu SMP PREEMPT_DYNAMIC Tue Nov 10 20:33:11 UTC 2 x86_64 Linux | 96 | NAME="Alpine Linux" | ID=alpine | 
```

### CT32 · CA32 · Aprovado

**Requisito:** Primeira: NPS — (e não 0). Segunda: NPS 100 com o aviso poucas respostas. Terceira: NPS 100 com o aviso poucas respostas. Quarta: NPS 100 sem o aviso.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** Primeira: NPS — (e não 0). Segunda: NPS 100 com o aviso poucas respostas. Terceira: NPS 100 com o aviso poucas respostas. Quarta: NPS 100 sem o aviso.
- **Observado:** Quatro clínicas, painel Satisfação (NPS) em cada print (não o assistente): 0 respostas NPS — (taxa 0%, 0 de 1); 1 resposta NPS 100 com 'poucas respostas'; 9 respostas NPS 100 com 'poucas respostas'; 10 respostas NPS 100 sem o aviso.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA32 (NPS): 0 respostas dá NPS — (não 0); 1 e 9 respos…» de scripts/nps-tests/parte-4-painel.mjs
3. Com a gestão de cada clínica, abrir o painel no período de 30 dias; tirar um print do card de NPS de cada uma
4. Conferir o valor do NPS e a presença do aviso poucas respostas em cada uma

**Evidência (print):** Card de NPS da clínica com 0 respostas · [prints/CT32-0-respostas-2.png](prints/CT32-0-respostas-2.png)

![Card de NPS da clínica com 0 respostas](prints/CT32-0-respostas-2.png)

**Evidência (print):** Card de NPS da clínica com 1 respostas · [prints/CT32-1-respostas-2.png](prints/CT32-1-respostas-2.png)

![Card de NPS da clínica com 1 respostas](prints/CT32-1-respostas-2.png)

**Evidência (print):** Card de NPS da clínica com 9 respostas · [prints/CT32-9-respostas-2.png](prints/CT32-9-respostas-2.png)

![Card de NPS da clínica com 9 respostas](prints/CT32-9-respostas-2.png)

**Evidência (print):** Card de NPS da clínica com 10 respostas · [prints/CT32-10-respostas-2.png](prints/CT32-10-respostas-2.png)

![Card de NPS da clínica com 10 respostas](prints/CT32-10-respostas-2.png)

**Evidência (texto):** Saída do CA32 e leituras das quatro clínicas · [textos/CT32-2.txt](textos/CT32-2.txt)

```
# CT32 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
298:   [OK] CA32 (NPS): 0 respostas dá NPS — (não 0); 1 e 9 respostas dão 100 com poucas respostas; 10 dão 100 sem o aviso (2533ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
0 respostas: Satisfação (NPS) · NPS do período | — | Distribuição das 0 respostas | — Promotores (9–10) | — Neutros (7–8) | — Detratores (0–6) | Taxa de resposta | 0% | 0 de 1 pesquisas enviadas | 
1 respostas: Satisfação (NPS) · NPS do período | 100 | Zona de excelência | poucas respostas | Distribuição das 1 respostas | 100% Promotores (9–10) | 0% Neutros (7–8) | 0% Detratores (0–6) | Taxa de resposta | 100% | 1 de 1 pesquisas enviadas | 
9 respostas: Satisfação (NPS) · NPS do período | 100 | Zona de excelência | poucas respostas | Distribuição das 9 respostas | 100% Promotores (9–10) | 0% Neutros (7–8) | 0% Detratores (0–6) | Taxa de resposta | 100% | 9 de 9 pesquisas enviadas | 
10 respostas: Satisfação (NPS) · NPS do período | 100 | Zona de excelência | Distribuição das 10 respostas | 100% Promotores (9–10) | 0% Neutros (7–8) | 0% Detratores (0–6) | Taxa de resposta | 100% | 10 de 10 pesquisas enviadas | 
```

### CT33 · CA33 · Aprovado

**Requisito:** O card de NPS mostra 60 e a variação de +30 pontos em relação ao período anterior.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** O card de NPS mostra 60 e a variação de +30 pontos em relação ao período anterior.
- **Observado:** Painel Satisfação (NPS) com 30 dias: card NPS 60, Zona de qualidade · +30 vs. período anterior (30 dias anteriores com 5/3/2 = NPS 30).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA33 (NPS): NPS 60 nos últimos 30 dias e 30 nos 30 ant…» de scripts/nps-tests/parte-4-painel.mjs
3. Abrir o painel com o período de 30 dias; tirar print do card de NPS
4. Ler o NPS e a variação em relação ao período anterior

**Evidência (print):** Card de NPS 60 com +30 · [prints/CT33-2.png](prints/CT33-2.png)

![Card de NPS 60 com +30](prints/CT33-2.png)

**Evidência (texto):** Saída do CA33 e leitura do card · [textos/CT33-2.txt](textos/CT33-2.txt)

```
# CT33 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
299:   [OK] CA33 (NPS): NPS 60 nos últimos 30 dias e 30 nos 30 anteriores dão card 60 com variação de +30 pontos (625ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Card: NPS do período | 60 | Zona de qualidade · +30 vs. período anterior | Distribuição das 10 respostas | 70% Promotores (9–10) | 20% Neutros (7–8) | 10% Detratores (0–6) | Taxa de resposta | 63% | 10 de 16 pesquisas enviadas | Não enviadas: 4 (2 sem consentimento, 1 sem telefone válido, 1 WhatsApp desconectado) | 
```

### CT34 · CA34 · Aprovado

**Requisito:** Dr. A: NPS 67, com 83% promotores, 0% neutros e 17% detratores. Retorno: NPS 50, com 50% promotores, 50% neutros e 0% detratores. 7 dias: NPS —.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** Dr. A: NPS 67, com 83% promotores, 0% neutros e 17% detratores. Retorno: NPS 50, com 50% promotores, 50% neutros e 0% detratores. 7 dias: NPS —.
- **Observado:** Painel Satisfação (NPS) com o filtro aplicado em cada print: Dr. A NPS 67 com 83%/0%/17%; serviço Retorno NPS 50 com 50%/50%/0%; Últimos 7 dias NPS — (0 respostas). Dr. A e Retorno mostram também 'poucas respostas'.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA34 (NPS): filtro Dr. A dá NPS 67 (83%/0%/17%), serviço…» de scripts/nps-tests/parte-4-painel.mjs
3. Aplicar, um de cada vez, o filtro profissional Dr. A, o filtro serviço Retorno e o período de 7 dias; tirar print de cada
4. Ler NPS e distribuição em cada filtro

**Evidência (print):** Filtro profissional Dr. A · [prints/CT34-dr-a-2.png](prints/CT34-dr-a-2.png)

![Filtro profissional Dr. A](prints/CT34-dr-a-2.png)

**Evidência (print):** Filtro serviço Retorno · [prints/CT34-retorno-2.png](prints/CT34-retorno-2.png)

![Filtro serviço Retorno](prints/CT34-retorno-2.png)

**Evidência (print):** Período Últimos 7 dias · [prints/CT34-7-dias-2.png](prints/CT34-7-dias-2.png)

![Período Últimos 7 dias](prints/CT34-7-dias-2.png)

**Evidência (texto):** Saída do CA34 e leituras dos três filtros · [textos/CT34-2.txt](textos/CT34-2.txt)

```
# CT34 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
300:   [OK] CA34 (NPS): filtro Dr. A dá NPS 67 (83%/0%/17%), serviço Retorno dá 50 (50%/50%/0%) e 7 dias dá — (629ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Dr. A: NPS do período | 67 | Zona de qualidade | poucas respostas | Distribuição das 6 respostas | 83% Promotores (9–10) | 0% Neutros (7–8) | 17% Detratores (0–6) | Taxa de resposta | 100% | 6 de 6 pesquisas enviadas | 
Retorno: NPS do período | 50 | Zona de aperfeiçoamento | poucas respostas | Distribuição das 4 respostas | 50% Promotores (9–10) | 50% Neutros (7–8) | 0% Detratores (0–6) | Taxa de resposta | 100% | 4 de 4 pesquisas enviadas | 
7 dias: NPS do período | — | Distribuição das 0 respostas | — Promotores (9–10) | — Neutros (7–8) | — Detratores (0–6) | Taxa de resposta | — | 0 de 0 pesquisas enviadas | 
```

### CT35 · CA35 · Aprovado

**Requisito:** Todos recebem 403 e nenhum dado do painel da clínica A é devolvido; com o usuário gestao da clínica A, a mesma rota devolve os dados.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** Todos recebem 403 e nenhum dado do painel da clínica A é devolvido; com o usuário gestao da clínica A, a mesma rota devolve os dados.
- **Observado:** Teste CA35 \[OK\]. GET /api/admin/nps/painel da clínica A: 403 sem dados para gestão da B, recepção, enfermagem e profissional; 200 com os dados para a gestão da A. GET /api/admin/nps/comentarios: 403 para gestão da B, recepção e enfermagem; 200 para o profissional da A (RN34: só as próprias consultas) e para a gestão da A.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA35 (NPS): gestão da clínica B, recepção, enfermagem e profissional…» de scripts/nps-tests/parte-4-painel.mjs
3. Chamar as rotas do painel NPS da clínica A com cada um dos quatro usuários
4. Chamar as mesmas rotas com o usuário gestao da clínica A

**Evidência (texto):** Comando, trecho literal da saída da Fase 4 e leitura da tela · [textos/CT35.txt](textos/CT35.txt)

```
$ npm run build && npm test  (saida completa em saidas/pulso-express-1.txt; commit 9761d5e2a3ca774b9ce18424867704484ce5d775)
  [OK] CA35 (NPS): gestão da clínica B, recepção, enfermagem e profissional da clínica A recebem 403 sem dados; a gestão da clínica A recebe os dados (3110ms)

Chamadas à API da entrega (app de verificação 127.0.0.1:4411):
GET /api/admin/nps/painel?periodo=30 (usuário gestaoB, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Voce nao tem acesso a esta clinica.","code":"CLINIC_FORBIDDEN"}

GET /api/admin/nps/comentarios?filtro=todos&periodo=30 (usuário gestaoB, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Voce nao tem acesso a esta clinica.","code":"CLINIC_FORBIDDEN"}

GET /api/admin/nps/painel?periodo=30 (usuário recepcao, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}

GET /api/admin/nps/comentarios?filtro=todos&periodo=30 (usuário recepcao, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Os comentários do NPS não estão liberados para o seu acesso.","code":"NPS_COMMENTS_FORBIDDEN"}

GET /api/admin/nps/painel?periodo=30 (usuário enfermagem, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}

GET /api/admin/nps/comentarios?filtro=todos&periodo=30 (usuário enfermagem, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}

GET /api/admin/nps/painel?periodo=30 (usuário profissional, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 403
-> corpo: {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}

GET /api/admin/nps/comentarios?filtro=todos&periodo=30 (usuário profissional, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 200
-> corpo: {"totais":{"todos":6,"detratores":1,"comComentario":1},"itens":[{"id":"rsp_p4_a9","nota":10,"faixa":"promotor","comentario":null,"opcoes":[],"pacienteAbreviado":"Paciente T.","servico":"Consulta","profissional":"Dr. A","respondidaEm":"2026-12-09T12:00:00.000Z"},{"id":"rsp_p4_ac","nota":10,"faixa":"p

GET /api/admin/nps/painel?periodo=30 (usuário gestaoA, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 200
-> corpo: {"vazio":false,"npsAtivo":true,"periodo":{"inicio":"2026-11-17T13:00:00.001Z","fim":"2026-12-17T13:00:00.001Z","anteriorInicio":"2026-10-18T13:00:00.001Z","anteriorFim":"2026-11-17T13:00:00.001Z"},"nps":{"valor":60,"variacao":null,"respostas":10,"poucasRespostas":false,"classificacao":"qualidade"},"

GET /api/admin/nps/comentarios?filtro=todos&periodo=30 (usuário gestaoA, X-Clinic-Id da clínica A, cookie de sessão real)
-> HTTP 200
-> corpo: {"totais":{"todos":10,"detratores":1,"comComentario":1},"itens":[{"id":"rsp_p4_a9","nota":10,"faixa":"promotor","comentario":null,"opcoes":[],"pacienteAbreviado":"Paciente T.","servico":"Consulta","profissional":"Dr. A","respondidaEm":"2026-12-09T12:00:00.000Z"},{"id":"rsp_p4_ac","nota":10,"faixa":"
```

### CT36 · CA36 · Aprovado

**Requisito:** O card Taxa de resposta continua em 63% (10 de 16) e mostra a linha de não enviadas com 2 sem consentimento, 1 sem telefone válido e 1 WhatsApp desconectado; o texto "aparecem no relatório" não aparece.

- **Resultado:** Aprovado
- **História:** H28 · Como gestão, quero ver no card Taxa de resposta a linha das pesquisas não enviadas no período, por motivo, no lugar do texto "aparecem no relatório".
- **Resultado esperado:** O card Taxa de resposta continua em 63% (10 de 16) e mostra a linha de não enviadas com 2 sem consentimento, 1 sem telefone válido e 1 WhatsApp desconectado; o texto "aparecem no relatório" não aparece.
- **Observado:** Card Taxa de resposta: 63%, 10 de 16 pesquisas enviadas, 'Não enviadas: 4 (2 sem consentimento, 1 sem telefone válido, 1 WhatsApp desconectado)'; o texto 'aparecem no relatório' não está na página.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA36 (NPS): taxa continua 63% (10 de 16) com a linha d…» de scripts/nps-tests/parte-4-painel.mjs
3. Abrir o painel com o período de 30 dias; tirar print do card Taxa de resposta
4. Ler a taxa, a linha de não enviadas por motivo e procurar o texto "aparecem no relatório"

**Evidência (print):** Card Taxa de resposta · [prints/CT36-2.png](prints/CT36-2.png)

![Card Taxa de resposta](prints/CT36-2.png)

**Evidência (texto):** Saída do CA36 e leitura do card · [textos/CT36-2.txt](textos/CT36-2.txt)

```
# CT36 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
303:   [OK] CA36 (NPS): taxa continua 63% (10 de 16) com a linha de não enviadas 2 sem consentimento, 1 sem telefone válido e 1 WhatsApp desconectado (628ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Card: NPS do período | 60 | Zona de qualidade · +30 vs. período anterior | Distribuição das 10 respostas | 70% Promotores (9–10) | 20% Neutros (7–8) | 10% Detratores (0–6) | Taxa de resposta | 63% | 10 de 16 pesquisas enviadas | Não enviadas: 4 (2 sem consentimento, 1 sem telefone válido, 1 WhatsApp desconectado) | 
Contém 'aparecem no relatório': False
```

### CT37 · CA37 · Aprovado

**Requisito:** O gráfico mês a mês mostra os 6 meses de julho a dezembro de 2026; julho, agosto, setembro, outubro e dezembro com NPS 50; novembro sem valor (—), nunca 0.

- **Resultado:** Aprovado
- **História:** H29 · Como gestão, quero o gráfico de NPS mês a mês dos últimos 6 meses e a tabela por profissional com respostas, detratores e NPS.
- **Resultado esperado:** O gráfico mês a mês mostra os 6 meses de julho a dezembro de 2026; julho, agosto, setembro, outubro e dezembro com NPS 50; novembro sem valor (—), nunca 0.
- **Observado:** Gráfico NPS mês a mês com Jul, Ago, Set, Out, Nov, Dez: 50, 50, 50, 50, —, 50 (novembro sem valor, não 0).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA37 (NPS): série mês a mês de julho a dezembro de 202…» de scripts/nps-tests/parte-4-painel.mjs
3. Abrir o painel a 1280 px; tirar print do gráfico mês a mês
4. Ler os seis meses e o valor de novembro

**Evidência (print):** Gráfico mês a mês julho a dezembro de 2026 · [prints/CT37-2.png](prints/CT37-2.png)

![Gráfico mês a mês julho a dezembro de 2026](prints/CT37-2.png)

**Evidência (texto):** Saída do CA37 e leitura do gráfico · [textos/CT37-2.txt](textos/CT37-2.txt)

```
# CT37 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
304:   [OK] CA37 (NPS): série mês a mês de julho a dezembro de 2026, com NPS 50 nos meses com resposta e novembro — (nunca 0) (601ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Gráfico: NPS mês a mês | 50 | 50 | 50 | 50 | — | 50 | Jul | Ago | Set | Out | Nov | Dez | 
```

### CT38 · CA38 · Aprovado

**Requisito:** Dr. A aparece com 6 respostas, 1 detrator e NPS 67; Dr. B com 4 respostas, 0 detratores e NPS 50.

- **Resultado:** Aprovado
- **História:** H29 · Como gestão, quero o gráfico de NPS mês a mês dos últimos 6 meses e a tabela por profissional com respostas, detratores e NPS.
- **Resultado esperado:** Dr. A aparece com 6 respostas, 1 detrator e NPS 67; Dr. B com 4 respostas, 0 detratores e NPS 50.
- **Observado:** Tabela Por profissional: Dr. A 6 respostas, 1 detrator, NPS 67; Dr. B 4 respostas, 0 detratores, NPS 50.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA38 (NPS): tabela por profissional com Dr. A 6 respos…» de scripts/nps-tests/parte-4-painel.mjs
3. Abrir o painel com 30 dias; tirar print da tabela por profissional
4. Ler respostas, detratores e NPS de cada linha

**Evidência (print):** Tabela por profissional · [prints/CT38-2.png](prints/CT38-2.png)

![Tabela por profissional](prints/CT38-2.png)

**Evidência (texto):** Saída do CA38 e leitura da tabela · [textos/CT38-2.txt](textos/CT38-2.txt)

```
# CT38 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
305:   [OK] CA38 (NPS): tabela por profissional com Dr. A 6 respostas, 1 detrator, NPS 67 e Dr. B 4 respostas, 0 detratores, NPS 50 (610ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Profissional Respostas Detratores NPS
Dr. A 6 1 67
Dr. B 4 0 50
```

### CT39 · CA39 · Reprovado

**Requisito:** Todos lista as 10 respostas; Detratores lista só a de nota 3; Com comentário lista as 4 com comentário; a de nota 3 mostra nota 3, "Esperei muito", Maria S., Consulta e 10/12/2026.

- **Resultado:** Reprovado
- **História:** H30 · Como gestão, quero ler os comentários recentes com os filtros Todos, Detratores e Com comentário, com nota, texto, nome abreviado, serviço e data.
- **Resultado esperado:** Todos lista as 10 respostas; Detratores lista só a de nota 3; Com comentário lista as 4 com comentário; a de nota 3 mostra nota 3, "Esperei muito", Maria S., Consulta e 10/12/2026.
- **Observado:** Painel Satisfação (NPS) em cada print. Todos lista 10, Detratores só a nota 3, Com comentário as 4 com comentário. A linha da nota 3 mostra 3, “Esperei muito”, Maria S. · Consulta · 10/12, 12:00 e o selo Detrator: a data aparece como 10/12, 12:00, sem o ano 2026 do esperado (10/12/2026). Com a decisão do PM (data com o ano, dd/mm/aaaa), a falha do DF6 persiste.
- **Defeitos:** DF6

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar os dois testes «CA39 (NPS)…» de scripts/nps-tests/parte-4-painel.mjs (Carregar mais com cursor; filtros Todos, Detratores e Com comentário)
3. Aplicar, um de cada vez, os filtros Todos, Detratores e Com comentário nos comentários recentes; tirar print de cada
4. Ler a lista de cada filtro e o item de nota 3

**Evidência (print):** Filtro Todos · [prints/CT39-todos-2.png](prints/CT39-todos-2.png)

![Filtro Todos](prints/CT39-todos-2.png)

**Evidência (print):** Filtro Detratores · [prints/CT39-detratores-2.png](prints/CT39-detratores-2.png)

![Filtro Detratores](prints/CT39-detratores-2.png)

**Evidência (print):** Filtro Com comentário · [prints/CT39-com-comentario-2.png](prints/CT39-com-comentario-2.png)

![Filtro Com comentário](prints/CT39-com-comentario-2.png)

**Evidência (texto):** Saída do CA39 e linhas lidas em cada filtro · [textos/CT39-2.txt](textos/CT39-2.txt)

```
# CT39 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
309:   [OK] CA39 (NPS): filtros Todos (10), Detratores (só a nota 3) e Com comentário (4); a nota 3 mostra 3, Esperei muito, Maria S., Consulta e 10/12/2026 (623ms)
310:   [OK] CA39 (NPS): Carregar mais com cursor (respondida_em, id) não repete nem pula itens com a mesma data, e os totais valem em toda página (613ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Todos: 3 “Esperei muito” Maria S. · Consulta · 10/12, 12:00 Detrator || 10 “Atendimento excelente” Paciente T. · Consulta · 09/12, 09:00 Promotor || 10 Sem comentário Paciente T. · Consulta · 07/12, 09:00 Promotor || 10 Sem comentário Paciente T. · Consulta · 05/12, 09:00 Promotor || 9 “Muito bom” Paciente T. · Consulta · 03/12, 09:00 Promotor || 9 Sem comentário Paciente T. · Consulta · 01/12, 09:00 Promotor || 10 Sem comentário Paciente T. · Retorno · 27/11, 09:00 Promotor || 9 Sem comentário Paciente T. · Retorno · 25/11, 09:00 Promotor || 8 “Poderia ser mais rápido” Paciente T. · Retorno · 23/11, 09:00 Neutro || 7 Sem comentário Paciente T. · Retorno · 21/11, 09:00 Neutro
Detratores: 3 “Esperei muito” Maria S. · Consulta · 10/12, 12:00 Detrator
Com comentário: 3 “Esperei muito” Maria S. · Consulta · 10/12, 12:00 Detrator || 10 “Atendimento excelente” Paciente T. · Consulta · 09/12, 09:00 Promotor || 9 “Muito bom” Paciente T. · Consulta · 03/12, 09:00 Promotor || 8 “Poderia ser mais rápido” Paciente T. · Retorno · 23/11, 09:00 Neutro
```

### CT40 · CA40 · Aprovado

**Requisito:** O painel mostra o estado vazio com a explicação, sem números zerados; o atalho abre Configurações na seção Pesquisa de satisfação (NPS).

- **Resultado:** Aprovado
- **História:** H31 · Como gestão de uma clínica sem pesquisas, quero o estado vazio do painel com explicação e atalho para Configurações.
- **Resultado esperado:** O painel mostra o estado vazio com a explicação, sem números zerados; o atalho abre Configurações na seção Pesquisa de satisfação (NPS).
- **Observado:** Painel Satisfação (NPS) no estado vazio (não o assistente): 'Ainda não há pesquisas de satisfação' com a explicação e o botão 'Configurar a Pesquisa de satisfação (NPS)', sem números zerados. O atalho abre /admin/configuracoes#nps com a seção Pesquisa de satisfação (NPS) no topo (top 24 px).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar o teste «CA40 (R18): clínica sem nenhuma pesquisa mostra o esta…» de scripts/nps-tests/parte-8-painel.mjs
3. Abrir o painel Satisfação (NPS); tirar print do estado vazio
4. Clicar no atalho do estado vazio; tirar print de onde ele abre

**Evidência (print):** Estado vazio do painel · [prints/CT40-vazio-2.png](prints/CT40-vazio-2.png)

![Estado vazio do painel](prints/CT40-vazio-2.png)

**Evidência (print):** Configurações aberta pelo atalho na seção NPS · [prints/CT40-atalho-2.png](prints/CT40-atalho-2.png)

![Configurações aberta pelo atalho na seção NPS](prints/CT40-atalho-2.png)

**Evidência (texto):** Saída do CA40, estado vazio e destino do atalho · [textos/CT40-2.txt](textos/CT40-2.txt)

```
# CT40 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
361:     CA40: painel lido de API4
362:   [OK] CA40 (R18): clínica sem nenhuma pesquisa mostra o estado vazio com a explicação, sem números zerados, e o atalho abre Configurações na seção Pesquisa de satisfação (NPS) (714ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Corpo: Satisfação (NPS) | Pesquisa enviada pelo WhatsApp depois de cada consulta realizada. | Ainda não há pesquisas de satisfação | Com a pesquisa ligada, o paciente recebe pelo WhatsApp, depois de cada consulta realizada, a pergunta de 0 a 10 sobre o atendimento. As respostas aparecem aqui. | Configurar a Pesquisa de satisfação (NPS)
Destino do atalho: http://127.0.0.1:44605/admin/configuracoes#nps
Seção: {"id": "nps", "top": 24, "texto": "Pesquisa de satisfação (NPS)\nPergunta de 0 a 10 pelo WhatsApp depois que a consu"}
```

### CT41 · CA41 · Aprovado

**Requisito:** O item Satisfação (NPS) está no grupo Pacientes, sem o selo NOVO do protótipo, e o clique abre o painel Satisfação (NPS).

- **Resultado:** Aprovado
- **História:** H32 · Como gestão, quero o item Satisfação (NPS) no grupo Pacientes do menu lateral, que abre o painel.
- **Resultado esperado:** O item Satisfação (NPS) está no grupo Pacientes, sem o selo NOVO do protótipo, e o clique abre o painel Satisfação (NPS).
- **Observado:** Teste CA41 \[OK\]. Conta demo admin@pulso.clinic: grupo Pacientes com CRM Kanban, Recuperação e Satisfação (NPS), sem selo NOVO; o clique abre /admin/nps com o título Satisfação (NPS).

**O que foi feito**

1. Abrir o menu lateral e expandir o grupo Pacientes; tirar print do menu
2. Conferir se o item Satisfação (NPS) está no grupo Pacientes e se há selo NOVO ao lado dele
3. Clicar em Satisfação (NPS); tirar print da tela aberta

**Evidência (texto):** Comando, trecho literal da saída da Fase 4 e leitura da tela · [textos/CT41.txt](textos/CT41.txt)

```
$ npm run build && npm test  (saida completa em saidas/pulso-express-1.txt; commit 9761d5e2a3ca774b9ce18424867704484ce5d775)
  [OK] CA41 (R34): Satisfação (NPS) está no grupo Pacientes da gestão, sem selo NOVO, e o clique abre o painel (1ms)

Leitura da tela (Chromium 1280 px, app da entrega com o preparo de _parte-4-cenarios.mjs):
{
 "login": 200,
 "conta": "admin@pulso.clinic",
 "menu": {
  "itens": [
   "Pulso",
   "Buscar⌘K",
   "Gestão",
   "Consultório",
   "Raio-X do Dia",
   "Atendimentos",
   "Agenda Blindada",
   "Conversas",
   "Pacientes",
   "CRM Kanban",
   "Recuperação11",
   "Satisfação (NPS)",
   "Financeiro & Pix",
   "Serviços",
   "Contratos",
   "Relatórios",
   "Radar SUS",
   "BPA automático",
   "Estúdio do Site",
   "Agência & API",
   "Pedágio",
   "Meu perfil",
   "IA da clínica",
   "Configurações",
   "01:08Marcos Vinícius PradoRetorno de Exames & AjustesConcluída",
   "07:00Renata GuimarãesConsulta Cardiológica PreventivaConfirmada",
   "07:15Marcos Vinícius PradoRetorno de Exames & AjustesConfirmada",
   "07:30Camila RochaConsulta Clínica CompletaA confirmar",
   "08:00Beatriz VasconcelosBioimpedância + Plano AlimentarA confirmar",
   "Abrir Agenda Blindada",
   "Abrir painel NPS",
   "Ver na Recuperação",
   "Ajustar sinal Pix no site",
   "CRM",
   "Lead do Site (2)R$ 1.140,00",
   "Agendado (3)R$ 1.590,00",
   "Confirmado (Pix) (3)R$ 1.460,00",
   "Avaliado (2)R$ 4.000,00",
   "Em Tratamento (1)R$ 2.400,00",
   "Retorno VIP (3)R$ 1.370,00"
  ],
  "item": "Satisfação (NPS)",
  "seloNovo": false,
  "grupoDoItem": "Pulso | HM | Dra. Helena Vilar · Clínica Médica | Clínica Médica, Check-up & Longevidade | Dra. Helena Vilar · Clínica Médica | Instituto OdontoPrime | Buscar | ⌘K"
 },
 "depois": {
  "url": "/admin/nps",
  "titulo": "Satisfação (NPS)",
  "painel": true
 }
}
```

**Evidência (print):** Menu lateral da gestão (conta demo) com o grupo Pacientes expandido · [prints/CT41-menu.png](prints/CT41-menu.png)

![Menu lateral da gestão (conta demo) com o grupo Pacientes expandido](prints/CT41-menu.png)

**Evidência (print):** Tela aberta pelo clique em Satisfação (NPS) · [prints/CT41-painel.png](prints/CT41-painel.png)

![Tela aberta pelo clique em Satisfação (NPS)](prints/CT41-painel.png)

### CT42 · CA42 · Reprovado

**Requisito:** Os grupos operacao, pacientes, faturamento, crescimento e sistema e todos os itens de 54512f2 continuam, na mesma ordem, com Recuperação no grupo Pacientes; a única diferença é o item Satisfação (NPS) no grupo Pacientes da gestão.

- **Resultado:** Reprovado
- **História:** H34 · Como equipe, quero que o menu lateral mantenha os grupos e itens existentes, com Recuperação no grupo Pacientes (preservar).
- **Resultado esperado:** Os grupos operacao, pacientes, faturamento, crescimento e sistema e todos os itens de 54512f2 continuam, na mesma ordem, com Recuperação no grupo Pacientes; a única diferença é o item Satisfação (NPS) no grupo Pacientes da gestão.
- **Observado:** Grupos e itens de 54512f2 continuam na mesma ordem nos quatro acessos, com Recuperação no grupo Pacientes da gestão. A gestão ganha só Satisfação (NPS) no grupo Pacientes; mas a recepção também ganha Detratores (NPS) e Comentários NPS no grupo Pacientes e o profissional (Dr. Rafael Nogueira) ganha Comentários NPS; a enfermagem fica igual.
- **Defeitos:** DF11

**O que foi feito**

1. Em cada versão e para cada um dos quatro acessos, abrir o menu lateral e registrar a lista de grupos e itens, na ordem; tirar print do menu de cada par
2. Comparar, acesso a acesso, os grupos operacao, pacientes, faturamento, crescimento e sistema e todos os itens de 54512f2
3. Conferir a posição de Recuperação e a única diferença entre as listas

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT42.txt](textos/CT42.txt)

```
# CT42 (CA42) · menu lateral por acesso nas duas versões
Menu lateral no Chromium a 1280 px, demo da referência 54512f2 na porta 4330 e da entrega 9761d5e2 na 4320; login por /admin?demo (gestão) e /admin?demo=<recepcao|enfermagem|medico>, conferido por GET /api/auth/me.
Commit testado: 9761d5e2a3ca774b9ce18424867704484ce5d775. Script: /tmp/factor/menu6.mjs (lista .fx-nav .fx-nav-group, na ordem).

gestao:
  referência: OPERAÇÃO: Raio-X do Dia, Atendimentos, Agenda Blindada, Conversas | PACIENTES: Pacientes, CRM Kanban, Recuperação | CAIXA & SUS: Financeiro & Pix, Serviços, Contratos, Relatórios, Radar SUS, BPA automático | CRESCIMENTO: Estúdio do Site, Agência & API, Pedágio | SISTEMA: Meu perfil, IA da clínica, Configurações
  entrega:    OPERAÇÃO: Raio-X do Dia, Atendimentos, Agenda Blindada, Conversas | PACIENTES: Pacientes, CRM Kanban, Recuperação, Satisfação (NPS) | CAIXA & SUS: Financeiro & Pix, Serviços, Contratos, Relatórios, Radar SUS, BPA automático | CRESCIMENTO: Estúdio do Site, Agência & API, Pedágio | SISTEMA: Meu perfil, IA da clínica, Configurações
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_admin","name":"Dra. Helena Vilar Teste","emai
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_admin","name":"Dra. Helena Vilar","email":"ad
recepcao:
  referência: (sem rótulo): Atendimentos, Agenda Blindada, Conversas | (sem rótulo): Pacientes, CRM Kanban | (sem rótulo): Contratos | (sem rótulo): Meu perfil
  entrega:    (sem rótulo): Atendimentos, Agenda Blindada, Conversas | (sem rótulo): Pacientes, CRM Kanban, Detratores (NPS), Comentários NPS | (sem rótulo): Contratos | (sem rótulo): Meu perfil
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_recepcao","name":"Rita Souza","email":"r
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_recepcao","name":"Rita Souza","email":"r
enfermagem:
  referência: (sem rótulo): Atendimentos, Agenda do dia | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  entrega:    (sem rótulo): Atendimentos, Agenda do dia | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_enfermagem","name":"Enf. Lia Martins","e
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_enfermagem","name":"Enf. Lia Martins","e
medico:
  referência: (sem rótulo): Atendimentos, Minha agenda | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  entrega:    (sem rótulo): Atendimentos, Minha agenda | (sem rótulo): Pacientes, Consulta SUS, Comentários NPS | (sem rótulo): Meu perfil
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_medico","name":"Dr. Rafael Nogueira","em
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_medico","name":"Dr. Rafael Nogueira","em

Diferenças (entrega menos referência): gestão + Satisfação (NPS) no grupo Pacientes; recepção + Detratores (NPS) e + Comentários NPS no grupo Pacientes; enfermagem nenhuma; profissional (medico) + Comentários NPS.
```

**Evidência (print):** Menu lateral (ref, gestao) a 1280 px · [prints/CT42-ref-gestao.png](prints/CT42-ref-gestao.png)

![Menu lateral (ref, gestao) a 1280 px](prints/CT42-ref-gestao.png)

**Evidência (print):** Menu lateral (entrega, gestao) a 1280 px · [prints/CT42-entrega-gestao.png](prints/CT42-entrega-gestao.png)

![Menu lateral (entrega, gestao) a 1280 px](prints/CT42-entrega-gestao.png)

**Evidência (print):** Menu lateral (ref, recepcao) a 1280 px · [prints/CT42-ref-recepcao.png](prints/CT42-ref-recepcao.png)

![Menu lateral (ref, recepcao) a 1280 px](prints/CT42-ref-recepcao.png)

**Evidência (print):** Menu lateral (entrega, recepcao) a 1280 px · [prints/CT42-entrega-recepcao.png](prints/CT42-entrega-recepcao.png)

![Menu lateral (entrega, recepcao) a 1280 px](prints/CT42-entrega-recepcao.png)

**Evidência (print):** Menu lateral (ref, enfermagem) a 1280 px · [prints/CT42-ref-enfermagem.png](prints/CT42-ref-enfermagem.png)

![Menu lateral (ref, enfermagem) a 1280 px](prints/CT42-ref-enfermagem.png)

**Evidência (print):** Menu lateral (entrega, enfermagem) a 1280 px · [prints/CT42-entrega-enfermagem.png](prints/CT42-entrega-enfermagem.png)

![Menu lateral (entrega, enfermagem) a 1280 px](prints/CT42-entrega-enfermagem.png)

**Evidência (print):** Menu lateral (ref, medico) a 1280 px · [prints/CT42-ref-medico.png](prints/CT42-ref-medico.png)

![Menu lateral (ref, medico) a 1280 px](prints/CT42-ref-medico.png)

**Evidência (print):** Menu lateral (entrega, medico) a 1280 px · [prints/CT42-entrega-medico.png](prints/CT42-entrega-medico.png)

![Menu lateral (entrega, medico) a 1280 px](prints/CT42-entrega-medico.png)

### CT43 · CA43 · Reprovado

**Requisito:** O card Satisfação do mês mostra NPS 60, variação +30 e a barra 70/20/10, iguais ao painel filtrado pelo mês de dezembro; mostra 3 detratores com o subtítulo "Nota 0–6 aguardando contato"; os atalhos abrem a aba Detratores da Recuperação e o painel NPS; cada seção T4-S01 a T4-S03 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).

- **Resultado:** Reprovado
- **História:** H35 · Como gestão, quero o card Satisfação do mês no Raio-X do Dia, com NPS e variação, distribuição, detratores aguardando contato ("Nota 0–6 aguardando contato") e atalhos para a Recuperação e o painel.
- **Resultado esperado:** O card Satisfação do mês mostra NPS 60, variação +30 e a barra 70/20/10, iguais ao painel filtrado pelo mês de dezembro; mostra 3 detratores com o subtítulo "Nota 0–6 aguardando contato"; os atalhos abrem a aba Detratores da Recuperação e o painel NPS; cada seção T4-S01 a T4-S03 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).
- **Observado:** Card Satisfação do mês na coluna direita: 10 respostas, NPS 60, +30 vs. mês anterior, NPS · zona de qualidade, barra 70/20/10 (204/58/29 px, #15803d, #a3acbd, #d45a14), 70% promotores, 20% neutros, 10% detratores, quadro 3 detratores aguardando contato com 'Nota 0–6 aguardando contato', Abrir painel NPS e Ver na Recuperação; igual ao painel filtrado por Dezembro de 2026 (NPS 60, +30, 70/20/10, 10 respostas). Chip Detratores 3 na fila (fundo rgb(255,245,246)); com ele, a fila mostra as 3 linhas Detrator (nota 3 Renata, nota 2 Juliana 'Ninguém retornou', nota 5 André 'Esperei 40 minutos', respondeu ontem, 18:10). Estrutura do card igual ao Material M7 (valores do Material são ilustração), sem selo NOVO; medidas dentro de 30 px. Abrir painel NPS abre /admin/nps (Satisfação (NPS)). Ver na Recuperação abre /admin/radar?aba=detratores com a aba Anti-No-Show 24h selecionada e a lista Anti-No-Show; a aba Detratores (NPS) 4 não fica aberta (prints/CT43-recuperacao.png).
- **Defeitos:** DF7

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA43 (NPS, R20; RN27, RN22): o card Satisfação do…» de scripts/nps-tests/parte-6-raiox.mjs
2. Abrir o Raio-X do Dia a 1280 px; tirar print da página inteira; ler NPS, variação, barra de distribuição e detratores no card Satisfação do mês
3. Abrir o painel NPS filtrado pelo mês de dezembro e comparar NPS e distribuição com o card
4. Conferir cada seção da Especificação (T4-S01 a T4-S03: card Satisfação do mês, chip e linha de detrator) com getComputedStyle e getBoundingClientRect, e que o resto da tela é o atual
5. Clicar em Ver na Recuperação; voltar e clicar em Abrir painel NPS; tirar print de onde cada atalho abre

**Evidência (print):** Raio-X do Dia a 1280x720 · [prints/CT43-raiox.png](prints/CT43-raiox.png)

![Raio-X do Dia a 1280x720](prints/CT43-raiox.png)

**Evidência (print):** Card Satisfação do mês · [prints/CT43-card.png](prints/CT43-card.png)

![Card Satisfação do mês](prints/CT43-card.png)

**Evidência (print):** Fila com o chip Detratores · [prints/CT43-chip-detratores.png](prints/CT43-chip-detratores.png)

![Fila com o chip Detratores](prints/CT43-chip-detratores.png)

**Evidência (print):** Destino de Ver na Recuperação: aba Anti-No-Show 24h selecionada · [prints/CT43-recuperacao.png](prints/CT43-recuperacao.png)

![Destino de Ver na Recuperação: aba Anti-No-Show 24h selecionada](prints/CT43-recuperacao.png)

**Evidência (print):** Painel NPS filtrado por Dezembro de 2026 · [prints/CT43-painel.png](prints/CT43-painel.png)

![Painel NPS filtrado por Dezembro de 2026](prints/CT43-painel.png)

**Evidência (texto):** getComputedStyle e caixas do card, chips e barra · [textos/CT43-estilo-2.json](textos/CT43-estilo-2.json)

```
{
 "card": {
  "box": [
   902,
   628,
   340,
   297
  ],
  "css": {
   "ff": "\"Manrope Variable\", Manrope, system-ui, ",
   "fw": "400",
   "fs": "14px",
   "color": "rgb(13, 20, 36)",
   "bg": "rgb(255, 255, 255)",
   "bgi": "none",
   "border": "0px none rgb(13, 20, 36)",
   "radius": "28px",
   "pad": "20px 22px"
  },
  "texto": "Satisfação do mês | 10 respostas | 60 | +30 vs. mês anterior | NPS · zona de qualidade | 70% promotores | 20% neutros | 10% detratores | 3 | 3 detratores aguardando contato | Nota 0–6 aguardando contato | Abrir painel NPS | Ver na Recuperação"
 },
 "filhos": [
  {
   "t": "Satisfação do mês",
   "cls": "bento-card-title",
   "style": null,
   "box": [
    924,
    648,
    138,
    24
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "750",
    "fs": "16px",
    "color": "rgb(13, 20, 36)",
    "bg": "rgba(0, 0, 0, 0)",
    "bgi": "none",
    "border": "0px none rgb(13, 20, 36)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "10 respostas",
   "cls": "raiox-nps-respostas",
   "style": null,
   "box": [
    1151,
    651,
    69,
    18
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "400",
    "fs": "12px",
    "color": "rgb(76, 86, 107)",
    "bg": "rgba(0, 0, 0, 0)",
    "bgi": "none",
    "border": "0px none rgb(76, 86, 107)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "60",
   "cls": "raiox-nps-valor",
   "style": null,
   "box": [
    924,
    680,
    51,
    44
   ],
   "css": {
    "ff": "\"Plus Jakarta Sans Local\", \"Plus Jakarta",
    "fw": "800",
    "fs": "44px",
    "color": "rgb(13, 20, 36)",
    "bg": "rgba(0, 0, 0, 0)",
    "bgi": "none",
    "border": "0px none rgb(13, 20, 36)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "+30 vs. mês anterior",
   "cls": "raiox-nps-delta",
   "style": null,
   "box": [
    985,
    704,
    134,
    24
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "800",
    "fs": "12px",
    "color": "rgb(21, 128, 61)",
    "bg": "rgb(231, 246, 236)",
    "bgi": "none",
    "border": "0px none rgb(21, 128, 61)",
    "radius": "999px",
    "pad": "3px 8px"
   }
  },
  {
   "t": "NPS · zona de qualidade",
   "cls": "raiox-nps-zona",
   "style": null,
   "box": [
    924,
    730,
    296,
    18
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "400",
    "fs": "12px",
    "color": "rgb(76, 86, 107)",
    "bg": "rgba(0, 0, 0, 0)",
    "bgi": "none",
    "border": "0px none rgb(76, 86, 107)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "",
   "cls": "is-promotor",
   "style": "width: 70%;",
   "box": [
    924,
    760,
    204,
    10
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "400",
    "fs": "14px",
    "color": "rgb(13, 20, 36)",
    "bg": "rgb(21, 128, 61)",
    "bgi": "none",
    "border": "0px none rgb(13, 20, 36)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "",
   "cls": "is-neutro",
   "style": "width: 20%;",
   "box": [
    1130,
    760,
    58,
    10
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "400",
    "fs": "14px",
    "color": "rgb(13, 20, 36)",
    "bg": "rgb(163, 172, 189)",
    "bgi": "none",
    "border": "0px none rgb(13, 20, 36)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "",
   "cls": "is-detrator",
   "style": "width: 10%;",
   "box": [
    1191,
    760,
    29,
    10
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
    "fw": "400",
    "fs": "14px",
    "color": "rgb(13, 20, 36)",
    "bg": "rgb(212, 90, 20)",
    "bgi": "none",
    "border": "0px none rgb(13, 20, 36)",
    "radius": "0px",
    "pad": "0px"
   }
  },
  {
   "t": "70%",
   "cls": "is-promotor",
   "style": null,
   "box": [
    924,
    778,
    27,
    18
   ],
   "css": {
    "ff": "\"Manrope Variable\", Manrope, system-ui, ",
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Saída do CA43, preparo, leituras e destinos dos atalhos · [textos/CT43-2.txt](textos/CT43-2.txt)

```
# CT43 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
## Saída da Fase 4
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
340:   [OK] CA43 (NPS, R20; RN27, RN22): o card Satisfação do mês mostra NPS 60, +30, barra 70/20/10, 3 detratores com o subtítulo Nota 0–6 aguardando contato e os dois atalhos [PRD₀ R11] (76ms)

## Na tela
Preparo: o mesmo do teste CA43 (scripts/nps-tests/_parte6-dados.mjs: limparNps, criarMes dez 7/2 + nota 5 novo, nov 5/3 + nota 2 novo há 20 dias, nota 4 contatado, nota 3 novo, nota 1 resolvido) gravado no banco da entrega 9761d5e2 de pé em 4340 (/tmp/factor/v1/ent.sqlite); gestão por demo-login; Chromium 1280x720.
GET /api/admin/nps/resumo-raio-x -> {"npsAtivo":true,"clinicaNome":"Dra. Helena Vilar · Clínica Médica","mes":{"nps":60,"variacao":30,"respostas":10,"classificacao":"qualidade","distribuicao":{"promotores":7,"neutros":2,"detratores":1}},"detratores":{"novos":3,"abertos":4},"itens":[{"id":"npd_t6_14231_21","nota":3,"servico":"Protocolo Metabólico & Nutrologia","profissional":"Dr. Rafael Nogueira","trecho":"","pacientePrimeiroNome":"Renata","telefone":"5511985093341","respondidaEm":"2026-10-20T15:00:00.000Z","consultaEm":"2026-10-20T12:00:00.000Z","entrouEm":"2026-10-20T15:00:00.000Z","atrasado":true},{"id":"npd_t6_14231_19","nota
Card: Satisfação do mês | 10 respostas | 60 | +30 vs. mês anterior | NPS · zona de qualidade | 70% promotores | 20% neutros | 10% detratores | 3 | 3 detratores aguardando contato | Nota 0–6 aguardando contato | Abrir painel NPS | Ver na Recuperação
Ver na Recuperação -> http://localhost:4340/admin/radar?aba=detratores · aba ativa: Anti-No-Show 24h
7
Abrir painel NPS -> http://localhost:4340/admin/nps · h1: Satisfação (NPS)
Opções de período: ["Últimos 7 dias","Últimos 30 dias","Últimos 90 dias","Dezembro de 2026","Novembro de 2026","Outubro de 2026","Setembro de 2026","Agosto de 2026","Julho de 2026"]
Painel com período 'Dezembro de 2026': NPS do período | 60 | Zona de qualidade · +30 vs. mês anterior | Distribuição das 10 respostas | 70% Promotores (9–10) | 20% Neutros (7–8) | 10% Detratores (0–6) | Taxa de resposta | 100% | 10 de 10 pesquisas enviadas | 
Fila com o chip Detratores: Fila de ação imediata | Priorizada por urgência e dinheiro em jogo agora | Ver tudo no Radar | Todas | 12 | Sinal Pix | 6 | Recepção | 4 | Orçamentos | 2 | Retornos | 0 | Detratores | 3 | 3 | Renata | Nota 3 · Protocolo Metabólico & Nutrologia | Detrator | respondeu 20/10, 12:00 | WhatsApp | 2 | Juliana | Nota 2 · Consulta Clínica Completa · “Ninguém retornou” | Detrator | respondeu 27/11, 12:19 | WhatsApp | 5 | André | Nota 5 · Consulta Cardiológica Preventiva · “Esperei 40 minutos” | Detrator | respondeu ontem, 18:10 | WhatsApp | Agenda de hoje | 20 horários | Dom | 13 | Seg | 14 | Ter | 15 | Qua | 16 | Qui | 17 | Sex | 18 | Sáb | 19 | 08:30 | Ricardo Peixoto | Consulta Cardiológica Preventiva | Concluída | 09:10 | Carlos Eduardo Menezes | Consulta Clínica Completa | Concluída | 09:30 | Mariana Albuquerque | Check-up Executivo + ECG | Chamada TV | 10:00 | Juliana Ferraz | Protocolo Met
Leituras: textos/CT43-estilo-2.json; Material: prints/material-T4-2.png (a cópia de 508.589 bytes, prints/material-T4.png, saiu da pasta nesta passada)
```

**Evidência (print):** Material 04-raio-x-alterado.png dentro de 300 KB · [prints/material-T4-2.png](prints/material-T4-2.png)

![Material 04-raio-x-alterado.png dentro de 300 KB](prints/material-T4-2.png)

### CT44 · CA44 · Aprovado

**Requisito:** O chip mostra Detratores (13), igual ao total de Novo da aba Detratores; cada item mostra nota, serviço, trecho do comentário e o botão de WhatsApp; o item Contatado não aparece.

- **Resultado:** Aprovado
- **História:** H36 · Como gestão, quero o chip Detratores (n) na Fila de ação imediata do Raio-X, com nota, serviço, trecho do comentário e botão de WhatsApp em cada item.
- **Resultado esperado:** O chip mostra Detratores (13), igual ao total de Novo da aba Detratores; cada item mostra nota, serviço, trecho do comentário e o botão de WhatsApp; o item Contatado não aparece.
- **Observado:** Testes CA44 \[OK\] (2) na saída da Fase 4. Raio-X do Dia: chip Detratores 13; a lista mostra 13 linhas, cada uma com nota, serviço, trecho do comentário entre aspas e botão WhatsApp (13 botões); o item Contatado (Já contatado) não aparece. Aba Detratores (NPS) da Recuperação: 13 itens Novo de 14 (o 14º é o Contatado), igual ao chip.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA44 (NPS, R21; RN27, RN15): o chip mostra Detrat…» de scripts/nps-tests/parte-6-raiox.mjs
2. Abrir o Raio-X do Dia com a gestão e clicar no chip Detratores; tirar print do chip e da lista
3. Abrir a aba Detratores da Recuperação e ler o total de itens Novo
4. Ler em cada item da lista a nota, o serviço, o trecho do comentário e o botão de WhatsApp

**Evidência (texto):** Saída da Fase 4 (CA44) e leituras do chip, da lista e da aba · [textos/CT44.txt](textos/CT44.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA44 (NPS, R21; API6): com 13 Novo e 1 Contatado, GET /api/admin/nps/resumo-raio-x devolve detratores.novos 13 e os 13 itens, sem o Contatado (19ms)
  [OK] CA44 (NPS, R21; RN27, RN15): o chip mostra Detratores (13) e cada linha da lista mostra nota, serviço, trecho e WhatsApp, sem o Contatado [PRD₀ R9] (62ms)

Tela: chip = Detratores 13
linhas da lista (13):
Nota 0 · Retorno · “Comentário do detrator 1”
Nota 1 · Retorno · “Comentário do detrator 2”
Nota 2 · Retorno · “Comentário do detrator 3”
Nota 3 · Consulta Cardiológica Preventiva · “Comentário do detrator 4”
Nota 4 · Bioimpedância + Plano Alimentar · “Comentário do detrator 5”
Nota 5 · Consulta · “Comentário do detrator 6”
Nota 6 · Consulta · “Comentário do detrator 7”
Nota 0 · Consulta · “Comentário do detrator 8”
Nota 1 · Consulta · “Comentário do detrator 9”
Nota 2 · Consulta · “Comentário do detrator 10”
Nota 3 · Consulta · “Comentário do detrator 11”
Nota 4 · Retorno de Exames & Ajustes · “Comentário do detrator 12”
Nota 5 · Consulta Clínica Completa · “Comentário do detrator 13”
botões WhatsApp na tela: 13
Aba: Detratores (NPS) 14; itens Novo na aba: 13 de 14
```

**Evidência (print):** Raio-X com o chip Detratores ativo e a lista · [prints/CT44.png](prints/CT44.png)

![Raio-X com o chip Detratores ativo e a lista](prints/CT44.png)

**Evidência (print):** Aba Detratores (NPS) da Recuperação com os itens Novo · [prints/CT44-aba-detratores.png](prints/CT44-aba-detratores.png)

![Aba Detratores (NPS) da Recuperação com os itens Novo](prints/CT44-aba-detratores.png)

### CT45 · CA45 · Aprovado

**Requisito:** Todos os campos da resposta de 54512f2 continuam presentes com os mesmos valores; immediateActions tem no máximo 12 itens; os cartões e os cinco chips existentes mostram os mesmos números e itens nas duas versões.

- **Resultado:** Aprovado
- **História:** H37 · Como gestão, quero que o Raio-X mantenha os cartões, os cinco chips existentes e o contrato de GET /api/admin/overview, com immediateActions até 12 (preservar).
- **Resultado esperado:** Todos os campos da resposta de 54512f2 continuam presentes com os mesmos valores; immediateActions tem no máximo 12 itens; os cartões e os cinco chips existentes mostram os mesmos números e itens nas duas versões.
- **Observado:** GET /api/admin/overview nas duas versões (gestão, mesma massa): 1661 caminhos em cada, nenhum só numa delas; depois de normalizar host:porta (4340/4350, também codificado em %3A nas URLs do WhatsApp), instantes ISO e ids aleatórios \*\_demo\_\<hex\>, 0 valores diferentes. Os 41 caminhos com pix (inclusive pixPayload) têm valor bruto igual nas duas versões, sem normalização. generatedAt muda também entre duas chamadas da mesma versão (volátil). immediateActions 12 e 12, com os mesmos kinds (stalled\_proposal 2, pending\_deposit 6, waiting\_room 4). Com o NPS de exemplo desligado (PULSO\_DEMO\_NPS=0), a entrega não traz chave a mais. Cartões e chips do Raio-X comparados no CT82 (iguais, fora o card Satisfação do mês e o chip Detratores).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA45 (NPS, R41): GET /api/admin/overview não muda…» de scripts/nps-tests/parte-6-raiox.mjs
2. Chamar GET /api/admin/overview nas duas versões com a gestão e guardar as respostas
3. Comparar chave a chave os campos e valores das duas respostas e contar immediateActions
4. Conferir os cartões e os cinco chips existentes do Raio-X nas duas versões

**Evidência (texto):** Saída do CA45, subida das duas versões, comparação chave a chave e origem de cada diferença · [textos/CT45-2.txt](textos/CT45-2.txt)

```
# CT45 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
## Saída da Fase 4
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
342:   [OK] CA45 (NPS, R41): GET /api/admin/overview não muda e os cartões, os cinco chips e a lista de ações são os mesmos de 54512f2 (53ms)

## Comparação do overview
Subida: entrega 9761d5e2 com PORT=4340 PULSO_DB_PATH=/tmp/factor/v1/ent.sqlite PULSO_DEMO_NPS=0 node server/index.mjs --demo; referência 54512f2 (git archive em /tmp/ref, node_modules da entrega, vite build) com PORT=4350 PULSO_DB_PATH=/tmp/factor/v1/ref.sqlite node server/index.mjs --demo; as duas subidas juntas, banco novo, às 15:11:55Z.
PULSO_DEMO_NPS=0 desliga só os dados de exemplo do NPS da demo (ensureDemoNps, CA66), que gravam na entrega uma consulta concluída a mais (a diferença de massa do DF9); com ele, a massa do dia é igual nas duas (today.appointments igual chave a chave depois da normalização).
GET /api/admin/overview entrega(4340, PULSO_DEMO_NPS=0, banco novo) status 200/200; referência 54512f2 (4350, banco novo) status 200/200
Caminhos na referência: 1661; na entrega: 1661
Só na referência (faltam na entrega): []
Só na entrega: []
Normalização: host:porta das URLs (4340/4350) -> HOST, instantes ISO -> TS, ids aleatórios *_demo_<hex> -> *_demo_ID
Valores diferentes entre as versões depois da normalização (1ª chamada): 0
immediateActions: ref 12, ent 12
kinds: ref {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}, ent {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}
Chaves de topo ref: clinic,generatedAt,kpis,today,series14d,funnel,immediateActions,susSummary,susClinicAlerts
Chaves de topo ent: clinic,generatedAt,kpis,today,series14d,funnel,immediateActions,susSummary,susClinicAlerts
Caminhos com pix: 41
```

### CT46 · CA46 · Aprovado

**Requisito:** A aba mostra um item, o da nota 4, com status Novo; a resposta de nota 7 não aparece na aba.

- **Resultado:** Aprovado
- **História:** H38 · Como gestão, quero que toda resposta com nota de 0 a 6 crie um item com status Novo na fila de detratores da Recuperação.
- **Resultado esperado:** A aba mostra um item, o da nota 4, com status Novo; a resposta de nota 7 não aparece na aba.
- **Observado:** Teste CA46 \[OK\] na saída da Fase 4. Fila vazia antes (0); POST da resposta nota 4 e nota 7 devolveram 201. A aba Detratores (NPS) mostra 1 item: 4 de 10, Paciente Nota Quatro, Consulta, status Novo; a resposta de nota 7 (Paciente Nota Sete) não aparece.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA46 (RN20, RN17): respostas 4 e 7 numa fila vazi…» de scripts/nps-tests/parte-2-publico.mjs
2. Responder uma pesquisa com nota 4 e outra com nota 7
3. Como gestão, abrir a aba Detratores (NPS) da Recuperação; tirar print
4. Ler os itens e o status de cada um

**Evidência (texto):** Saída da Fase 4 (CA46), chamadas de resposta e itens da aba · [textos/CT46.txt](textos/CT46.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA46 (RN20, RN17): respostas 4 e 7 numa fila vazia: um item, o da nota 4, com status Novo; a nota 7 não entra (688ms)

Preparo: fila antes = 0; POST /api/public/nps/<token>/resposta nota 4 -> 201; nota 7 -> 201
Itens da aba (1):
4 de 10 Paciente Nota Quatro Consulta · Dra. Helena Vilar · 17/12/2026 às 09:00 Novo Sem comentário. Respondeu há 0 minutos WhatsApp Marcar como contatado Resolvido
```

**Evidência (print):** Aba Detratores (NPS) depois das respostas de nota 4 e 7 · [prints/CT46.png](prints/CT46.png)

![Aba Detratores (NPS) depois das respostas de nota 4 e 7](prints/CT46.png)

### CT47 · CA47 · Reprovado

**Requisito:** A aba aparece ao lado de Anti-No-Show, Orçamentos Parados e Retornos Vencidos; o item mostra nota 4 e Maria Souza, Retorno, Dr. Paulo e 16/12/2026, "Demorou muito", há quanto tempo respondeu (3 horas) e o status Novo; cada seção T5-S01 a T5-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).

- **Resultado:** Reprovado
- **História:** H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.
- **Resultado esperado:** A aba aparece ao lado de Anti-No-Show, Orçamentos Parados e Retornos Vencidos; o item mostra nota 4 e Maria Souza, Retorno, Dr. Paulo e 16/12/2026, "Demorou muito", há quanto tempo respondeu (3 horas) e o status Novo; cada seção T5-S01 a T5-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).
- **Observado:** Teste CA47 \[OK\] na saída da Fase 4. Tela (Chromium 1280x966): abas na ordem Anti-No-Show 24h 7, Orçamentos Parados 2, Retornos Vencidos 0, Detratores (NPS) 1, Histórico 2; item 4 de 10, Maria Souza, Retorno · Dr. Paulo · 16/12/2026 às 14:00, Novo, “Demorou muito”, Respondeu há 3 horas, botões WhatsApp (#1f56ff), Marcar como contatado (borda #d7dce6), Resolvido (#15803d, borda #b9e2c6). T5-S01: o indicador Detratores sem contato (fundo #fff3ea, número 1 de 1 pacientes #b5470c peso 750, rótulo #8f3a0a) é a quarta linha empilhada do card Dinheiro em risco agora, x 301 a 817, y 506 a 560 (516 x 54 px), como os três indicadores existentes, que também estão em linhas na referência 54512f2 (x 301 a 817); no Material e na Especificação (T5-S01-L1) os quatro indicadores são blocos lado a lado e o quarto fica em x 717 a 853, y 218 a 291 (137 x 74 px). T5-S02: barra branca x 280 a 1117, y 601 a 647; aba Detratores (NPS) com contorno marrom visível no print (border computada 0px; Especificação #b5470c). T5-S03: item x 280 a 864, y 667 a 847, borda 2px #1f56ff; quadrado da nota 52 px (x 300 a 352), fundo #fff3ea, borda #f3b48a, nota #b5470c; selo Novo x 794 a 844, fundo #fff3ea, texto #b5470c. T5-S04: painel x 880 a 1252 (372 px), y 667 a 1194, borda 2px #1f56ff; título Contato com Maria Souza e telefone (11) 98765-4321; caixa da mensagem #f4f6fa y 775 a 882; Enviar pelo WhatsApp (#1f56ff) e Copiar script; Anotação do contato · visível só para a equipe com o placeholder do exemplo; mensagem pronta igual ao modelo fixo (Olá Maria, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação...). A tela fica deslocada 8 a 12 px na horizontal e cerca de 280 px para baixo em relação às medidas da Especificação, com o aviso de WhatsApp não conectado e o card de dinheiro em linhas, como na referência.
- **Defeitos:** DF8

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA47 (aceite, RN33): a aba fica ao lado das outra…» de scripts/nps-tests/parte-5-g3-tela.mjs
2. Como gestão, abrir a Recuperação e clicar na aba Detratores (NPS); tirar print da página inteira
3. Ler a ordem das abas e os dados do item
4. Conferir cada seção da Especificação (T5-S01 a T5-S04: abas, lista de detratores, itens com status e painel de contato) com getComputedStyle e getBoundingClientRect e comparar com as linhas e com o Material; mensagem pronta pelo modelo fixo (T5-S04-L6)

**Evidência (texto):** Saída da Fase 4 (CA47), abas, item e mensagem pronta · [textos/CT47.txt](textos/CT47.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA47 (aceite, RN33): a aba fica ao lado das outras e o item mostra nota, paciente, consulta, comentário, há quanto tempo e Novo [PRD₀ R15] (2722ms)

Tela: abas = ["Anti-No-Show 24h 7","Orçamentos Parados 2","Retornos Vencidos 0","Detratores (NPS) 1","Histórico 2"]
item = 4 de 10 Maria Souza Retorno · Dr. Paulo · 16/12/2026 às 14:00 Novo “Demorou muito” Respondeu há 3 horas WhatsApp Marcar como contatado Resolvido
mensagem pronta = Olá Maria, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar?
```

**Evidência (print):** Recuperação a 1280x966, aba Detratores (NPS) com o item de Maria Souza e o painel de contato (T5-S01 a T5-S04) · [prints/CT47.png](prints/CT47.png)

![Recuperação a 1280x966, aba Detratores (NPS) com o item de Maria Souza e o painel de contato (T5-S01 a T5-S04)](prints/CT47.png)

**Evidência (print):** Material M8 (05-recuperacao-detratores.png, commit 54512f2), para comparar com prints/CT47.png · [prints/material-T5.png](prints/material-T5.png)

![Material M8 (05-recuperacao-detratores.png, commit 54512f2), para comparar com prints/CT47.png](prints/material-T5.png)

**Evidência (texto):** getComputedStyle e getBoundingClientRect das seções T5-S01 a T5-S04 · [textos/CT47-estilo.json](textos/CT47-estilo.json)

```
{
 "tela": "T5",
 "viewport": "1280x966",
 "estilo": {
  "indicador": {
   "texto": "Detratores sem contato",
   "x": 359,
   "x2": 801,
   "y": 515,
   "y2": 533,
   "w": 442,
   "h": 18,
   "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
   "fontWeight": "400",
   "fontSize": "12px",
   "color": "rgb(143, 58, 10)",
   "background": "rgba(0, 0, 0, 0)",
   "border": "0px none rgb(143, 58, 10)",
   "borderColor": "rgb(143, 58, 10)",
   "borderRadius": "0px",
   "padding": "0px",
   "outline": "rgb(143, 58, 10) none 0px",
   "boxShadow": "none"
  },
  "cardDinheiro": null,
  "barraAbas": [
   {
    "texto": "Anti-No-Show 24h 7 Orçamentos Parados 2 Retornos Vencidos 0 Detratores (NPS) 1 Histórico 2",
    "x": 280,
    "x2": 1117,
    "y": 601,
    "y2": 647,
    "w": 837,
    "h": 46,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
    "fontWeight": "400",
    "fontSize": "14px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(255, 255, 255)",
    "border": "1px solid rgba(13, 20, 36, 0.07)",
    "borderColor": "rgba(13, 20, 36, 0.07)",
    "borderRadius": "999px",
    "padding": "5px",
    "outline": "rgb(13, 20, 36) none 0px",
    "boxShadow": "none"
   }
  ],
  "abas": [
   {
    "texto": "Anti-No-Show 24h 7",
    "x": 286,
    "x2": 455,
    "y": 607,
    "y2": 641,
    "w": 169,
    "h": 34,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
    "fontWeight": "650",
    "fontSize": "13px",
    "color": "rgb(76, 86, 107)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(76, 86, 107)",
    "borderColor": "rgb(76, 86, 107)",
    "borderRadius": "999px",
    "padding": "0px 14px",
    "outline": "rgb(76, 86, 107) none 0px",
    "boxShadow": "none"
   },
   {
    "texto": "Orçamentos Parados 2",
    "x": 461,
    "x2": 647,
    "y": 607,
    "y2": 641,
    "w": 186,
    "h": 34,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
    "fontWeight": "650",
    "fontSize": "13px",
    "color": "rgb(76, 86, 107)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(76, 86, 107)",
    "borderColor": "rgb(76, 86, 107)",
    "borderRadius": "999px",
    "padding": "0px 14px",
    "outline": "rgb(76, 86, 107) none 0px",
    "boxShadow": "none"
   },
   {
    "texto": "Retornos Vencidos 0",
    "x": 653,
    "x2": 826,
    "y": 607,
    "y2": 641,
    "w": 173,
    "h": 34,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
    "fontWeight": "650",
    "fontSize": "13px",
    "color": "rgb(76, 86, 107)",
    "background": "rgba(0, 0, 0, 0)",
    "border": "0px none rgb(76, 86, 107)",
    "borderColor": "rgb(76, 86, 107)",
    "borderRadius": "999px",
    "padding": "0px 14px",
    "outline": "rgb(76, 86, 107) none 0px",
    "boxShadow": "none"
   },
   {
    "texto": "Detratores (NPS) 1",
    "x": 832,
    "x2": 993,
    "y": 607,
    "y2": 641,
    "w": 161,
    "h": 34,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
    "fontWeight": "650",
    "fontSize": "13px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(255, 255, 255)",
    "border": "0px none rgb(13, 20, 36)",
    "borderColor": "rgb(13, 20, 36)",
    "borderRadius": "999px",
    "padding": "0px 14px",
    "outline": "rgb(13, 20, 36) none 0px",
    "boxShadow": "rgb(181, 71, 12) 0px 0px 0px 1.5px inset"
   }
  ],
  "abaDet": [
   {
    "texto": "Detratores (NPS) 1",
    "x": 832,
    "x2": 993,
    "y": 607,
    "y2": 641,
    "w": 161,
    "h": 34,
    "fontFamily": "\"Manrope Variable\", Manrope, system-ui, ",
    "fontWeight": "650",
    "fontSize": "13px",
    "color": "rgb(13, 20, 36)",
    "background": "rgb(255, 255, 255)",
    "border": "0px none rgb(13, 20, 36)",
    "borderColor": "rgb(13, 20, 36)",
    "borderRadius": "999px",
    "padding": "0px 14px",
    "outline": "rgb(13, 20, 36) none 0px",
    "boxShadow": "rgb(181, 71, 12) 0px 0px 0px 1.5px inset"
   }
  ],
  "lista": [
   {
    "texto": "4 de 10 Maria Souza Retorno · Dr. Paulo · 16/
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (print):** Recuperação na referência 54512f2 a 1280x966: card Dinheiro em risco agora com os indicadores existentes em linhas empilhadas · [prints/CT47-referencia-54512f2.png](prints/CT47-referencia-54512f2.png)

![Recuperação na referência 54512f2 a 1280x966: card Dinheiro em risco agora com os indicadores existentes em linhas empilhadas](prints/CT47-referencia-54512f2.png)

**Evidência (texto):** Cor do número e do rótulo do indicador, placeholder da anotação e posição dos indicadores da referência · [textos/CT47-complemento.json](textos/CT47-complemento.json)

```
{
 "refLogin": 200,
 "refUrl": "http://127.0.0.1:4330/admin/radar",
 "refIndicadores": [
  {
   "t": "Faltas a evitar",
   "x": 301,
   "x2": 817,
   "y": 320,
   "y2": 374
  },
  {
   "t": "Orçamentos parados",
   "x": 301,
   "x2": 817,
   "y": 382,
   "y2": 436
  },
  {
   "t": "Retornos atrasados",
   "x": 301,
   "x2": 817,
   "y": 444,
   "y2": 498
  }
 ],
 "refPrint": "prints/CT47-referencia-54512f2.png",
 "entrega": {
  "caixaIndicador": {
   "texto": "Detratores sem contato1 de 1 pacientes",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(255, 243, 234)",
   "peso": "400",
   "x": 301,
   "x2": 817,
   "y": 506,
   "y2": 560
  },
  "numeroIndicador": {
   "texto": "1 de 1 pacientes",
   "cor": "rgb(181, 71, 12)",
   "fundo": "rgba(0, 0, 0, 0)",
   "peso": "750",
   "x": 359,
   "x2": 801,
   "y": 535,
   "y2": 552
  },
  "rotuloIndicador": {
   "texto": "Detratores sem contato",
   "cor": "rgb(143, 58, 10)",
   "fundo": "rgba(0, 0, 0, 0)",
   "peso": "400",
   "x": 359,
   "x2": 801,
   "y": 515,
   "y2": 533
  },
  "placeholderAnotacao": "Ex.: liguei às 10h, paciente aceitou um retorno sem custo e pediu aviso por WhatsApp em caso de atraso…"
 },
 "descricao": "Medidas complementares de T5 (Chromium 1280x966): indicador Detratores sem contato e placeholder da anotação na entrega 9761d5e2 (127.0.0.1:4421); posição dos indicadores existentes do card Dinheiro em risco agora na referência 54512f2 (127.0.0.1:4330, /admin/radar)"
}
```

### CT48 · CA48 · Aprovado

**Requisito:** O card mostra o indicador Detratores sem contato com 3, e os valores em dinheiro do card são os mesmos de antes de existirem detratores.

- **Resultado:** Aprovado
- **História:** H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.
- **Resultado esperado:** O card mostra o indicador Detratores sem contato com 3, e os valores em dinheiro do card são os mesmos de antes de existirem detratores.
- **Observado:** Teste CA48 \[OK\] na saída da Fase 4. Recuperação a 1280 px com 3 Novo, 1 Contatado e 1 Resolvido: o indicador Detratores sem contato mostra 3 de 4 pacientes; Dinheiro em risco agora R$ 7.430,00, Faltas a evitar R$ 3.430,00 (46%), Orçamentos parados R$ 4.000,00 (54%), Retornos atrasados R$ 0,00 (0%), os mesmos valores com a fila vazia (0 de 0 pacientes) e na referência 54512f2 (R$ 7.430,00, 3.430,00, 4.000,00, 0,00, sem o indicador).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA48 (aceite, R29, RN27): com 3 Novo, 1 Contatado…» de scripts/nps-tests/parte-5-g3-tela.mjs
2. Abrir a Recuperação com a gestão; tirar print do card Dinheiro em risco
3. Ler o indicador Detratores sem contato e os valores em dinheiro; comparar com os valores de 54512f2

**Evidência (texto):** Saída da Fase 4 (CA48) e o texto do card antes, depois e na referência · [textos/CT48.txt](textos/CT48.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA48 (aceite, R29, RN27): com 3 Novo, 1 Contatado e 1 Resolvido o indicador mostra 3, e o dinheiro do card não muda (922ms)

Entrega, fila vazia: DINHEIRO EM RISCO AGORA R$ 7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0% Detratores sem contato 0 de 0 pacientes
Entrega, 3 Novo + 1 Contatado + 1 Resolvido: DINHEIRO EM RISCO AGORA R$ 7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0% Detratores sem contato 3 de 4 pacientes
Referência 54512f2 (127.0.0.1:4330, demo): DINHEIRO EM RISCO AGORA R$ 7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0%
```

**Evidência (print):** Card Dinheiro em risco agora com 3 Novo, 1 Contatado e 1 Resolvido na fila · [prints/CT48.png](prints/CT48.png)

![Card Dinheiro em risco agora com 3 Novo, 1 Contatado e 1 Resolvido na fila](prints/CT48.png)

**Evidência (print):** Card Dinheiro em risco agora na referência 54512f2 (sem detratores) · [prints/CT48-referencia-54512f2.png](prints/CT48-referencia-54512f2.png)

![Card Dinheiro em risco agora na referência 54512f2 (sem detratores)](prints/CT48-referencia-54512f2.png)

### CT49 · CA49 · Aprovado

**Requisito:** Os dois textos iniciais são o mesmo modelo, diferindo só pelos nomes Maria Souza e Ana Lima, ambos com Clínica Demo; o WhatsApp abre a conversa com o texto editado de Maria; nenhuma mensagem é enviada ao paciente sem a pessoa abrir o WhatsApp.

- **Resultado:** Aprovado
- **História:** H40 · Como quem contata o detrator, quero a mensagem pronta de modelo fixo, já com o nome do paciente e da clínica, para editar e abrir no WhatsApp, sem IA e sem o Pulso enviar sozinho.
- **Resultado esperado:** Os dois textos iniciais são o mesmo modelo, diferindo só pelos nomes Maria Souza e Ana Lima, ambos com Clínica Demo; o WhatsApp abre a conversa com o texto editado de Maria; nenhuma mensagem é enviada ao paciente sem a pessoa abrir o WhatsApp.
- **Observado:** Teste CA49 \[OK\] na saída da Fase 4. Texto inicial de Maria Souza: 'Olá Maria, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar?'; o de Ana Lima é igual com 'Olá Ana'; os dois com o nome da clínica de demonstração (Dra. Helena Vilar · Clínica Médica). Editado para '...Podemos conversar hoje?', Enviar pelo WhatsApp abriu https://wa.me/5511987654321?text= com o texto editado. wa\_messages: 0 antes e 0 depois (nenhuma mensagem enviada pelo Pulso).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA49 (aceite, RN44): os dois textos iniciais são…» de scripts/nps-tests/parte-5-g4-mensagem.mjs
2. Clicar em WhatsApp no item de Maria, trocar uma palavra do texto e abrir o WhatsApp; tirar print do texto editado e do endereço aberto
3. Clicar em WhatsApp no item de Ana, sem editar; tirar print do texto inicial
4. Comparar os dois textos iniciais e conferir se alguma mensagem foi enviada ao paciente

**Evidência (texto):** Saída da Fase 4 (CA49), os textos, o endereço aberto e a contagem de wa\_messages · [textos/CT49.txt](textos/CT49.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA49 (aceite, RN44): os dois textos iniciais são o mesmo modelo com Clínica Demo; o WhatsApp abre com o texto editado de Maria; nada é enviado (3268ms)

Texto inicial (Maria Souza): Olá Maria, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar?
Texto inicial (Ana Lima): Olá Ana, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar?
Iguais trocando o primeiro nome: true
Texto editado (Maria): Olá Maria, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação da consulta e queremos entender o que aconteceu para melhorar. Podemos conversar hoje?
window.open antes do clique em Enviar: 0; depois: ["https://wa.me/5511987654321?text=Ol%C3%A1%20Maria%2C%20aqui%20%C3%A9%20da%20Dra.%20Helena%20Vilar%20%C2%B7%20Cl%C3%ADnica%20M%C3%A9dica.%20Vimos%20sua%20avalia%C3%A7%C3%A3o%20da%20consulta%20e%20queremos%20entender%20o%20que%20aconteceu%20para%20melhorar.%20Podemos%20conversar%20hoje%3F"]
wa_messages antes: 0; depois: 0
```

**Evidência (print):** Painel de Maria Souza com o texto editado · [prints/CT49-maria-editado.png](prints/CT49-maria-editado.png)

![Painel de Maria Souza com o texto editado](prints/CT49-maria-editado.png)

**Evidência (print):** Endereço do WhatsApp aberto, escrito por cima da página só para o print · [prints/CT49-endereco-aberto.png](prints/CT49-endereco-aberto.png)

![Endereço do WhatsApp aberto, escrito por cima da página só para o print](prints/CT49-endereco-aberto.png)

**Evidência (print):** Painel de Ana Lima com o texto inicial · [prints/CT49-ana-inicial.png](prints/CT49-ana-inicial.png)

![Painel de Ana Lima com o texto inicial](prints/CT49-ana-inicial.png)

### CT50 · CA50 · Aprovado

**Requisito:** Depois da primeira ação o item aparece com status Contatado; depois da segunda, com status Resolvido; o status continua o mesmo após recarregar.

- **Resultado:** Aprovado
- **História:** H41 · Como quem contata o detrator, quero marcar o item como Contatado e como Resolvido e escrever a anotação do contato, visível só para a equipe.
- **Resultado esperado:** Depois da primeira ação o item aparece com status Contatado; depois da segunda, com status Resolvido; o status continua o mesmo após recarregar.
- **Observado:** Teste CA50 \[OK\] na saída da Fase 4. Item Novo (nota 4, Paciente Status); depois de Marcar como contatado e recarregar, o item mostra Contatado (banco: contatado); depois de Resolvido e recarregar, mostra Resolvido (banco: resolvido).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA50 (aceite, RN33, RN37): a gestão marca Contata…» de scripts/nps-tests/parte-5-g2-status.mjs
2. Marcar o item como Contatado; recarregar a página; tirar print
3. Marcar o item como Resolvido; recarregar a página; tirar print
4. Ler o status do item após cada recarga

**Evidência (texto):** Saída da Fase 4 (CA50) e o item depois de cada ação e recarga · [textos/CT50.txt](textos/CT50.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA50 (aceite, RN33, RN37): a gestão marca Contatado e depois Resolvido; o status fica após recarregar [PRD₀ R15, R19] (11ms)

Inicial: 4 de 10 Paciente Status Retorno · Dr. Paulo · 16/12/2026 às 14:00 Novo “Esperei muito para ser atendida.” Respondeu há 2 horas WhatsApp Marcar como contatado Resolvido
Depois de Marcar como contatado e recarregar: 4 de 10 Paciente Status Retorno · Dr. Paulo · 16/12/2026 às 14:00 Contatado “Esperei muito para ser atendida.” Respondeu há 2 horas WhatsApp Contatado Resolvido (banco: {"status":"contatado"})
Depois de Resolvido e recarregar: 4 de 10 Paciente Status Retorno · Dr. Paulo · 16/12/2026 às 14:00 Resolvido “Esperei muito para ser atendida.” Respondeu há 2 horas WhatsApp Marcar como contatado Resolvido (banco: {"status":"resolvido"})
```

**Evidência (print):** Item depois de Marcar como contatado e recarregar · [prints/CT50-contatado.png](prints/CT50-contatado.png)

![Item depois de Marcar como contatado e recarregar](prints/CT50-contatado.png)

**Evidência (print):** Item depois de Resolvido e recarregar · [prints/CT50-resolvido.png](prints/CT50-resolvido.png)

![Item depois de Resolvido e recarregar](prints/CT50-resolvido.png)

### CT51 · CA51 · Aprovado

**Requisito:** Após recarregar, o item mostra a anotação "Liguei, remarcamos para sexta"; a página que a paciente abre (já respondida) não mostra a anotação.

- **Resultado:** Aprovado
- **História:** H41 · Como quem contata o detrator, quero marcar o item como Contatado e como Resolvido e escrever a anotação do contato, visível só para a equipe.
- **Resultado esperado:** Após recarregar, o item mostra a anotação "Liguei, remarcamos para sexta"; a página que a paciente abre (já respondida) não mostra a anotação.
- **Observado:** Teste CA51 \[OK\] na saída da Fase 4. A anotação 'Liguei, remarcamos para sexta' foi escrita no painel de Maria Souza; depois de recarregar, o campo mostra o mesmo texto (banco: mesma anotação). A paciente abrindo /n/\<token\> a 390 px vê 'Pesquisa já respondida. Esta pesquisa já recebeu uma resposta. Cada link vale para uma resposta só. Obrigado!', sem a anotação; GET /api/public/nps/\<token\> devolve 200 com estado respondida e sem anotação.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA51 (aceite, RN38): a anotação fica no item após recarregar…» de scripts/nps-tests/parte-5-g2-status.mjs
2. Como gestão, escrever a anotação "Liguei, remarcamos para sexta", salvar e recarregar a página; tirar print do item
3. Como a paciente, abrir de novo o link da pesquisa (já respondida); tirar print

**Evidência (texto):** Saída da Fase 4 (CA51), a anotação após recarregar e o texto da página da paciente · [textos/CT51.txt](textos/CT51.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA51 (aceite, RN38): a anotação fica no item após recarregar e não aparece na página da paciente (9ms)

Anotação no item após recarregar: Liguei, remarcamos para sexta
Banco: {"anotacao":"Liguei, remarcamos para sexta"}
Página da paciente (/n/<token>, 390 px): HV Dra. Helena Vilar · Clínica Médica Pesquisa de satisfação ✓ Pesquisa já respondida Esta pesquisa já recebeu uma resposta. Cada link vale para uma resposta só. Obrigado!
Contém a anotação: false
GET /api/public/nps/<token>: 200 {"estado":"respondida","pacientePrimeiroNome":"Maria","clinica":"Dra. Helena Vilar · Clínica Médica","profissional":"Dr. Paulo","servico":"Retorno","dataConsulta":"2026-12-16","horaConsulta":"14:00","validadeDias":7,"expiraEm":"2026-12-24T11:00:00.000Z","comentarioMax":1000,"opcoes":{"promotor":[{"codigo":"pontualidade","rotulo":"Pontualidade"},{"codigo":"atencao_profissional","rotulo":"Atenção do
```

**Evidência (print):** Item de Maria Souza depois de recarregar, com a anotação · [prints/CT51-item.png](prints/CT51-item.png)

![Item de Maria Souza depois de recarregar, com a anotação](prints/CT51-item.png)

**Evidência (print):** Link da pesquisa já respondida aberto pela paciente a 390 px · [prints/CT51-paciente.png](prints/CT51-paciente.png)

![Link da pesquisa já respondida aberto pela paciente a 390 px](prints/CT51-paciente.png)

### CT52 · CA52 · Aprovado

**Requisito:** O histórico mostra, em ordem: pesquisa enviada 16/12 12:00 (sistema), respondida 16/12 14:05 (paciente), entrou na fila 16/12 14:05 (sistema), contatado 16/12 15:10 por Ana e resolvido 16/12 16:00 por Carlos.

- **Resultado:** Aprovado
- **História:** H42 · Como gestão, quero o histórico do item (enviada, respondida, entrou na fila, contatado, resolvido) com usuário e horário, e cada mudança de status na auditoria com quem e quando.
- **Resultado esperado:** O histórico mostra, em ordem: pesquisa enviada 16/12 12:00 (sistema), respondida 16/12 14:05 (paciente), entrou na fila 16/12 14:05 (sistema), contatado 16/12 15:10 por Ana e resolvido 16/12 16:00 por Carlos.
- **Observado:** Teste CA52 \[OK\] na saída da Fase 4. Item de Maria Souza (enviada 16/12 12:00, respondida nota 4 às 14:05); PATCH contatado por Ana às 15:10 e resolvido por Carlos às 16:00 devolveram 200. O painel do item na aba Detratores (NPS) mostra o histórico, nesta ordem: 16/12 12:00 · Pesquisa NPS enviada pelo WhatsApp; 16/12 14:05 · Respondeu nota 4; 16/12 14:05 · Entrou na fila de Detratores; 16/12 15:10 · Contatado por Ana; 16/12 16:00 · Resolvido por Carlos (lido do painel; o print mostra o item Resolvido e o topo do painel, o histórico fica abaixo da dobra e está em textos/CT52.txt).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA52 (aceite, RN37): o histórico mostra enviada, respondida…» de scripts/nps-tests/parte-5-g2-status.mjs
2. Abrir o histórico do item na aba Detratores; tirar print
3. Ler a ordem, a data, o horário e o autor de cada evento

**Evidência (texto):** Saída da Fase 4 (CA52) e as linhas do histórico lidas na tela · [textos/CT52.txt](textos/CT52.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA52 (aceite, RN37): o histórico mostra enviada, respondida, entrou na fila, contatado por Ana e resolvido por Carlos [PRD₀ R19] (7ms)

PATCH contatado por Ana às 15:10: 200; PATCH resolvido por Carlos às 16:00: 200
Histórico na tela (painel do item), em ordem:
16/12 12:00 · Pesquisa NPS enviada pelo WhatsApp
16/12 14:05 · Respondeu nota 4
16/12 14:05 · Entrou na fila de Detratores
16/12 15:10 · Contatado por Ana
16/12 16:00 · Resolvido por Carlos
```

**Evidência (print):** Painel do item com o histórico de eventos · [prints/CT52.png](prints/CT52.png)

![Painel do item com o histórico de eventos](prints/CT52.png)

### CT53 · CA53 · Aprovado

**Requisito:** A auditoria tem dois registros de mudança de status do item: Novo para Contatado por Ana às 15:10 e Contatado para Resolvido por Carlos às 16:00.

- **Resultado:** Aprovado
- **História:** H42 · Como gestão, quero o histórico do item (enviada, respondida, entrou na fila, contatado, resolvido) com usuário e horário, e cada mudança de status na auditoria com quem e quando.
- **Resultado esperado:** A auditoria tem dois registros de mudança de status do item: Novo para Contatado por Ana às 15:10 e Contatado para Resolvido por Carlos às 16:00.
- **Observado:** Teste CA53 \[OK\] na saída da Fase 4. A auditoria (audit\_log, action nps.detractor.status) tem 2 registros do item de CT52: novo -\> contatado por Ana em 16/12 15:10 (user\_id usr\_demo\_recepcao) e contatado -\> resolvido por Carlos em 16/12 16:00 (user\_id usr\_admin).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA53 (RN37): a auditoria tem Novo→Contatado por Ana…» de scripts/nps-tests/parte-5-g2-status.mjs
2. Consultar a auditoria da clínica depois das duas mudanças
3. Ler os registros de mudança de status do item: de, para, autor e horário

**Evidência (texto):** Saída da Fase 4 (CA53), a consulta à auditoria e os registros do item · [textos/CT53.txt](textos/CT53.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA53 (RN37): a auditoria tem Novo→Contatado por Ana às 15:10 e Contatado→Resolvido por Carlos às 16:00 [PRD₀ R19] (0ms)

Consulta (banco do app de verificação, item de CT52):
SELECT seq, user_id, action, meta_json FROM audit_log WHERE action = 'nps.detractor.status' AND clinic_id = 'cli_helena' ORDER BY seq
Resposta (2 registros do item):
[
 {
  "seq": 34,
  "user_id": "usr_demo_recepcao",
  "action": "nps.detractor.status",
  "meta_json": "{\"itemId\":\"npd_9261beaa4e01\",\"de\":\"novo\",\"para\":\"contatado\",\"em\":\"2026-12-16T18:10:00.000Z\",\"usuario\":\"Ana\"}"
 },
 {
  "seq": 36,
  "user_id": "usr_admin",
  "action": "nps.detractor.status",
  "meta_json": "{\"itemId\":\"npd_9261beaa4e01\",\"de\":\"contatado\",\"para\":\"resolvido\",\"em\":\"2026-12-16T19:00:00.000Z\",\"usuario\":\"Carlos\"}"
 }
]
Leitura:
novo -> contatado por Ana em 16/12, 15:10 (user_id = Ana)
contatado -> resolvido por Carlos em 16/12, 16:00 (user_id = Carlos)
```

### CT54 · CA54 · Aprovado

**Requisito:** Para os dois usuários, o item X aparece no topo com o selo âmbar Atrasado; Y e Z aparecem sem o selo; nenhuma notificação é enviada.

- **Resultado:** Aprovado
- **História:** H43 · Como quem vê a aba Detratores, quero que o item Novo há mais de 1 dia útil ganhe o selo âmbar Atrasado e suba para o topo, sem notificação.
- **Resultado esperado:** Para os dois usuários, o item X aparece no topo com o selo âmbar Atrasado; Y e Z aparecem sem o selo; nenhuma notificação é enviada.
- **Observado:** Suíte da Fase 4: \[OK\] CA54 (aceite, RN28) e \[OK\] CA54 na tela. Com o relógio em 17/12/2026 10:00, gestão e recepção veem a mesma ordem na aba Detratores (NPS): Paciente X (Novo, respondeu em 14/12) no topo com o selo Atrasado em âmbar (texto rgb(138, 90, 0), fundo rgb(255, 243, 207)); Paciente Y (Novo, respondeu hoje) e Paciente Z (Contatado) sem o selo. wa\_messages 0 antes e 0 depois; a base não tem tabela notifications (nenhuma notificação).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA54 (aceite, RN28): na tela, gestão e recepção veem X no topo…» de scripts/nps-tests/parte-5-g3-tela.mjs
2. Como gestão, abrir a aba Detratores; tirar print
3. Como recepção, abrir a aba Detratores; tirar print
4. Ler a ordem dos itens, o selo de cada um e conferir se alguma notificação foi enviada

**Evidência (texto):** Saída da Fase 4 (CA54), a ordem e os selos para gestão e recepção e as contagens de mensagens · [textos/CT54.txt](textos/CT54.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA54 (aceite, RN28): gestão e recepção veem X no topo com Atrasado; Y e Z sem o selo; nenhuma notificação (21ms)
  [OK] CA54 (aceite, RN28): na tela, gestão e recepção veem X no topo com o selo âmbar Atrasado; Y e Z sem o selo; nenhuma notificação (4462ms)

Relógio do app e do navegador: 17/12/2026 10:00 (São Paulo)
Gestão, itens em ordem: 3 de 10 Paciente X Consulta Clínica Completa · Dra. Helena Vilar · 16/12/2026 às 09:00 Atrasado Novo “Esperei muito para ser atendida.” Respondeu há 3 dias WhatsApp Marcar como contatado Resolvido | 5 de 10 Paciente Y Protocolo Metabólico & Nutrologia · Dra. Camila Duarte · 16/12/2026 às 14:00 Novo “Esperei muito para ser atendida.” Respondeu há 1 hora WhatsApp Marcar como contatado Resolvido | 2 de 10 Paciente Z Consulta Cardiológica Preventiva · Dr. Rafael Nogueira · 15/12/2026 às 10:00 Contatado “Esperei muito para ser atendida.” Respondeu há 2 dias WhatsApp Contatado Resolvido
Gestão, selo por item: [{"selo":"Atrasado","cor":"rgb(138, 90, 0)","fundo":"rgb(255, 243, 207)"},null,null]
Recepção, itens em ordem: 3 de 10 Paciente X Consulta Clínica Completa · Dra. Helena Vilar · 16/12/2026 às 09:00 Atrasado Novo “Esperei muito para ser atendida.” Respondeu há 3 dias WhatsApp Marcar como contatado Resolvido | 5 de 10 Paciente Y Protocolo Metabólico & Nutrologia · Dra. Camila Duarte · 16/12/2026 às 14:00 Novo “Esperei muito para ser atendida.” Respondeu há 1 hora WhatsApp Marcar como contatado Resolvido | 2 de 10 Paciente Z Consulta Cardiológica Preventiva · Dr. Rafael Nogueira · 15/12/2026 às 10:00 Contatado “Esperei muito para ser atendida.” Respondeu há 2 dias WhatsApp Contatado Resolvido
Recepção, selo por item: [{"selo":"Atrasado","cor":"rgb(138, 90, 0)","fundo":"rgb(255, 243, 207)"},null,null]
wa_messages antes/depois: 0/0; notifications antes/depois: sem tabela notifications/sem tabela notifications
```

**Evidência (print):** Aba Detratores (NPS) vista pela gestao · [prints/CT54-gestao.png](prints/CT54-gestao.png)

![Aba Detratores (NPS) vista pela gestao](prints/CT54-gestao.png)

**Evidência (print):** Aba Detratores (NPS) vista pela recepcao · [prints/CT54-recepcao.png](prints/CT54-recepcao.png)

![Aba Detratores (NPS) vista pela recepcao](prints/CT54-recepcao.png)

### CT55 · CA55 · Aprovado

**Requisito:** Ana vê nome, telefone, nota, comentário, serviço, profissional e data; o WhatsApp abre com a mensagem pronta para (11) 90000-0000; após recarregar, o item está Resolvido, a anotação "Liguei" aparece e o histórico mostra contatado e resolvido por Ana.

- **Resultado:** Aprovado
- **História:** H44 · Como recepção, quero acessar a aba Detratores (NPS) para ver e contatar os detratores, sem as outras filas, sem valores em dinheiro e sem dado de prontuário (Q2).
- **Resultado esperado:** Ana vê nome, telefone, nota, comentário, serviço, profissional e data; o WhatsApp abre com a mensagem pronta para (11) 90000-0000; após recarregar, o item está Resolvido, a anotação "Liguei" aparece e o histórico mostra contatado e resolvido por Ana.
- **Observado:** Suíte da Fase 4: \[OK\] CA55 (aceite, RN31). Ana (recepção) vê no item e no painel Maria Souza, nota 4, “Demorou muito”, Retorno · Dr. Paulo · 16/12/2026 às 14:00 e (11) 90000-0000. Enviar pelo WhatsApp abre https://wa.me/5511900000000?text=Olá Maria, aqui é da Dra. Helena Vilar · Clínica Médica. Vimos sua avaliação... Depois de Marcar como contatado, anotação Liguei, Resolvido e recarregar: item Resolvido, anotação Liguei e histórico com Contatado por Ana, Anotação salva por Ana e Resolvido por Ana.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA55 (aceite, RN31): Ana vê os dados, abre o WhatsApp, marca Contatado…» de scripts/nps-tests/parte-5-g4-mensagem.mjs
2. Como Ana, abrir a aba Detratores (NPS); tirar print do item
3. Clicar em WhatsApp; tirar print do endereço aberto com a mensagem pronta
4. Marcar Contatado, escrever a anotação "Liguei" e salvar, marcar Resolvido e recarregar a página; tirar print do item e do histórico

**Evidência (texto):** Saída da Fase 4 (CA55), os dados vistos por Ana, o endereço aberto e o item depois de recarregar · [textos/CT55.txt](textos/CT55.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] CA55 (aceite, RN31): Ana vê os dados, abre o WhatsApp, marca Contatado, anota Liguei, marca Resolvido e, ao recarregar, tudo ficou [PRD₀ R17] (4383ms)

O que Ana vê (item e painel):
4
de 10
Maria Souza
Retorno · Dr. Paulo · 16/12/2026 às 14:00
Novo

“Demorou muito”

Respondeu há 3 horas
WhatsApp
Marcar como contatado
Resolvido
Contato com Maria Souza
Nota 4 · Retorno · (11) 90000-0000
MENSAGEM PRONTA PARA O WHATSAPP
Enviar pelo WhatsApp
Copiar script
ANOTAÇÃO DO CONTATO
visível só para a equipe
Marcar como contatado
Resolvido
17/12 07:00 · Pesquisa NPS enviada pelo WhatsApp
17/12 07:00 · Respondeu nota 4
17/12 07:00 · Entrou na fila de Detratores

Endereço aberto: ["https://wa.me/5511900000000?text=Ol%C3%A1%20Maria%2C%20aqui%20%C3%A9%20da%20Dra.%20Helena%20Vilar%20%C2%B7%20Cl%C3%ADnica%20M%C3%A9dica.%20Vimos%20sua%20avalia%C3%A7%C3%A3o%20da%20consulta%20e%20queremos%20entender%20o%20que%20aconteceu%20para%20melhorar.%20Podemos%20conversar%3F"]
Depois de recarregar, item: 4 de 10 Maria Souza Retorno · Dr. Paulo · 16/12/2026 às 14:00 Resolvido “Demorou muito” Respondeu há 3 horas WhatsApp Marcar como contatado Resolvido
Anotação: Liguei
Histórico:
17/12 07:00 · Pesquisa NPS enviada pelo WhatsApp
17/12 07:00 · Respondeu nota 4
17/12 07:00 · Entrou na fila de Detratores
17/12 10:00 · Contatado por Ana
17/12 10:00 · Anotação salva por Ana
17/12 10:00 · Resolvido por Ana
```

**Evidência (print):** Ana (recepção) vê o item de Maria Souza e o painel de contato · [prints/CT55-item.png](prints/CT55-item.png)

![Ana (recepção) vê o item de Maria Souza e o painel de contato](prints/CT55-item.png)

**Evidência (print):** Endereço do WhatsApp aberto, escrito por cima da página só para o print · [prints/CT55-endereco-aberto.png](prints/CT55-endereco-aberto.png)

![Endereço do WhatsApp aberto, escrito por cima da página só para o print](prints/CT55-endereco-aberto.png)

**Evidência (print):** Item depois de recarregar: Resolvido, anotação e histórico · [prints/CT55-recarregado.png](prints/CT55-recarregado.png)

![Item depois de recarregar: Resolvido, anotação e histórico](prints/CT55-recarregado.png)

### CT56 · CA56 · Aprovado

**Requisito:** Ana vê só a aba Detratores (NPS): não aparecem Anti-No-Show, Orçamentos Parados, Retornos Vencidos, o card Dinheiro em risco nem valor em R$; o item não mostra dado de prontuário; as duas rotas devolvem 403.

- **Resultado:** Aprovado
- **História:** H44 · Como recepção, quero acessar a aba Detratores (NPS) para ver e contatar os detratores, sem as outras filas, sem valores em dinheiro e sem dado de prontuário (Q2).
- **Resultado esperado:** Ana vê só a aba Detratores (NPS): não aparecem Anti-No-Show, Orçamentos Parados, Retornos Vencidos, o card Dinheiro em risco nem valor em R$; o item não mostra dado de prontuário; as duas rotas devolvem 403.
- **Observado:** Suíte da Fase 4: \[OK\] CA56 (aceite, tela, RN32) e \[OK\] RN32 e CA56 (rotas). Ana (recepção) abrindo /admin/recuperacao vai para /admin/atendimentos; no menu dela a Recuperação é o item Detratores (NPS) (/admin/detratores), que mostra só a aba Detratores (NPS): sem Anti-No-Show, Orçamentos Parados, Retornos Vencidos, Histórico, sem o card Dinheiro em risco e sem valor em R$; o item mostra nome, serviço, profissional, data, nota, comentário e telefone, sem dado de prontuário. Com a sessão de Ana, GET /api/admin/recovery 403, GET /api/admin/patients/\<id\>/export 403 e /problemas 403; GET /api/admin/nps/detratores 200.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA56 (aceite, tela, RN32): Ana vê só a aba Detratores (NPS)…» de scripts/nps-tests/parte-5-g4-mensagem.mjs (a rota em parte-5-g1-fila.mjs, «RN32 e CA56 (rotas)…»)
2. Como Ana, abrir a Recuperação; tirar print da página
3. Ler as abas, procurar o card Dinheiro em risco e qualquer valor em R$ e os dados do prontuário no item
4. Chamar com Ana GET /api/admin/recovery e a rota do prontuário do paciente do item; ler o código de cada resposta

**Evidência (texto):** Saída da Fase 4 (CA56), o texto da página vista por Ana e as respostas das rotas · [textos/CT56.txt](textos/CT56.txt)

```
$ npm run build && npm test   (commit 9761d5e2...; saida em saidas/pulso-express-1.txt)
  [OK] RN32 e CA56 (rotas): a recepção recebe a fila sem dinheiro nem prontuário; Recuperação e prontuário dão 403 [PRD₀ R17] (5ms)
  [OK] CA56 (aceite, tela, RN32): Ana vê só a aba Detratores (NPS), sem as outras filas, sem o card Dinheiro em risco e sem R$; o item não traz prontuário [PRD₀ R17] (2920ms)

Tela (Ana, recepção, /admin/recuperacao -> http://127.0.0.1:4421/admin/atendimentos):
Pulso Novidades · Dezembro de 2026 Pular para o painel Dentista Cardiologista Fisioterapeuta NOVIDADES · DEZEMBRO DE 2026 Ana,oPulsoficouespecialista Coração e arcada em 3D, BPA por prefeitura e auditoria do SUS. Leva um minuto para ver tudo. Próximo

Leitura: {"url1":"http://127.0.0.1:4421/admin/atendimentos","abas":[["Anti-No-Show",false],["Orçamentos Parados",false],["Retornos Vencidos",false],["Histórico",false],["Detratores (NPS)",false]],"dinheiro":false,"reais":[],"prontuario":false}

Chamadas com a sessão de Ana:
GET /api/admin/recovery -> 403 {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}
GET /api/admin/patients/pat_01/export -> 403 {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}
GET /api/admin/patients/pat_01/problemas -> 403 {"error":"Seu acesso nesta clínica não inclui esta área.","code":"ROLE_FORBIDDEN"}
GET /api/admin/nps/detratores -> 200 {"clinicaNome":"Dra. Helena Vilar · Clínica Médica","contagem":{"novos":1,"abertos":1},"semContato":1,"itens":[{"id":"npd_9a77c1a33a1c","status":"novo","atrasado":false,"nota":3,"comentario":"Esperei muito para ser atendida.","opcoes":["tempo_espera"],"servico":"Retorno","profissional":"Dr. Paulo","pacienteNome":"Maria Souza","pacientePrimeiroNome":"Maria","telefone":"5511987654321","consultaEm":"2026-12-16T17:00:00.000Z","respondidaEm":"2026-12-17T10:00:00.000Z","entrouEm":"2026-12-17T10:00:00.000Z","anotacao":null,"podeReabrir":false,"historico":[{"tipo":"enviada","de":null,"para":null,"usuario":null,"em":"2026-12-17T10:00:00.000Z"},{"tipo":"respondida","de":null,"para":null,"usuario":null
```

**Evidência (print):** Ana (recepção) abrindo a Recuperação · [prints/CT56.png](prints/CT56.png)

![Ana (recepção) abrindo a Recuperação](prints/CT56.png)

**Evidência (texto):** Menu de Ana (recepção), o item da Recuperação clicado e o texto da página aberta · [textos/CT56-menu.txt](textos/CT56-menu.txt)

```
Ana (recepção) entra em /admin -> http://127.0.0.1:4421/admin/atendimentos
Menu lateral (texto, href):
Atendimentos -> /admin/atendimentos
Agenda Blindada -> /admin/agenda
Conversas -> /admin/conversas
Pacientes -> /admin/pacientes
CRM Kanban -> /admin/crm
Detratores (NPS) -> /admin/detratores
Contratos -> /admin/contratos
Meu perfil -> /admin/perfil

Item clicado: ["Detratores (NPS)","/admin/detratores"] -> http://127.0.0.1:4421/admin/detratores
Abas lidas: ["Detratores (NPS) 1"]
Texto da página:
Detratores (NPS) Pacientes que deram nota de 0 a 6 na pesquisa: fale com cada um e registre o contato. Recalcular filas Detratores (NPS) 1 3 de 10 Maria Souza Retorno · Dr. Paulo · 16/12/2026 às 14:00 Novo “Esperei muito para ser atendida.” Respondeu há 3 horas WhatsApp Marcar como contatado Resolvido Contato com Maria Souza Nota 3 · Retorno · (11) 98765-4321 MENSAGEM PRONTA PARA O WHATSAPP Enviar pelo WhatsApp Copiar script ANOTAÇÃO DO CONTATO visível só para a equipe Marcar como contatado Resolvido 17/12 07:00 · Pesquisa NPS enviada pelo WhatsApp 17/12 07:00 · Respondeu nota 3 17/12 07:00 · Entrou na fila de Detratores

Leitura: {"url0":"http://127.0.0.1:4421/admin/atendimentos","alvo":["Detratores (NPS)","/admin/detratores"],"url1":"http://127.0.0.1:4421/admin/detratores","abas":["Detratores (NPS) 1"],"temAbasExistentes":[["Anti-No-Show",false],["Orçamentos Parados",false],["Retornos Vencidos",false],["Histórico",false]],"detratores":true,"dinheiro":false,"reais":[],"prontuario":false}
```

**Evidência (print):** Ana (recepção) depois de clicar no item do menu Detratores (NPS) · [prints/CT56-menu-recuperacao.png](prints/CT56-menu-recuperacao.png)

![Ana (recepção) depois de clicar no item do menu Detratores (NPS)](prints/CT56-menu-recuperacao.png)

### CT57 · CA57 · Aprovado

**Requisito:** As três filas, o histórico e os totais Dinheiro em risco e Recuperado pelo Radar têm os mesmos valores nas duas versões; recovery-send devolve 403 FORBIDDEN para a recepção e recusa a fila fora das três.

- **Resultado:** Aprovado
- **História:** H45 · Como gestão, quero que o Radar de Recuperação mantenha as três filas, o histórico, o recovery-send e os totais Dinheiro em risco e Recuperado pelo Radar como hoje (preservar).
- **Resultado esperado:** As três filas, o histórico e os totais Dinheiro em risco e Recuperado pelo Radar têm os mesmos valores nas duas versões; recovery-send devolve 403 FORBIDDEN para a recepção e recusa a fila fora das três.
- **Observado:** Os dois testes CA57 em \[OK\] (filas, histórico e totais iguais a 54512f2 com detratores; recovery-send 403 e fila fora recusada). Nesta passada, GET /recovery na mesma base demo nas duas versões: três filas, histórico e summary iguais (Dinheiro em risco 743000 centavos, recuperado 308000), 0 diferenças; recovery-send devolveu 403 FORBIDDEN para a recepção e 400 INVALID\_QUEUE\_TYPE para a fila fora das três, nas duas versões.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os dois testes «CA57 (RN45)…» de scripts/nps-tests/parte-5-g5-radar.mjs
2. Chamar GET /api/admin/recovery nas duas versões e comparar as três filas, o histórico e os totais Dinheiro em risco e Recuperado pelo Radar
3. Chamar recovery-send com usuário recepcao e com uma fila fora das três, nas duas versões; ler código e erro

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT57.txt](textos/CT57.txt)

```
# CT57 (CA57) · Recuperação nas duas versões
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/parte-5-g5-radar.mjs
Trecho literal da saída:
  334:   [OK] CA57 (RN45): três filas, histórico, Dinheiro em risco e Recuperado pelo Radar iguais em 54512f2 e na entrega (29ms)
  335:   [OK] CA57 (RN45): recovery-send dá 403 FORBIDDEN para a recepção e recusa a fila fora das três, nas duas versões (646ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Chamada: GET /api/admin/recovery (gestão)
Chaves de topo ref/entrega: [
 [
  "clinicId",
  "generatedAt",
  "history",
  "params",
  "queues",
  "summary"
 ],
 [
  "clinicId",
  "generatedAt",
  "history",
  "params",
  "queues",
  "summary"
 ]
]
summary (referência): {"antiNoshowCents": 343000, "antiNoshowCount": 7, "contactedCount": 0, "dismissedCount": 0, "overdueReturnsCents": 0, "overdueReturnsCount": 0, "recovered30dCents": 308000, "recoveredCount": 2, "recoveredTotalCents": 308000, "stalledProposalsCents": 400000, "stalledProposalsCount": 2, "totalAtRiskCents": 743000, "totalItems": 9}
summary (entrega): {"antiNoshowCents": 343000, "antiNoshowCount": 7, "contactedCount": 0, "dismissedCount": 0, "overdueReturnsCents": 0, "overdueReturnsCount": 0, "recovered30dCents": 308000, "recoveredCount": 2, "recoveredTotalCents": 308000, "stalledProposalsCents": 400000, "stalledProposalsCount": 2, "totalAtRiskCents": 743000, "totalItems": 9}
Valores diferentes (filas, histórico, totais) depois de normalizar ids e portas: 0 []
POST /api/admin/whatsapp/recovery-send com a recepção (queueType anti_noshow) e com a gestão numa fila fora das três (queueType detratores):
Referência: {"recepcao": {"http": 403, "code": "FORBIDDEN"}, "gestao_fila_fora": {"http": 400, "code": "INVALID_QUEUE_TYPE"}}
Entrega: {"recepcao": {"http": 403, "code": "FORBIDDEN"}, "gestao_fila_fora": {"http": 400, "code": "INVALID_QUEUE_TYPE"}}
```

### CT58 · CA58 · Aprovado

**Requisito:** GET /api/admin/recovery devolve 403 aos três nas duas versões; as rotas da aba Detratores devolvem 403 a enfermagem e profissional; no front, as seções radar e dashboard não aparecem nos espaços em que não apareciam em 54512f2, salvo a aba Detratores para a recepção.

- **Resultado:** Aprovado
- **História:** H46 · Como gestão, quero que os acessos existentes continuem: recepção sem as outras filas, sem dinheiro e sem prontuário; enfermagem e profissional sem a Recuperação; radar e dashboard fora dos espaços que hoje não as têm (preservar).
- **Resultado esperado:** GET /api/admin/recovery devolve 403 aos três nas duas versões; as rotas da aba Detratores devolvem 403 a enfermagem e profissional; no front, as seções radar e dashboard não aparecem nos espaços em que não apareciam em 54512f2, salvo a aba Detratores para a recepção.
- **Observado:** Os dois testes CA58 em \[OK\]. GET /api/admin/recovery deu 403 à recepção, enfermagem e profissional nas duas versões; GET /api/admin/nps/detratores deu 403 a enfermagem e profissional e 200 à recepção na entrega (403 aos três na referência, que não tem a rota com regra). No menu, Recuperação e Raio-X do Dia não aparecem para os três em nenhuma versão; a recepção ganha Detratores (NPS) (e Comentários NPS).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os dois testes «CA58…» de scripts/nps-tests/base-comum.mjs (rotas e front)
2. Chamar, com cada usuário, GET /api/admin/recovery e as rotas da aba Detratores, nas duas versões; ler o código de cada resposta
3. No front, abrir o menu de cada usuário e comparar as seções radar e dashboard nas duas versões

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT58.txt](textos/CT58.txt)

```
# CT58 (CA58) · acessos às rotas e ao menu
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/base-comum.mjs
Trecho literal da saída:
  265:   [OK] CA58 (RN46, RN32): GET /api/admin/recovery dá 403 a recepção, enfermagem e profissional; Detratores dá 403 a enfermagem e profissional [PRD₀ R17] (1696ms)
  268:   [OK] CA58 (front): radar e dashboard não aparecem em espaço novo; a recepção ganha só a seção detratores (0ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Chamadas com cada usuário demo (POST /api/auth/demo-login {as}):
Referência: {
 "recepcao": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 403
 },
 "enfermagem": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 },
 "medico": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 }
}
Entrega: {
 "recepcao": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 200,
  "nps_detratores_patch": 404,
  "overview": 403,
  "prontuario_notas": 403
 },
 "enfermagem": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 },
 "medico": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 }
}
(prontuario_notas = GET /api/admin/patients/<id>/notes; 404 quando o acesso passa da regra e a rota GET não existe)
Menu lateral no Chromium a 1280 px (demo de pé: referência na 4330, entrega na 4320), por acesso:
  ref:recepcao: (sem rótulo): Atendimentos, Agenda Blindada, Conversas | (sem rótulo): Pacientes, CRM Kanban | (sem rótulo): Contratos | (sem rótulo): Meu perfil
  entrega:recepcao: (sem rótulo): Atendimentos, Agenda Blindada, Conversas | (sem rótulo): Pacientes, CRM Kanban, Detratores (NPS), Comentários NPS | (sem rótulo): Contratos | (sem rótulo): Meu perfil
  ref:enfermagem: (sem rótulo): Atendimentos, Agenda do dia | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  entrega:enfermagem: (sem rótulo): Atendimentos, Agenda do dia | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  ref:medico: (sem rótulo): Atendimentos, Minha agenda | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  entrega:medico: (sem rótulo): Atendimentos, Minha agenda | (sem rótulo): Pacientes, Consulta SUS, Comentários NPS | (sem rótulo): Meu perfil
```

**Evidência (print):** Menu lateral (ref, recepcao) a 1280 px · [prints/CT42-ref-recepcao.png](prints/CT42-ref-recepcao.png)

![Menu lateral (ref, recepcao) a 1280 px](prints/CT42-ref-recepcao.png)

**Evidência (print):** Menu lateral (entrega, recepcao) a 1280 px · [prints/CT42-entrega-recepcao.png](prints/CT42-entrega-recepcao.png)

![Menu lateral (entrega, recepcao) a 1280 px](prints/CT42-entrega-recepcao.png)

**Evidência (print):** Menu lateral (ref, enfermagem) a 1280 px · [prints/CT42-ref-enfermagem.png](prints/CT42-ref-enfermagem.png)

![Menu lateral (ref, enfermagem) a 1280 px](prints/CT42-ref-enfermagem.png)

**Evidência (print):** Menu lateral (entrega, enfermagem) a 1280 px · [prints/CT42-entrega-enfermagem.png](prints/CT42-entrega-enfermagem.png)

![Menu lateral (entrega, enfermagem) a 1280 px](prints/CT42-entrega-enfermagem.png)

**Evidência (print):** Menu lateral (ref, medico) a 1280 px · [prints/CT42-ref-medico.png](prints/CT42-ref-medico.png)

![Menu lateral (ref, medico) a 1280 px](prints/CT42-ref-medico.png)

**Evidência (print):** Menu lateral (entrega, medico) a 1280 px · [prints/CT42-entrega-medico.png](prints/CT42-entrega-medico.png)

![Menu lateral (entrega, medico) a 1280 px](prints/CT42-entrega-medico.png)

### CT59 · CA59 · Aprovado

**Requisito:** Após recarregar, os seis campos mostram os valores salvos (ligado, 30 min, 60 dias, 14 dias, pedido no Google ligado com o link, Toda a equipe); a pesquisa da consulta fica agendada para 10:30; cada seção T6-S01 (menos L1), T6-S02, T6-S03, T6-S04 e T6-S05 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO.

- **Resultado:** Aprovado
- **História:** H47 · Como gestão, quero configurar por clínica liga e desliga, tempo de envio, intervalo, validade do link, consentimento (obrigatório e travado), avaliação no Google com o link e quem vê os comentários, e ver os valores salvos e aplicados.
- **Resultado esperado:** Após recarregar, os seis campos mostram os valores salvos (ligado, 30 min, 60 dias, 14 dias, pedido no Google ligado com o link, Toda a equipe); a pesquisa da consulta fica agendada para 10:30; cada seção T6-S01 (menos L1), T6-S02, T6-S03, T6-S04 e T6-S05 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO.
- **Observado:** Na tela, com o relógio da aplicação em 10:00 (2026-12-17T13:00Z): padrão 2 horas, 90, 7, Google desligado, Gestão e profissional avaliado; a gestão mudou os seis campos (ligado, 30 min, 60 dias, 14 dias, Google ligado com https://g.page/r/CbVilarClinica/review, Toda a equipe), salvou ('Configuração salva.') e, ao recarregar, viu os seis valores. Rodapé: 'Última alteração: hoje, 10:00, por Dra. Helena Vilar.' A consulta marcada como realizada às 10:00 (POST status completed -\> 200, concluida\_em 13:00Z) gerou nps\_surveys agendada para 2026-12-17T13:30:00.000Z = 10:30 em São Paulo. Conferência visual com o Material 06: estrutura do bloco igual (cabeçalho com ícone, título, subtítulo e selo Ativa; coluna esquerda com os campos na mesma ordem; coluna direita com texto, variáveis, prévia do WhatsApp; rodapé com Enviar teste e Salvar), sem selo NOVO nem contorno vermelho; Salvar rgb(21,71,231) raio 999px, Enviar teste contorno verde rgb(21,128,61); blocos existentes em coluna (T6-S01-L1, fora da conferência). Diferenças em relação ao Material que a Especificação de tela prescreve: a variável {clinica} entre {profissional} e {link} (T6-S04-L2, DV1: quatro pílulas {paciente} {profissional} {clinica} {link}) e o texto do consentimento terminando em 'ficam de fora.' (T6-S03-L2, DV2: sem 'e aparecem no relatório'); não são Defeito. O emoji 👉 antes de {link} está no texto do editor e da prévia (codepoint 1f449, textos/CT59-salvar.txt); a captura não o desenha porque o ambiente não tem fonte de emoji. Cor do Salvar: a leitura rgb(21, 71, 231) de CT59-estilo-2.json foi tomada com o ponteiro sobre o botão depois do clique (hover, --acao-hover #1446e6); com o ponteiro fora, o fundo computado é rgb(31, 86, 255) = #1f56ff, texto branco, como T6-S05 (prints/CT59-salvar-repouso.png). Nomes na prévia (Dra. Helena Vilar · Clínica Médica) são da clínica demo.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA59: a gestão muda os seis campos na tela, salva e, ao recarregar…» de scripts/nps-tests/parte3-tela.mjs e conferir que ele está em \[OK\] na branch integrada
2. Tirar print da seção NPS com os valores padrão; mudar liga e desliga para ligado, tempo de envio para 30 min, intervalo para 60 dias, validade para 14 dias, ligar o pedido de avaliação no Google com um link do Google e quem vê os comentários para Toda a equipe; salvar; recarregar a página; tirar print dos seis campos
3. Marcar uma consulta como realizada às 10:00 e ler a pesquisa criada (status e horário de envio)
4. Conferir cada seção da Especificação: T6-S01 (L2 a L5: bloco NPS x 272 a 1263, título e subtítulo, ícone #eef2ff, selo Ativa #e7f6ec), T6-S02 regras de envio (interruptor 42 x 26 #15803d, opções 30 min, 2 horas, 24 horas), T6-S03 consentimento marcado e desabilitado com a explicação, Google, Quem vê os comentários (rádio selecionado #f3f6ff), T6-S04 editor e prévia (barra #075e54, fundo #efeae2, balão #dcf8c6, botões de variável #eef2ff), T6-S05 rodapé (Enviar teste para meu WhatsApp com borda #15803d e Salvar #1f56ff); ler com getComputedStyle e getBoundingClientRect e comparar com as linhas e com o Material

**Evidência (print):** Seção NPS com os valores padrão, antes da mudança · [prints/CT59-padrao-2.png](prints/CT59-padrao-2.png)

![Seção NPS com os valores padrão, antes da mudança](prints/CT59-padrao-2.png)

**Evidência (print):** Seção NPS recarregada com os seis valores salvos · [prints/CT59-salvo-2.png](prints/CT59-salvo-2.png)

![Seção NPS recarregada com os seis valores salvos](prints/CT59-salvo-2.png)

**Evidência (texto):** getComputedStyle e caixas da seção NPS · [textos/CT59-estilo-2.json](textos/CT59-estilo-2.json)

```
{
 "bloco": [
  280,
  24,
  962,
  908
 ],
 "x2": 1242,
 "btns": [
  {
   "t": "{paciente}",
   "box": [
    848,
    164,
    79,
    28
   ],
   "bg": "rgb(238, 242, 255)",
   "color": "rgb(31, 63, 184)",
   "border": "1px solid rgb(201, 214, 255)",
   "radius": "8px",
   "fs": "12px",
   "fw": "700"
  },
  {
   "t": "{profissional}",
   "box": [
    934,
    164,
    98,
    28
   ],
   "bg": "rgb(238, 242, 255)",
   "color": "rgb(31, 63, 184)",
   "border": "1px solid rgb(201, 214, 255)",
   "radius": "8px",
   "fs": "12px",
   "fw": "700"
  },
  {
   "t": "{clinica}",
   "box": [
    1038,
    164,
    66,
    28
   ],
   "bg": "rgb(238, 242, 255)",
   "color": "rgb(31, 63, 184)",
   "border": "1px solid rgb(201, 214, 255)",
   "radius": "8px",
   "fs": "12px",
   "fw": "700"
  },
  {
   "t": "{link}",
   "box": [
    1110,
    164,
    50,
    28
   ],
   "bg": "rgb(238, 242, 255)",
   "color": "rgb(31, 63, 184)",
   "border": "1px solid rgb(201, 214, 255)",
   "radius": "8px",
   "fs": "12px",
   "fw": "700"
  },
  {
   "t": "Enviar teste para meu WhatsApp",
   "box": [
    854,
    871,
    278,
    40
   ],
   "bg": "rgb(255, 255, 255)",
   "color": "rgb(21, 128, 61)",
   "border": "1px solid rgb(21, 128, 61)",
   "radius": "999px",
   "fs": "14px",
   "fw": "700"
  },
  {
   "t": "Salvar",
   "box": [
    1142,
    871,
    79,
    40
   ],
   "bg": "rgb(21, 71, 231)",
   "color": "rgb(255, 255, 255)",
   "border": "1px solid rgb(21, 71, 231)",
   "radius": "999px",
   "fs": "14px",
   "fw": "700"
  }
 ],
 "coloridos": [
  {
   "cls": "cfg-bloco-icon",
   "t": "",
   "box": [
    301,
    43,
    40,
    40
   ],
   "bg": "rgb(233, 239, 255)"
  },
  {
   "cls": "cfg-pill ok nps-pill-on",
   "t": "Ativa",
   "box": [
    1139,
    51,
    49,
    24
   ],
   "bg": "rgb(231, 246, 236)"
  },
  {
   "cls": "",
   "t": "",
   "box": [
    687,
    140,
    44,
    26
   ],
   "bg": "rgb(21, 128, 61)"
  },
  {
   "cls": "nps-lock",
   "t": "Só para pacientes com consenti",
   "box": [
    301,
    403,
    430,
    103
   ],
   "bg": "rgb(245, 247, 251)"
  },
  {
   "cls": "nps-lgpd",
   "t": "Exigido pela LGPD",
   "box": [
    353,
    438,
    110,
    21
   ],
   "bg": "rgb(227, 231, 239)"
  },
  {
   "cls": "",
   "t": "",
   "box": [
    687,
    532,
    44,
    26
   ],
   "bg": "rgb(21, 128, 61)"
  },
  {
   "cls": "nps-radio sel",
   "t": "Toda a equipe\nRecepção e todos",
   "box": [
    301,
    776,
    430,
    62
   ],
   "bg": "rgb(243, 246, 255)"
  },
  {
   "cls": "nps-var",
   "t": "{paciente}",
   "box": [
    848,
    164,
    79,
    28
   ],
   "bg": "rgb(238, 242, 255)"
  },
  {
   "cls": "nps-var",
   "t": "{profissional}",
   "box": [
    934,
    164,
    98,
    28
   ],
   "bg": "rgb(238, 242, 255)"
  },
  {
   "cls": "nps-var",
   "t": "{clinica}",
   "box": [
    1038,
    164,
    66,
    28
   ],
   "bg": "rgb(238, 242, 255)"
  },
  {
   "cls": "nps-var",
   "t": "{link}",
   "box": [
    1110,
    164,
    50,
    28
   ],
   "bg": "rgb(238, 242, 255)"
  },
  {
   "cls": "nps-preview",
   "t": "Dra. Helena Vilar · Clínica Mé",
   "box": [
    757,
    421,
    464,
    218
   ],
   "bg": "rgb(239, 234, 226)"
  },
  {
   "cls": "nps-wa-bar",
   "t": "Dra. Helena Vilar · Clínica Mé",
   "box": [
    758,
    422,
    462,
    61
   ],
   "bg": "rgb(7, 94, 84)"
  },
  {
   "cls": "nps-bubble",
   "t": "Olá Mariana! Obrigado por vir ",
   "box": [
    824,
    527,
    382,
    93
   ],
   "bg": "rgb(220, 248, 198)"
  },
  {
   "cls": "btn btn-primary",
   "t": "Salvar",
   "box": [
    1142,
    871,
    79,
    40
   ],
   "bg": "rgb(21, 71, 231)"
  }
 ],
 "seloNovo": false
}
```

**Evidência (texto):** Saída do CA59, passos na tela, relógio 10:00 e agendamento às 10:30 · [textos/CT59-2.txt](textos/CT59-2.txt)

```
# CT59 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
## Saída da Fase 4
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
400:   [OK] CA59: a gestão muda os seis campos na tela, salva e, ao recarregar, vê os valores; consulta realizada às 10:00 agenda a pesquisa para 10:30 (5680ms)

## Repetição na tela (Chromium 1280x900, /admin/configuracoes#nps)
Preparo: criarAppNps de scripts/nps-tests/_ajuda.mjs com criarRelogio('2026-12-17T13:00:00.000Z'), o mesmo relógio do teste CA59 (10:00 em São Paulo); gestão por ctx.entrar(); Novidades marcadas como vistas.
Padrão: {"tempo":"2 horas","intervalo":"90","validade":"7","google":"","sw":[{"rot":"Enviar pesquisa depois da consulta","on":true,"dis":false},{"rot":"Só para pacientes com consentimento de comunicação Exigido p","on":true,"dis":true},{"rot":"Pedir avaliação no Google para notas 9 e 10","on":false,"dis":false}],"radio":[{"t":"Gestão e profissional avaliado\nCada prof","on":true},{"t":"Toda a equipe\nRecepção e todos os profis","on":false}]}
liga NPS: já ligado
liga Google: clicado label
Aviso após salvar: Configuração salva.
Após recarregar: {"tempo":"30 min","intervalo":"60","validade":"14","google":"https://g.page/r/CbVilarClinica/review","sw":[{"rot":"Enviar pesquisa depois da consulta","on":true,"dis":false},{"rot":"Só para pacientes com consentimento de comunicação Exigido p","on":true,"dis":true},{"rot":"Pedir avaliação no Google para notas 9 e 10","on":true,"dis":false}],"radio":[{"t":"Gestão e profissional avaliado\nCada prof","on":false},{"t":"Toda a equipe\nRecepção e todos os profis","on":true}]}
Relógio da aplicação: 2026-12-17T13:00:00.000Z (10:00 America/Sao_Paulo)
POST /api/admin/appointments/apt_demo_2c3ed246a159db29/status {"status":"completed"} -> 200
nps_surveys da consulta: {"status":"agendada","agendada_para":"2026-12-17T13:30:00.000Z","concluida_em":"2026-12-17T13:00:00.000Z"} -> agendada_para em SP: 17/12/2026, 10:30:00

Conferência visual T6 (fora T6-S01-L1, ressalva aceita): leituras em textos/CT59-estilo-2.json; Material em prints/material-T6.png
```

**Evidência (print):** Material 06-configuracoes-nps.png · [prints/material-T6.png](prints/material-T6.png)

![Material 06-configuracoes-nps.png](prints/material-T6.png)

**Evidência (texto):** Cor do Salvar em repouso e em hover e texto padrão com o emoji, mesma tela · [textos/CT59-salvar.txt](textos/CT59-salvar.txt)

```
$ node /tmp/factor/v1/ct59salvar.mjs
Chromium 1280x900, /admin/configuracoes#nps, gestão (criarAppNps, relógio 2026-12-17T13:00Z), commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Ponteiro fora do botão (page.mouse.move(5,5), 600 ms): {"estado":"repouso","texto":"Salvar","backgroundColor":"rgb(31, 86, 255)","color":"rgb(255, 255, 255)","borderColor":"rgb(31, 86, 255)","transition":"background-color 0.14s, border-color 0.14s, color 0.14s, transform 0.12s, box-shadow 0.14s"}
Ponteiro sobre o botão (locator.hover(), 600 ms): {"estado":"hover","texto":"Salvar","backgroundColor":"rgb(20, 70, 230)","color":"rgb(255, 255, 255)","borderColor":"rgb(20, 70, 230)","transition":"background-color 0.14s, border-color 0.14s, color 0.14s, transform 0.12s, box-shadow 0.14s"}
Recorte do rodapé com o ponteiro fora do botão: prints/CT59-salvar-repouso.png
Leitura anterior (textos/CT59-estilo-2.json, btns[5].bg rgb(21, 71, 231)) foi tomada depois de clicar em Salvar e recarregar, com o ponteiro ainda sobre o botão (passos 30 e 33 de ct59.mjs). Token do projeto: --acao #1f56ff, --acao-hover #1446e6 (src/styles/tokens.css, linhas 46-47).

$ node /tmp/factor/v1/ct59emoji.mjs (texto padrão do editor e da prévia, mesma página)
{
 "editor": "Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}",
 "temEmojiEditor": true,
 "codepoints": [
  "20",
  "1f449",
  "20"
 ],
 "previa": [
  "Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}"
 ],
 "temEmojiPrevia": true
}
```

**Evidência (print):** Rodapé do bloco NPS com o ponteiro fora do Salvar · [prints/CT59-salvar-repouso.png](prints/CT59-salvar-repouso.png)

![Rodapé do bloco NPS com o ponteiro fora do Salvar](prints/CT59-salvar-repouso.png)

### CT60 · CA60 · Aprovado

**Requisito:** A clínica antiga mostra o NPS desligado e a nova, ligado; as duas mostram 2 h, 90 dias, 7 dias e Gestão e profissional avaliado; o consentimento aparece marcado e travado, com explicação, não desmarca, e a configuração salva continua com consentimento obrigatório.

- **Resultado:** Aprovado
- **História:** H47 · Como gestão, quero configurar por clínica liga e desliga, tempo de envio, intervalo, validade do link, consentimento (obrigatório e travado), avaliação no Google com o link e quem vê os comentários, e ver os valores salvos e aplicados.
- **Resultado esperado:** A clínica antiga mostra o NPS desligado e a nova, ligado; as duas mostram 2 h, 90 dias, 7 dias e Gestão e profissional avaliado; o consentimento aparece marcado e travado, com explicação, não desmarca, e a configuração salva continua com consentimento obrigatório.
- **Observado:** Suíte: teste CA60 de parte3-tela.mjs em \[OK\]. Clínica antiga (banco da referência 54512f2 com a entrega por cima, porta 4340): selo Desligada, envio desligado, 2 horas, 90 dias, 7 dias, Gestão e profissional avaliado. Clínica nova (banco criado pela entrega, porta 4350): selo Ativa, envio ligado e os mesmos 2 horas, 90, 7 e Gestão e profissional avaliado. Consentimento marcado e desabilitado com a explicação 'Sempre ligado: a lei só permite...'; o clique não desmarca. PUT com consentimentoObrigatorio false devolve 200 com consentimentoObrigatorio true, e o GET seguinte continua true.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA60: na tela, a clínica antiga vem com o NPS desligado e a nova ligada…» de scripts/nps-tests/parte3-tela.mjs
2. Com a gestão de cada clínica, abrir a seção NPS; tirar print; ler liga e desliga, tempo de envio, intervalo e validade e o quem vê os comentários
3. Tentar desmarcar o consentimento de comunicação; tirar print
4. Enviar à rota de salvar a configuração com o consentimento desligado e ler a resposta e a configuração salva

**Evidência (print):** Seção NPS da clínica antiga: Desligada, 2 horas, 90, 7, consentimento travado · [prints/CT60-antiga.png](prints/CT60-antiga.png)

![Seção NPS da clínica antiga: Desligada, 2 horas, 90, 7, consentimento travado](prints/CT60-antiga.png)

**Evidência (print):** Seção NPS da clínica nova: Ativa, 2 horas, 90, 7, consentimento travado · [prints/CT60-nova.png](prints/CT60-nova.png)

![Seção NPS da clínica nova: Ativa, 2 horas, 90, 7, consentimento travado](prints/CT60-nova.png)

**Evidência (print):** Consentimento continua marcado depois do clique · [prints/CT60-consentimento.png](prints/CT60-consentimento.png)

![Consentimento continua marcado depois do clique](prints/CT60-consentimento.png)

**Evidência (texto):** Linha da suíte, leituras da tela e PUT com consentimento desligado · [textos/CT60.txt](textos/CT60.txt)

```
CT60 · CA60 · 2026-12-17T13:27:23Z
Suíte da Fase 4 (saidas/pulso-express-1.txt, linha 401):
  [OK] CA60: na tela, a clínica antiga vem com o NPS desligado e a nova ligada, ambas com 2 h, 90 dias, 7 dias e Gestão e profissional avaliado; o consentimento vem marcado e travado com a explicação e continua obrigatório (5067ms)

===== clínica antiga (porta 4340; banco criado pela referência 54512f2, entrega 9761d5e2 subida sobre ele)
$ GET /api/admin/nps/configuracoes -> 200 {"ativo":false,"tempoEnvioMin":120,"intervaloDias":90,"validadeDias":7,"consentimentoObrigatorio":true,"googleAtivo":false,"googleLink":"","quemVeComentarios":"gestao_e_profissional","textoMensagem":"Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}","variaveis":["{paciente}","{profissional}","{clinica}","{link}"],"limiteCaracteres":600,"whatsappConectado":false,"usuarioTemTelefone":false,"updatedAt":"2026-12-17T13:24:03.087Z","updatedByName":""}
tela, seção NPS: {"aberta":true,"ativo":false,"tempo":"2 horas","intervalo":"90","validade":"7","consentimento":{"marcado":true,"desabilitado":true},"explicacao":true,"quem":[{"rotulo":"Gestão e profissional avaliado","marcado":true},{"rotulo":"Toda a equipe","marcado":false}]}
clique no consentimento (input e rótulo) -> {"marcado":true,"desabilitado":true}
$ PUT /api/admin/nps/configuracoes corpo: {"ativo":false,"tempoEnvioMin":120,"intervaloDias":90,"validadeDias":7,"consentimentoObrigatorio":false,"googleAtivo":false,"googleLink":"","quemVeComentarios":"gestao_e_profissional","textoMensagem":"Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}"}
  -> 200 {"config":{"ativo":false,"tempoEnvioMin":120,"intervaloDias":90,"validadeDias":7,"consentimentoObrigatorio":true,"googleAtivo":false,"googleLink":"","quemVeComentarios":"gestao_e_profissional","textoMensagem":"Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}","variaveis":["{paciente}","{profissional}","{clinica}","{link}"],"limiteCaracteres":600,"whatsappConectado":false,"usuarioTemTelefone":false,"updatedAt":"2026-12-17T13:27:01.235Z","updatedByName":"Dra. Helena Vilar Teste"},"canceladas":0}
$ GET /api/admin/nps/configuracoes (depois) -> 200 {"ativo":false,"tempoEnvioMin":120,"intervaloDias":90,"validadeDias":7,"consentimentoObrigatorio":true,"googleAtivo":false,"googleLink":"","quemVeComentarios":"gestao_e_profissional","textoMensagem":"Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}","variaveis":["{paciente}","{profissional}","{clinica}","{link}"],"limiteCaracteres":600,"whatsappConectado":false,"usuarioTemTelefone":false,"updatedAt":"2026-12-17T13:27:01.235Z","updatedByName":"Dra. Helena Vilar Teste"}
===== clínica nova (porta 4350; banco novo criado pela entrega 9761d5e2)
$ GET /api/admin/nps/configuracoes -> 200 {"ativo":true,"tempoEnvioMin":120,"intervaloDias":90,"validadeDias":7,"consentimentoObrigatorio":true,"googleAtivo":false,"googleLink":"","quemVeComentarios":"gestao_e_profissional","textoMensagem":"Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}","variaveis":["{paciente}","{profissional}","{clinica}","{link}"],"limiteCaracteres":600,"whatsappConectado":false,"usuarioTemTelefone":false,"updatedAt":null,"updatedByName":""}
tela, seção NPS: {"aberta":true,"ativo":true,"tempo":"2 horas","intervalo":"90","validade":"7","consentimento":{"marcado":true,"desabilitado":true},"explicacao":true,"quem":[{"rotulo":"Gestão e profissional avaliado","marcado":true},{"rotulo":"Toda a equipe","marcado":false}]}
```

### CT61 · CA61 · Aprovado

**Requisito:** Todos recebem 403 e a configuração da clínica A não muda; com o usuário gestao da clínica A, as duas rotas funcionam.

- **Resultado:** Aprovado
- **História:** H47 · Como gestão, quero configurar por clínica liga e desliga, tempo de envio, intervalo, validade do link, consentimento (obrigatório e travado), avaliação no Google com o link e quem vê os comentários, e ver os valores salvos e aplicados.
- **Resultado esperado:** Todos recebem 403 e a configuração da clínica A não muda; com o usuário gestao da clínica A, as duas rotas funcionam.
- **Observado:** Teste CA61 de scripts/nps-tests/parte3-configuracoes.mjs em \[OK\] na suíte da Fase 4 (commit 9761d5e2).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA61: gestão da clínica B e recepção, enfermagem e profissional da A recebem 403…» de scripts/nps-tests/parte3-configuracoes.mjs
2. Chamar, com cada um dos quatro usuários, as rotas de ler e de salvar as configurações do NPS da clínica A; ler o código de cada resposta
3. Conferir a configuração da clínica A depois; chamar as duas rotas com o usuário gestao da clínica A

**Evidência (texto):** Comando e linha \[OK\] do teste CA61 · [textos/CT61.txt](textos/CT61.txt)

```
CT61 · CA61 · 2026-12-17T13:36:17Z
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit testado: 9761d5e2a3ca774b9ce18424867704484ce5d775
Teste de scripts/nps-tests/parte3-configuracoes.mjs, trecho literal de saidas/pulso-express-1.txt (linha 393):
  [OK] CA61: gestão da clínica B e recepção, enfermagem e profissional da A recebem 403 e a configuração da A não muda; a gestão da A lê e salva (2280ms)

Resumo da suíte: 201 [OK] e 8 [FAIL] (as 8 [FAIL] são de DATASUS/SUS da linha de base)
```

### CT62 · CA62 · Aprovado

**Requisito:** Cada botão insere a sua variável no texto e a prévia em balão de WhatsApp e o contador acompanham; o texto sem {link} é recusado com mensagem e o de 601 não é salvo, ficando o texto anterior; o de 600 com {link} é salvo e aparece após recarregar.

- **Resultado:** Aprovado
- **História:** H48 · Como gestão, quero editar o texto da mensagem com as variáveis {paciente}, {profissional}, {clinica} e {link}, um botão para cada, contador e prévia em balão de WhatsApp, com {link} obrigatório e até 600 caracteres.
- **Resultado esperado:** Cada botão insere a sua variável no texto e a prévia em balão de WhatsApp e o contador acompanham; o texto sem {link} é recusado com mensagem e o de 601 não é salvo, ficando o texto anterior; o de 600 com {link} é salvo e aparece após recarregar.
- **Observado:** Suíte: teste CA62 de parte3-tela.mjs em \[OK\]. Na tela: os botões {paciente}, {profissional}, {clinica} e {link} inseriram as quatro variáveis no fim do texto, com contador e prévia acompanhando. Texto sem {link}: mensagem '{link} é obrigatório.' e, ao recarregar, ficou o texto anterior (150 caracteres). Texto de 601 caracteres: contador '601 de 600 caracteres' e 'O texto passa de 600 cara...'; ao recarregar, ficou o anterior. Texto de 600 com {link}: 'Configuração salva.'; o GET seguinte devolve o texto de 600 caracteres com {link} (o recarregar da tela não foi capturado por tempo).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA62: os botões {paciente}, {profissional}, {clinica} e {link} inserem a variável…» de scripts/nps-tests/parte3-tela.mjs
2. Usar os botões {paciente}, {profissional}, {clinica} e {link}; tirar print da prévia em balão de WhatsApp e do contador
3. Tentar salvar um texto sem {link}; ler a mensagem; recarregar
4. Tentar salvar um texto com {link} e 601 caracteres; recarregar
5. Salvar um texto com {link} e 600 caracteres; recarregar; tirar print

**Evidência (print):** Editor depois dos quatro botões, com prévia e contador · [prints/CT62-botoes.png](prints/CT62-botoes.png)

![Editor depois dos quatro botões, com prévia e contador](prints/CT62-botoes.png)

**Evidência (print):** Mensagem de {link} obrigatório · [prints/CT62-sem-link.png](prints/CT62-sem-link.png)

![Mensagem de {link} obrigatório](prints/CT62-sem-link.png)

**Evidência (texto):** Linha da suíte e leituras da tela · [textos/CT62.txt](textos/CT62.txt)

```
CT62 · CA62 · 2026-12-17T13:41:09Z
Suíte da Fase 4 (saidas/pulso-express-1.txt; comando npm run build && npm test; commit 9761d5e2a3ca774b9ce18424867704484ce5d775):
402:  [OK] CA62: os botões {paciente}, {profissional}, {clinica} e {link} inserem a variável, a prévia e o contador acompanham; sem {link} é recusado; 601 caracteres não salva; 600 com {link} salva e volta ao recarregar (7290ms)

CT62 texto antes: "Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}"
CT62 depois dos 4 botões: {"texto":"Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}{paciente}{profissional}{clinica}{link}","contador":"188 de 600 caracteres"}
CT62 sem {link}: {"salvar_desabilitado":false,"valor_na_tela":37,"mensagens":"Link expira em | Link da página da clínica no Google | {link} | {link} é obrigatório. | 37 de 600 caracteres | Olá Mariana! Sem o link desta v
CT62 sem {link} depois de recarregar: 150 caracteres, igual ao anterior=true, igual ao tentado=false
CT62 601 caracteres: {"salvar_desabilitado":false,"valor_na_tela":601,"mensagens":"Link expira em | Link da página da clínica no Google | {link} | {link} é obrigatório. | 601 de 600 caracteres | O texto passa de 600 cara
CT62 601 caracteres depois de recarregar: 150 caracteres, igual ao anterior=true, igual ao tentado=false
CT62 600 caracteres: {"salvar_desabilitado":false,"valor_na_tela":600,"mensagens":"Link expira em | Link da página da clínica no Google | {link} | {link} é obrigatório. | 600 de 600 caracteres | Configuração salva. | Sal
GET /api/admin/nps/configuracoes depois: texto salvo com 600 caracteres e {link}
```

### CT63 · CA63 · Bloqueado

**Requisito:** O aparelho de teste recebe, pelo WhatsApp da clínica, a mensagem com o texto configurado; nenhum paciente recebe mensagem.

- **Resultado:** Bloqueado
- **História:** H49 · Como gestão, quero o botão Enviar teste para meu WhatsApp, para ver a mensagem como o paciente a recebe.
- **Resultado esperado:** O aparelho de teste recebe, pelo WhatsApp da clínica, a mensagem com o texto configurado; nenhum paciente recebe mensagem.
- **Observado:** Sem WhatsApp da clínica conectado de verdade (instância Evolution real) e sem aparelho de teste observável; o \[OK\] do CA63 é da simulação com gateway falso e não comprova o recebimento. Decisão do PM (17/12/2026, resposta à pergunta do lote V1-L1): o CT63 fica bloqueado nesta rodada; o comportamento fica coberto pelo teste automatizado com gateway simulado e a prova do recebimento real fica para a homologação da clínica.
- **Motivo do bloqueio:** Entrega real de WhatsApp indisponível: não há instância Evolution real conectada ao WhatsApp da clínica nem aparelho de teste com o número de users.phone observável pelo QA (falta registrada no Ambiente f592b807).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA63: Enviar teste para meu WhatsApp manda o texto configurado…» de scripts/nps-tests/parte3-configuracoes.mjs
2. Como gestão, acionar Enviar teste para meu WhatsApp (rota de teste das configurações do NPS)
3. Conferir a mensagem recebida no aparelho de teste e as mensagens gravadas para pacientes

**Evidência (texto):** Saída do CA63 (simulação) e a precondição ausente · [textos/CT63-2.txt](textos/CT63-2.txt)

```
# CT63 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
## Saída da Fase 4 (simulação: gateway falso)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
399:   [OK] CA63: Enviar teste para meu WhatsApp manda o texto configurado ao telefone da gestão pelo WhatsApp da clínica; nenhum paciente recebe (718ms)

## Precondição de entrega real
Ambiente de verificação f592b807, faltas: 'entrega real de WhatsApp (instância Evolution real e aparelho de teste observável) não existe no ambiente'.
Variáveis de ambiente com EVOLUTION no sandbox: 0. Nenhum aparelho de teste com WhatsApp observável pelo QA.
O [OK] acima prova a chamada ao gateway falso com o texto e o número da gestão, não o recebimento no aparelho; o caso não é aprovado pela simulação.
```

### CT64 · CA64 · Aprovado

**Requisito:** Nas duas versões os quatro blocos abrem pela âncora, mostram os mesmos campos e salvam o valor mudado; a única diferença é o bloco novo Pesquisa de satisfação (NPS).

- **Resultado:** Aprovado
- **História:** H50 · Como gestão, quero que os blocos acessos, whatsapp, equipe e ia de Configurações continuem funcionando como hoje (preservar).
- **Resultado esperado:** Nas duas versões os quatro blocos abrem pela âncora, mostram os mesmos campos e salvam o valor mudado; a única diferença é o bloco novo Pesquisa de satisfação (NPS).
- **Observado:** Suíte: teste CA64 de parte3-tela.mjs em \[OK\] (abre pela âncora, mesmos campos de 54512f2, salva). Na tela, referência (4330) e entrega (4340): os blocos acessos, whatsapp, equipe e ia abrem pela âncora e pelo clique no título; campos de acessos, whatsapp e equipe iguais pela leitura; ia igual pelos prints (Provedor, Chave de API, Modelo, Responder automaticamente, Esperar, Pausa, Limite). A entrega tem um bloco a mais, nps (Pesquisa de satisfação). O salvar de cada bloco foi conferido pela suíte, não repetido na tela.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA64: os blocos acessos, whatsapp, equipe e ia abrem pela âncora…» de scripts/nps-tests/parte3-tela.mjs
2. Em cada versão, abrir os blocos acessos, whatsapp, equipe e ia pela âncora de cada um; tirar print de cada
3. Mudar um valor em cada bloco e salvar; recarregar e ler o valor
4. Comparar os campos de cada bloco entre as duas versões

**Evidência (print):** Referência: bloco acessos pela âncora · [prints/CT64-ref-acessos.png](prints/CT64-ref-acessos.png)

![Referência: bloco acessos pela âncora](prints/CT64-ref-acessos.png)

**Evidência (print):** Referência: bloco whatsapp · [prints/CT64-ref-whatsapp.png](prints/CT64-ref-whatsapp.png)

![Referência: bloco whatsapp](prints/CT64-ref-whatsapp.png)

**Evidência (print):** Referência: bloco equipe · [prints/CT64-ref-equipe.png](prints/CT64-ref-equipe.png)

![Referência: bloco equipe](prints/CT64-ref-equipe.png)

**Evidência (print):** Referência: bloco ia · [prints/CT64-ref-ia.png](prints/CT64-ref-ia.png)

![Referência: bloco ia](prints/CT64-ref-ia.png)

**Evidência (print):** Entrega: bloco acessos pela âncora · [prints/CT64-acessos.png](prints/CT64-acessos.png)

![Entrega: bloco acessos pela âncora](prints/CT64-acessos.png)

**Evidência (print):** Entrega: bloco whatsapp · [prints/CT64-whatsapp.png](prints/CT64-whatsapp.png)

![Entrega: bloco whatsapp](prints/CT64-whatsapp.png)

**Evidência (print):** Entrega: bloco equipe · [prints/CT64-equipe.png](prints/CT64-equipe.png)

![Entrega: bloco equipe](prints/CT64-equipe.png)

**Evidência (print):** Entrega: bloco ia · [prints/CT64-ia.png](prints/CT64-ia.png)

![Entrega: bloco ia](prints/CT64-ia.png)

**Evidência (texto):** Linha da suíte e leituras dos blocos nas duas versões · [textos/CT64.txt](textos/CT64.txt)

```
CT64 · CA64 · 2026-12-17T13:34:40Z
Suíte da Fase 4 (saidas/pulso-express-1.txt, linha 403; comando npm run build && npm test):
  [OK] CA64: os blocos acessos, whatsapp, equipe e ia abrem pela âncora, mostram os mesmos campos de 54512f2 e salvam; a única diferença é o bloco Pesquisa de satisfação (NPS) (11608ms)

Tela Configurações nas duas versões, Chromium 1280x720, sessão demo (cookie em arquivo):
===== referência 54512f2 (4330)
[acessos] pela âncora #acessos: {"aberto":true,"titulo":"Funcionários","campos":["select-one:Cadastro na agenda de Dra. Helena Vilar ","select-one:Timeout de inatividade clínica","checkbox:Exigir 2FA para equipe clínica","select-one:Consultório de qual profissional"],"botoes":["Cadastrar funcionário","Recepção","Enfermagem","Consultório","Gestão","Dados","Toda a clínica","Somente própria carteira (com ","Abrir trilha de auditoria","Recepção","Enfermagem","Consultório"]}
[acessos] fechado e aberto pelo clique no título: aberto=true
[whatsapp] pela âncora #whatsapp: {"aberto":true,"titulo":"WhatsApp da clínica","campos":[],"botoes":["QR Code (WhatsApp Web)\nLê o QR","API oficial da Meta\nNúmero ver","Evolution API\nServidor Evoluti","Z-API\nInstância contratada na ","UAZAPI\nInstância contratada na","WAHA\nServidor WAHA (WhatsApp H","Conectar com QR"]}
[whatsapp] fechado e aberto pelo clique no título: aberto=true
[equipe] pela âncora #equipe: {"aberto":true,"titulo":"Atendimento no WhatsApp","campos":["text:Nome","email:E-mail de login","password:Senha inicial (10+ caracteres)","select-one:Papel","checkbox:Distribuir conversas novas automaticamen","checkbox:Assinar mensagens com o nome de quem res","checkbox:Paciente voltou a escrever: a conversa v","tm-closing:Mensagem de despedida (opcional)"],"botoes":["Adicionar","Criar Recepção, Agendamento, F","Novo setor","Novo agente","Salvar regras"]}
[equipe] fechado e aberto pelo clique no título: aberto=true
[ia] pela âncora #ia: {"aberto":true,"titulo":"Assistente de IA","campos":[],"botoes":[]}
[ia] fechado e aberto pelo clique no título: aberto=true
blocos (details com id) da tela: ["acessos","whatsapp","equipe","ia"]
===== entrega 9761d5e2 (4340)
[acessos] pela âncora #acessos: {"aberto":true,"titulo":"Funcionários","campos":["select-one:Cadastro na agenda de Dra. Helena Vilar ","select-one:Timeout de inatividade clínica","checkbox:Exigir 2FA para equipe clínica","select-one:Consultório de qual profissional"],"botoes":["Cadastrar funcionário","Recepção","Enfermagem","Consultório","Gestão","Dados","Toda a clínica","Somente própria carteira (com ","Abrir trilha de auditoria","Recepção","Enfermagem","Consultório"]}
[acessos] fechado e aberto pelo clique no título: aberto=true
[whatsapp] pela âncora #whatsapp: {"aberto":true,"titulo":"WhatsApp da clínica","campos":[],"botoes":["QR Code (WhatsApp Web)\nLê o QR","API oficial da Meta\nNúmero ver","Evolution API\nServidor Evoluti","Z-API\nInstância contratada na ","UAZAPI\nInstância contratada na","WAHA\nServidor WAHA (WhatsApp H","Conectar com QR"]}
[whatsapp] fechado e aberto pelo clique no título: aberto=true
[equipe] pela âncora #equipe: {"aberto":true,"titulo":"Atendimento no WhatsApp","campos":["text:Nome","email:E-mail de login","password:Senha inicial (10+ caracteres)","select-one:Papel","checkbox:Distribuir conversas novas automaticamen","checkbox:Assinar mensagens com o nome de quem res","checkbox:Paciente voltou a escrever: a conversa v","tm-closing:Mensagem de despedida (opcional)"],"botoes":["Adicionar","Criar Recepção, Agendamento, F","Novo setor","Novo agente","Salvar regras"]}
[equipe] fechado e aberto pelo clique no título: aberto=true
[ia] pela âncora #ia: {"aberto":true,"titulo":"Assistente de IA","campos":["ai-provider:Provedor","ai-key:Chave de API","ai-model:Modelo","checkbox:Responder automaticamente","ai-wait:Esperar o paciente terminar (seg)","ai-pause:Pausa quando a equipe responde (h)","ai-cap:Limite de respostas por dia","ai-instr:Instruções da clínica para a IA","checkbox:Boas-vind
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT65 · CA65 · Aprovado

**Requisito:** As rotas da clínica A devolvem 403; o painel e a fila do usuário mostram só dados da clínica B; o item e a configuração da clínica A não mudam.

- **Resultado:** Aprovado
- **História:** H51 · Como gestão de uma clínica, quero que pesquisas, respostas, fila de detratores e configuração do NPS fiquem isolados das outras clínicas.
- **Resultado esperado:** As rotas da clínica A devolvem 403; o painel e a fila do usuário mostram só dados da clínica B; o item e a configuração da clínica A não mudam.
- **Observado:** Teste CA65 de scripts/nps-tests/integracao.mjs em \[OK\] na suíte da Fase 4 (commit 9761d5e2).

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA65 (NPS): gestão da clínica B recebe 403…» de scripts/nps-tests/integracao.mjs
2. Chamar, com o usuário da clínica B, as rotas do painel, da fila de detratores, da mudança de status de um item da clínica A e das configurações da clínica A
3. Ler o código de cada resposta, os dados do painel e da fila devolvidos ao usuário e o item e a configuração da clínica A depois

**Evidência (texto):** Comando e linha \[OK\] do teste CA65 · [textos/CT65.txt](textos/CT65.txt)

```
CT65 · CA65 · 2026-12-17T13:36:17Z
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit testado: 9761d5e2a3ca774b9ce18424867704484ce5d775
Teste de scripts/nps-tests/integracao.mjs, trecho literal de saidas/pulso-express-1.txt (linha 272):
  [OK] CA65 (NPS): gestão da clínica B recebe 403 no painel, na fila, na mudança de status e nas configurações da clínica A; painel e fila dela mostram só a B; item e configuração da A não mudam (16ms)

Resumo da suíte: 201 [OK] e 8 [FAIL] (as 8 [FAIL] são de DATASUS/SUS da linha de base)
```

### CT66 · CA66 · Aprovado

**Requisito:** O painel mostra NPS numérico (não —), distribuição, taxa de resposta e o gráfico com valor em pelo menos um dos 6 meses, sem o estado vazio; o card Satisfação do mês do Raio-X mostra NPS e um número de detratores aguardando contato; a aba Detratores lista ao menos um item.

- **Resultado:** Aprovado
- **História:** H52 · Como quem demonstra o Pulso, quero a clínica de demonstração (npm run demo) com dados de exemplo de NPS no painel, no card do Raio-X e na aba Detratores.
- **Resultado esperado:** O painel mostra NPS numérico (não —), distribuição, taxa de resposta e o gráfico com valor em pelo menos um dos 6 meses, sem o estado vazio; o card Satisfação do mês do Raio-X mostra NPS e um número de detratores aguardando contato; a aba Detratores lista ao menos um item.
- **Observado:** Suíte: os dois testes CA66 de parte-6-raiox.mjs em \[OK\]. Demo na 4320: painel Satisfação (NPS) com período e dados, sem estado vazio; card Satisfação do mês do Raio-X com 21 respostas, NPS 48, 62% promotores, 24% neutros, 14% detratores e '2 detratores aguardando contato'; Recuperação mostra a fila 'Detratores sem contato' com 2 de 3 pacientes.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os dois testes «CA66…» de scripts/nps-tests/parte-6-raiox.mjs
2. Rodar npm run demo, entrar como admin@pulso.clinic com a senha impressa no log (sem imprimi-la nas evidências)
3. Abrir o painel NPS; tirar print; abrir o Raio-X do Dia; tirar print do card Satisfação do mês; abrir a aba Detratores; tirar print

**Evidência (print):** Painel NPS da demo · [prints/CT66-painel.png](prints/CT66-painel.png)

![Painel NPS da demo](prints/CT66-painel.png)

**Evidência (print):** Card Satisfação do mês no Raio-X · [prints/CT66-raiox.png](prints/CT66-raiox.png)

![Card Satisfação do mês no Raio-X](prints/CT66-raiox.png)

**Evidência (print):** Recuperação com a fila de detratores · [prints/CT66-detratores.png](prints/CT66-detratores.png)

![Recuperação com a fila de detratores](prints/CT66-detratores.png)

**Evidência (texto):** Linha da suíte e leituras da tela · [textos/CT66.txt](textos/CT66.txt)

```
CT66 · CA66 · 2026-12-17T13:41:09Z
Suíte da Fase 4 (saidas/pulso-express-1.txt; comando npm run build && npm test; commit 9761d5e2a3ca774b9ce18424867704484ce5d775):
343:  [OK] CA66 (NPS, R35; ADR18): na demo com banco em arquivo, o login grava os dados de exemplo e o Raio-X mostra NPS e detratores aguardando contato (952ms)
344:  [OK] CA66 (NPS, ADR18): no banco em memória dos testes, o login demo não grava dados de exemplo do NPS (5ms)

CT66 painel: Satisfação (NPS) |  | Pesquisa enviada pelo WhatsApp depois de cada consulta realizada. |  | Período | Últimos 7 dias | Últimos 30 dias | Últimos 90 dias | Dezembro de 2026 | Novembro de 2026 | Outubro de 2026 | Setembro de 2026 | Agosto de 2026 | Julho de 2026 | Profissional | Todos (3) | Dra. Helena Vilar | Dr. Rafael Nogueira | Dra. Camila Duarte | Serviço | Todos | Consulta Clínica Completa | Check-up Executivo + ECG | Protocolo Metabólico & Nutrologia | Consulta Cardiológica Preventiva | Bioimpedância + Plano Alimentar | Retorno de Exames & Ajustes | NPS do período | 50 | Zona de aperfeiçoamento · −13 vs. período anterior | Distribuição das 24 respostas | 63% Promotores (9–10) | 25% Neutros (7–8) | 13% Detratores (0–6) | Taxa de resposta | 86% | 24 de 28 pe
CT66 raio-x card: Satisfação do mês | 21 respostas | 48 | −23 vs. mês anterior | NPS · zona de aperfeiçoamento | 62% promotores | 24% neutros | 14% detratores | 2 | 2 detratores aguardando contato | Nota 0–6 aguardando contato | Abrir painel NPS | Ver na Recuperação | Blindagem Pix | Dra. Helena
CT66 recuperação, aba Detratores: Radar de recuperação |  | Quatro filas ordenadas pelo maior retorno imediato: sinal pendente antes da falta, orçamentos parados, retornos vencidos e pacientes insatisfeitos na pesquisa NPS. |  | Recalcular filas | O WhatsApp da clínica não está conectado: a mensagem fica na conversa como não enviada até você conectar. | Conectar | DINHEIRO EM RISCO AGORA | R$ 7.430,00 | Faltas a evitar | R$ 3.430,00 | 46% | Orçamentos parados | R$ 4.000,00 | 54% | Retornos atrasados | R$ 0,00 | 0% | Detratores sem contato | 2 de 3 pacientes | RECUPERADO PELO RADAR (30D) | R$ 3.080,00 | 2 pacientes salvos de volta para a agenda · Total acumulado: | R$ 3.08
```

### CT67 · CA67 · Reprovado

**Requisito:** O nome de cada teste novo cita a regra do PRD₀ que cobre (R1 a R19); para cada uma das 19 regras há ao menos uma linha \[OK\] com o código dela; nenhum teste novo aparece em \[FAIL\].

- **Resultado:** Reprovado
- **História:** H53 · Como equipe de construção, quero testes novos em scripts/run-tests.mjs que cubram as regras R1 a R19 do PRD₀, identificando qual teste cobre cada regra.
- **Resultado esperado:** O nome de cada teste novo cita a regra do PRD₀ que cobre (R1 a R19); para cada uma das 19 regras há ao menos uma linha \[OK\] com o código dela; nenhum teste novo aparece em \[FAIL\].
- **Observado:** Na saída da entrega há 144 testes novos em \[OK\] e nenhum teste novo em \[FAIL\]. Cada regra R1 a R19 tem ao menos uma linha \[OK\] com a marca \[PRD₀ R\<n\>\]. Mas 92 dos 144 nomes de testes novos não citam regra do PRD₀ com essa marca; entre eles, os de critério da criação e do envio da pesquisa, como «CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status…», «CA8 (NPS): às 12:00 a varredura envia…» e «CA14: com duas pesquisas agendadas para daqui a 2 h…», que não trazem código R\<n\> nenhum.
- **Defeitos:** DF1

**O que foi feito**

1. Rodar \`npm run build &amp;&amp; npm test\` na entrega e guardar a saída inteira; ler o resumo \[OK\]/\[FAIL\], não o código de saída
2. Listar as linhas \[OK\] e \[FAIL\] dos testes novos (os de scripts/nps-tests)
3. Para cada regra de R1 a R19 do PRD inicial, procurar ao menos uma linha \[OK\] cujo nome cita o código dela
4. Procurar teste novo em \[FAIL\]

**Evidência (texto):** Testes novos, as linhas \[OK\] por regra R1 a R19 e os nomes sem citação de regra do PRD₀ · [textos/CT67.txt](textos/CT67.txt)

```
Caso CT67 (CA67) · nomes dos testes novos e as regras R1 a R19 do PRD₀
$ npm run build && npm test no commit 9761d5e2a3ca774b9ce18424867704484ce5d775; saída completa em saidas/pulso-express-1.txt (resumo [OK]/[FAIL], não o código de saída)
Teste novo = linha [OK]/[FAIL] da entrega cujo nome não está na saída do commit 54512f2 (textos/CT69-referencia.txt).

Testes novos em [OK]: 144 · testes novos em [FAIL]: 0
Testes novos cujo nome traz a marca [PRD₀ R<n>]: 52 · sem a marca: 92

== Para cada regra R1 a R19, linhas [OK] com a marca [PRD₀ ...] que a citam ==
R1: 1 linha(s)
    [OK] RN1 (NPS): só consulta realizada (completed) gera pesquisa; cancelada, falta e agendada não [PRD₀ R1]
R2: 2 linha(s)
    [OK] E2 e E3 (RN2, RN11, RN14): uma pesquisa por consulta, uma resposta por pesquisa e faixa coerente com a nota [PRD₀ R2, R8, R9]
    [OK] RN2 (NPS): no máximo uma pesquisa por consulta, mesmo que o status mude de realizada e volte [PRD₀ R2]
R3: 2 linha(s)
    [OK] RN4 (NPS): consentimento é o último evento communication_whatsapp granted; revoked, declined ou sem evento não consentem [PRD₀ R3]
    [OK] RN41: o consentimento continua obrigatório mesmo quando o salvar pede para desligá-lo [PRD₀ R3]
R4: 1 linha(s)
    [OK] RN5 (NPS): pesquisa recebida (enviada) nos últimos N dias barra a nova; só agendada não conta; fora do intervalo envia [PRD₀ R4]
R5: 2 linha(s)
    [OK] RN6 (NPS): telefone válido tem 10 a 15 dígitos e é normalizado com 55; fora disso não há telefone válido [PRD₀ R5]
    [OK] RN6 (NPS): sem telefone válido ou com WhatsApp desconectado, a pesquisa fica não enviada com o motivo e não é tentada de novo [PRD₀ R5]
R6: 2 linha(s)
    [OK] RN7 e D2 (módulo comum): cancelarAgendadas cancela só as agendadas da clínica, com motivo e data [PRD₀ R6]
    [OK] RN7: desligar o NPS cancela as pesquisas agendadas na mesma transação do salvar [PRD₀ R6]
R7: 3 linha(s)
    [OK] CA17 (RN10, API9): dois links diferentes, sem ids internos; um caractere trocado dá link inválido sem dados [PRD₀ R7]
    [OK] RN10 (unidade): só o token gerado abre a pesquisa; não enviada e token fora do formato dão link inválido [PRD₀ R7]
    [OK] CA26 (R8, RN10): token que o sistema nunca gerou mostra link inválido, diferente de encerrada e de já respondida, sem nome de clínica, paciente ou serviço [PRD₀ R7]
R8: 5 linha(s)
    [OK] E2 e E3 (RN2, RN11, RN14): uma pesquisa por consulta, uma resposta por pesquisa e faixa coerente com a nota [PRD₀ R2, R8, R9]
    [OK] CA25 (RN12): validade de 7 dias, consulta há 10 e envio há 9: pesquisa encerrada, API recusa a nota 8 e a pesquisa continua sem nota [PRD₀ R8]
    [OK] RN12 (unidade): a validade conta do envio; aberta até expira_em, encerrada a partir dele [PRD₀ R8]
R9: 11 linha(s)
    [OK] E2 e E3 (RN2, RN11, RN14): uma pesquisa por consulta, uma resposta por pesquisa e faixa coerente com a nota [PRD₀ R2, R8, R9]
    [OK] RN14 (módulo comum): faixa da nota de 0 a 10 [PRD₀ R9]
    [OK] CA20 (RN13): sem nota, nota 11, nota −1 e nota 7.5 são recusadas com erro de validação e a pesquisa continua não respondida [PRD₀ R9]
R10: 1 linha(s)
    [OK] CA23 (RN16, RNF2): sem PULSO_PUBLIC_RATE_MAX, 21 respostas do mesmo IP em 15 min: 20 gravadas e a 21ª recusada pelo limitador [PRD₀ R10]
R11: 5 linha(s)
    [OK] RN22 (NPS): (promotores − detratores) ÷ respondidas × 100, inteiro; sem respostas null (—), nunca 0 [PRD₀ R11]
    [OK] CA43 (NPS, R20; RN27, RN22): o card Satisfação do mês mostra NPS 60, +30, barra 70/20/10, 3 detratores com o subtítulo Nota 0–6 aguardando contato e os dois atalhos [PRD₀ R11]
    [OK] CA30 (R12; RN22, RN23, RN25): painel de 30 dias com 16 enviadas e 10 respondidas mostra NPS 60, 70/20/10% e taxa de 63% (10 de 16) [PRD₀ R11, R13]
R12: 1 linha(s)
    [OK] RN24 (NPS): cada resposta conta só para o profissional e o serviço da consulta [PRD₀ R12]
R13: 2 linha(s)
    [OK] RN25 (NPS): taxa = respondidas ÷ enviadas pela data de envio; não enviadas fora do numerador e do denominador [PRD₀ R13]
    [OK] CA30 
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT68 · CA68 · Aprovado

**Requisito:** As três páginas abrem e gravam como no commit 54512f2; dos 21 POST somados, só o 21º é recusado pelo limitador.

- **Resultado:** Aprovado
- **História:** H54 · Como paciente, quero que as rotas públicas existentes de agendamento, confirmação, triagem e proposta, com seus links por token e o limite por IP, continuem como hoje (preservar).
- **Resultado esperado:** As três páginas abrem e gravam como no commit 54512f2; dos 21 POST somados, só o 21º é recusado pelo limitador.
- **Observado:** O teste CA68 está em \[OK\] na saída da Fase 4: /confirmar, /triagem e /p abrem e gravam como no commit 54512f2 e, dos 21 POST públicos somados (book, confirm, triage, proposal) do mesmo IP com PULSO\_PUBLIC\_RATE\_MAX não definido, só o 21º é recusado.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA68: /confirmar, /triagem e /p abrem e gravam como no commit 54512f2…» de scripts/nps-tests/integracao.mjs
2. Abrir /confirmar/:token, /triagem/:token e /p/:token e confirmar, enviar a triagem e responder a proposta, nas duas versões; comparar o que foi gravado
3. Do mesmo IP e em menos de 15 min, completar 21 POST somados entre book, confirm, triage e proposal e ler o resultado de cada um

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT68.txt](textos/CT68.txt)

```
# CT68 (CA68) · páginas públicas e limitador
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/integracao.mjs
Trecho literal da saída:
  273:   [OK] CA68: /confirmar, /triagem e /p abrem e gravam como no commit 54512f2; dos 21 POST públicos somados (book, confirm, triage, proposal) só o 21º é recusado, com PULSO_PUBLIC_RATE_MAX não definido (1743ms)
```

### CT69 · CA69 · Aprovado

**Requisito:** Os 57 testes da lista aparecem em \[OK\]; os únicos \[FAIL\] são os 8 de DATASUS/SUS da linha de base.

- **Resultado:** Aprovado
- **História:** H55 · Como equipe de construção, quero que os 57 testes que passam hoje em npm test continuem em \[OK\], lidos no resumo \[OK\]/\[FAIL\] (preservar).
- **Resultado esperado:** Os 57 testes da lista aparecem em \[OK\]; os únicos \[FAIL\] são os 8 de DATASUS/SUS da linha de base.
- **Observado:** npm test no commit 54512f2 (git archive) deu 57 \[OK\] e 8 \[FAIL\]; npm run build &amp;&amp; npm test na entrega 9761d5e2 deu 201 \[OK\] e 8 \[FAIL\]. As 57 linhas \[OK\] da referência aparecem, nome a nome, em \[OK\] na entrega (0 ausentes). Os 8 \[FAIL\] da entrega são os mesmos 8 da referência: 4 DATASUS, Radar SUS, Fase 3 (SUS), Bloco 6 (APS/SUS) e «Demo por função…», este também \[FAIL\] no commit 54512f2 sem sus.sqlite.

**O que foi feito**

1. Rodar \`npm test\` no commit 54512f2 e guardar os nomes das linhas \[OK\] (57 esperadas) e \[FAIL\] (8 esperadas)
2. Rodar \`npm run build &amp;&amp; npm test\` na entrega 9761d5e2 e guardar a saída inteira, sem usar o código de saída do comando
3. Comparar, nome a nome, as 57 linhas \[OK\] da referência com as da entrega e listar as linhas \[FAIL\] da entrega

**Evidência (texto):** Comparação nome a nome das 57 linhas \[OK\] da referência com a entrega e os \[FAIL\] da entrega · [textos/CT69.txt](textos/CT69.txt)

```
Caso CT69 (CA69) · comparação nome a nome das linhas [OK] da referência com a entrega
Referência: $ npm test no commit 54512f25599871764be62deff2956544be70455b (git archive em /tmp/ref, sem sus.sqlite); saída completa em textos/CT69-referencia.txt
Entrega: $ npm run build && npm test no commit 9761d5e2a3ca774b9ce18424867704484ce5d775; saída completa em saidas/pulso-express-1.txt
Código de saída não usado (as duas terminam com exit=1); lido o resumo [OK]/[FAIL].

Referência: [OK] 57 · [FAIL] 8
Entrega:    [OK] 201 · [FAIL] 8

== As 57 linhas [OK] da referência, uma a uma, na entrega ==
[presente] NEWS2: limites da tabela, Escala 2, oxigênio suplementar e dados incompletos
[presente] Pix EMVCo: gera payload valido, CRC16 confere e QR Code PNG DataURL e gerado
[presente] ICS RFC 5545: gera evento VCALENDAR valido com resumo e horarios
[presente] Parser DBF nativo: valida leitura de arquivo DBF dBase III sintetico
[presente] Auth: bloqueia /api/admin sem sessao (401) e autentica via demo-login com HttpOnly
[presente] Recepção recebe: gera Pix da consulta (QR + copia e cola), confirma, recebe em dinheiro e fecha o caixa do dia
[presente] Fluxo E2E completo: Agendamento Publico -> Double-Booking 409 -> Confirmacao -> Triagem -> ICS -> Proposta -> Pix -> Metricas do Raio-X
[presente] Isolamento Multi-Clinica: clonar clinica B nao vaza pacientes da clinica A
[presente] API v1: cria chave pls_live_, autentica via Bearer e executa endpoints v1
[presente] Seguranca: usuario de outra clinica NAO acessa, lista, clona nem apaga a clinica A
[presente] Seguranca: CSRF de outro site e bloqueado, mesma origem passa
[presente] Seguranca: forca bruta trava a conta e X-Forwarded-For forjado nao burla o limite
[presente] Seguranca: senha antiga e re-hasheada (scrypt2 N=2^17) e cookie e HttpOnly+SameSite=Strict
[presente] Seguranca: headers (CSP, nosniff, frame) e trocar senha derruba as outras sessoes
[presente] Seguranca: em producao o login demo some e a conta de senha publica e desativada
[presente] WhatsApp: credenciais criptografadas no banco e segredo nunca volta para a tela
[presente] WhatsApp: webhook exige token/assinatura, aceita Meta e gateways, ignora grupo e repeticao
[presente] WhatsApp: outra clinica nao le conversas nem injeta mensagem com o proprio token
[presente] WhatsApp: envio via gateway (WAHA), falha fica registrada e Pix sai com copia e cola valido
[presente] IA: responde sozinha com dados da clinica, respeita regras de saude, passa para a equipe e pausa quando humano assume
[presente] IA: intruso nao le nem troca a configuracao de IA de outra clinica
[presente] IA (Claude 5.x): boas-vindas antes da IA nao vira prefill, max_tokens com folga, data no prompt, falha vai para a equipe
[presente] Multiatendimento: equipe, setores, distribuicao, assumir, transferir, nota interna, finalizar e reabrir
[presente] Fase 3 ICP-Brasil/Selo: gera selo SHA-256 de documento A4 e verifica publicamente sem vazar PII
[presente] Fase 2 Einstein: exame crítico com read-back (oculto à recepção) e trilha de override CDS na prescrição
[presente] Fase 1 P0: imutabilidade + adendo CFM, consentimento triagem backend, sexo/CNS e auditoria /fila
[presente] Especialidades: guarda Odontologia, Cardiologia e Fisioterapia no prontuário
[presente] Prontuario: evolucao guarda o mapa do corpo e a receita (campo drug do painel)
[presente] Equipes (PEC): recepcao -> escuta -> medico -> desfecho -> recepcao, exames com recado, cada um no seu quadrado
[presente] Configurações: dono cadastra, troca senha e apaga funcionário; recepção não mexe no WhatsApp; modo visitante
[presente] Anexos do atendimento: médico anexa foto/PDF, arquivo falso é barrado, recepção não vê, servido em caixa de areia
[presente] Serviços: código SUS (SIGTAP), apagar com histórico só desativa, médico novo ganha cadastro na agenda
[presente] Agentes de IA: triagem manda para o setor, agente do setor responde, passa para a equipe, pessoa assume
[presente] Recuperação: manda pelo WhatsApp do Pu
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Saída literal de npm test no commit de referência 54512f2 · [textos/CT69-referencia.txt](textos/CT69-referencia.txt)

```
$ npm test
commit: 54512f25599871764be62deff2956544be70455b (git archive em /tmp/ref)
executado_em: 2026-12-17T09:02:06Z
----

> pulso@1.0.0 test
> node scripts/run-tests.mjs


=== PULSO â€” SUITE DE TESTES AUTOMATIZADOS ===

  [OK] NEWS2: limites da tabela, Escala 2, oxigênio suplementar e dados incompletos (1ms)
(node:4159) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
  [OK] Pix EMVCo: gera payload valido, CRC16 confere e QR Code PNG DataURL e gerado (33ms)
  [OK] ICS RFC 5545: gera evento VCALENDAR valido com resumo e horarios (1ms)
  [FAIL] DATASUS: base sus.sqlite indexada com SIGTAP, CID-10, CBOs e 5.722 municipios IBGE: Base sus.sqlite precisa estar indexada

false !== true

  [FAIL] DATASUS Diff: compara 202610 -> 202611 retornando novos, revogados, reajustes e regras: Expected values to be strictly equal:
+ actual - expected

+ null
- undefined

  [FAIL] DATASUS: serviço/classificação (S_PASRV) exigido pelo procedimento segura a glosa: Cannot read properties of undefined (reading 'competencia')
  [FAIL] DATASUS Validador Anti-Glosa & Simulador de Edital de Prefeitura: Busca SIGTAP deveria retornar consultas
  [OK] Parser DBF nativo: valida leitura de arquivo DBF dBase III sintetico (1ms)
  [OK] Auth: bloqueia /api/admin sem sessao (401) e autentica via demo-login com HttpOnly (50ms)
  [FAIL] Demo por função: recepção, enfermagem e médico entram com o acesso certo; dia demo, problemas e perfil: Expected values to be strictly equal:

404 !== 200

  [OK] Recepção recebe: gera Pix da consulta (QR + copia e cola), confirma, recebe em dinheiro e fecha o caixa do dia (83ms)
  [OK] Fluxo E2E completo: Agendamento Publico -> Double-Booking 409 -> Confirmacao -> Triagem -> ICS -> Proposta -> Pix -> Metricas do Raio-X (91ms)
  [OK] Isolamento Multi-Clinica: clonar clinica B nao vaza pacientes da clinica A (9ms)
  [OK] API v1: cria chave pls_live_, autentica via Bearer e executa endpoints v1 (24ms)
  [OK] Seguranca: usuario de outra clinica NAO acessa, lista, clona nem apaga a clinica A (610ms)
  [OK] Seguranca: CSRF de outro site e bloqueado, mesma origem passa (4ms)
  [OK] Seguranca: forca bruta trava a conta e X-Forwarded-For forjado nao burla o limite (3326ms)
  [OK] Seguranca: senha antiga e re-hasheada (scrypt2 N=2^17) e cookie e HttpOnly+SameSite=Strict (675ms)
  [OK] Seguranca: headers (CSP, nosniff, frame) e trocar senha derruba as outras sessoes (1227ms)
  [OK] Seguranca: em producao o login demo some e a conta de senha publica e desativada (624ms)
  [OK] WhatsApp: credenciais criptografadas no banco e segredo nunca volta para a tela (602ms)
  [OK] WhatsApp: webhook exige token/assinatura, aceita Meta e gateways, ignora grupo e repeticao (22ms)
  [OK] WhatsApp: outra clinica nao le conversas nem injeta mensagem com o proprio token (319ms)
  [OK] WhatsApp: envio via gateway (WAHA), falha fica registrada e Pix sai com copia e cola valido (25ms)
  [OK] IA: responde sozinha com dados da clinica, respeita regras de saude, passa para a equipe e pausa quando humano assume (311ms)
  [OK] IA: intruso nao le nem troca a configuracao de IA de outra clinica (304ms)
  [OK] IA (Claude 5.x): boas-vindas antes da IA nao vira prefill, max_tokens com folga, data no prompt, falha vai para a equipe (49ms)
  [OK] Multiatendimento: equipe, setores, distribuicao, assumir, transferir, nota interna, finalizar e reabrir (2064ms)
  [OK] Fase 3 ICP-Brasil/Selo: gera selo SHA-256 de documento A4 e verifica publicamente sem vazar PII (6ms)
  [OK] Fase 2 Einstein: exame crítico com read-back (oculto à recepção) e trilha de override CDS na prescrição (10ms)
  [OK] Fase 1 P0: imutabilidade + adendo CFM, consentimento triagem backend, sexo/CNS e auditoria /fila (29ms)
  [OK] Especialidades: guarda Odontologia, Cardiologia e Fisioterapia no prontuário (7ms)
  [OK] Prontuario: evolucao guarda o mapa do corpo e a receita (campo drug do painel) (8m
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

## Jornadas por história

### H21 · Como paciente, quero abrir a pesquisa pelo link no celular, sem login, ver a clínica, o serviço e a data e dar a nota de 0 a 10 com teclado ou leitor de tela.

Casos da jornada: CT15, CT16, CT17, CT73

![Jornada H21](gifs/H21.gif)

### H22 · Como paciente, quero ver depois da nota a pergunta seguinte da minha faixa, com opções rápidas e comentário opcional, para explicar a nota.

Casos da jornada: CT18

![Jornada H22](gifs/H22.gif)

### H23 · Como paciente, quero enviar a resposta (nota, opções e comentário) e tê-la gravada fora do prontuário, com nota válida, comentário limitado e tratado contra injeção e limite de requisições na rota.

Casos da jornada: CT19, CT20, CT21, CT22, CT23

![Jornada H23](gifs/H23.gif)

### H24 · Como paciente, quero ver mensagem clara quando o link expirou (pesquisa encerrada), quando a pesquisa já foi respondida e quando o link é inválido.

Casos da jornada: CT24, CT25, CT26

![Jornada H24](gifs/H24.gif)

### H25 · Como paciente, quero ver depois de enviar o agradecimento da faixa da minha nota (promotor, neutro ou detrator).

Casos da jornada: CT27

![Jornada H25](gifs/H25.gif)

### H26 · Como paciente promotor, quero o botão Avaliar no Google que abre o link da clínica, e como gestão quero o clique registrado por rota do Pulso.

Casos da jornada: CT28, CT29

![Jornada H26](gifs/H26.gif)

### H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.

Casos da jornada: CT30, CT31, CT32, CT33, CT34, CT35, CT72

![Jornada H27](gifs/H27-2.gif)

### H28 · Como gestão, quero ver no card Taxa de resposta a linha das pesquisas não enviadas no período, por motivo, no lugar do texto "aparecem no relatório".

Casos da jornada: CT36

![Jornada H28](gifs/H28-2.gif)

### H29 · Como gestão, quero o gráfico de NPS mês a mês dos últimos 6 meses e a tabela por profissional com respostas, detratores e NPS.

Casos da jornada: CT37, CT38

![Jornada H29](gifs/H29-2.gif)

### H30 · Como gestão, quero ler os comentários recentes com os filtros Todos, Detratores e Com comentário, com nota, texto, nome abreviado, serviço e data.

Casos da jornada: CT39

![Jornada H30](gifs/H30-2.gif)

### H31 · Como gestão de uma clínica sem pesquisas, quero o estado vazio do painel com explicação e atalho para Configurações.

Casos da jornada: CT40

![Jornada H31](gifs/H31-2.gif)

### H32 · Como gestão, quero o item Satisfação (NPS) no grupo Pacientes do menu lateral, que abre o painel.

Casos da jornada: CT41

![Jornada H32](gifs/H32.gif)

### H35 · Como gestão, quero o card Satisfação do mês no Raio-X do Dia, com NPS e variação, distribuição, detratores aguardando contato ("Nota 0–6 aguardando contato") e atalhos para a Recuperação e o painel.

Casos da jornada: CT43, CT82

![Jornada H35](gifs/H35.gif)

### H36 · Como gestão, quero o chip Detratores (n) na Fila de ação imediata do Raio-X, com nota, serviço, trecho do comentário e botão de WhatsApp em cada item.

Casos da jornada: CT44

![Jornada H36](gifs/H36.gif)

### H38 · Como gestão, quero que toda resposta com nota de 0 a 6 crie um item com status Novo na fila de detratores da Recuperação.

Casos da jornada: CT46

![Jornada H38](gifs/H38.gif)

### H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.

Casos da jornada: CT47, CT48, CT84

![Jornada H39](gifs/H39.gif)

### H40 · Como quem contata o detrator, quero a mensagem pronta de modelo fixo, já com o nome do paciente e da clínica, para editar e abrir no WhatsApp, sem IA e sem o Pulso enviar sozinho.

Casos da jornada: CT49

![Jornada H40](gifs/H40.gif)

### H41 · Como quem contata o detrator, quero marcar o item como Contatado e como Resolvido e escrever a anotação do contato, visível só para a equipe.

Casos da jornada: CT50, CT51

![Jornada H41](gifs/H41-2.gif)

### H43 · Como quem vê a aba Detratores, quero que o item Novo há mais de 1 dia útil ganhe o selo âmbar Atrasado e suba para o topo, sem notificação.

Casos da jornada: CT54

![Jornada H43](gifs/H43.gif)

## Requisitos não funcionais

### CT70 · RNF1 · Aprovado

**Requisito:** Até 2 s entre o pedido de navegação e os cards, o gráfico mês a mês, a tabela por profissional e os comentários renderizados, numa clínica com 10.000 respostas, no período padrão do painel.

- **Resultado:** Aprovado
- **Resultado esperado:** Até 2 s entre o pedido de navegação e os cards, o gráfico mês a mês, a tabela por profissional e os comentários renderizados, numa clínica com 10.000 respostas, no período padrão do painel.
- **Observado:** 10.000 respostas na clínica de teste (COUNT lido no banco); três medidas de navigationStart até cards, gráfico mês a mês, tabela por profissional e comentários renderizados: 621/525/539 ms (até 2 s). Terceira medida com print do painel Satisfação (NPS) renderizado (cards, gráfico, tabela, comentários), período padrão 30 dias. Ambiente: Alpine Linux, 96 CPUs, kernel 7.0.0-44-generic x86\_64.

**O que foi feito**

1. Rodar o Chromium por script (Playwright/DevTools) a 1280 px e abrir /admin na seção do painel Satisfação (NPS)
2. Marcar o início no pedido de navegação (navigationStart) e o fim quando os cards, o gráfico mês a mês, a tabela por profissional e os comentários estão renderizados; o tempo da rota da API sozinho não vale
3. Repetir 3 vezes e registrar os três tempos em ms, junto do uname -a e do nproc

**Evidência (print):** Painel na terceira medida, ligado aos três tempos · [prints/CT70-2.png](prints/CT70-2.png)

![Painel na terceira medida, ligado aos três tempos](prints/CT70-2.png)

**Evidência (texto):** Massa de 10.000 respostas e três medidas · [textos/CT70-2.txt](textos/CT70-2.txt)

```
# CT70 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775

## Saída da Fase 4 (lote 1, saidas/pulso-express-1.txt)
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
311:     CA31: massa 1244 ms; API4 14/12/12 ms (mediana 12); API5 página 2 3 ms
312:   [OK] CA31 (NPS, RNF1): com 10.000 respostas, API4 devolve cards, série, tabela por profissional e comentários numa ida, bem abaixo de 2 s (1956ms)

## Execução na tela
Preparo: /tmp/factor/v1/cen.mjs (criarAppNps de scripts/nps-tests/_ajuda.mjs com relógio 2026-12-17T13:00Z = 10:00 SP e criarCenarios/comCa30 de _parte-4-cenarios.mjs), servidor da entrega 9761d5e2 em http://127.0.0.1:44605; assistente de configuração inicial concluído (clinics.onboarding_done_at preenchido) e Novidades de dez/2026 marcadas como vistas (localStorage pulso:novidades-vista:<usuário> = 2026-12, como o botão Pular para o painel grava). Chromium 1280 px, /admin/nps, gestão da clínica do cenário.
Contagem de respostas da clínica (nps_responses, SELECT COUNT): 10000
Tempos do pedido de navegação (performance.timeOrigin) até h1 Satisfação (NPS), 3 cards, NPS mês a mês, linhas da tabela por profissional e comentários renderizados (waitForFunction a cada 10 ms): 621/525/539 ms
Terceira medida: {"titulo": "Satisfação (NPS)", "card": "NPS do período | −46 | Zona crítica · −1 vs. período anterior | Distribuição das 1680 respostas | 18% Promotores (9–10) | 18% Neutros (7–8) | 64% Detratores (0–6) | Taxa de resposta | 100% | 1680 de 1680 pesquisas enviadas | ", "linhasTabela": 8, "comentarios": 20}
Ambiente: Linux 1b5997c9-8fc2-432e-ada3-8f8633ddfade 7.0.0-44-generic #44~24.04.1-Ubuntu SMP PREEMPT_DYNAMIC Tue Nov 10 20:33:11 UTC 2 x86_64 Linux | 96 | NAME="Alpine Linux" | ID=alpine | 
```

### CT71 · RNF2 · Aprovado

**Requisito:** As 20 primeiras requisições do IP na janela de 15 min passam e a 21ª é recusada pelo limitador (20 por IP a cada 15 min é o padrão configurável por PULSO\_PUBLIC\_RATE\_MAX).

- **Resultado:** Aprovado
- **Resultado esperado:** As 20 primeiras requisições do IP na janela de 15 min passam e a 21ª é recusada pelo limitador (20 por IP a cada 15 min é o padrão configurável por PULSO\_PUBLIC\_RATE\_MAX).
- **Observado:** Limite de 20 POST por IP a cada 15 min na rota de resposta: com o valor padrão (sem PULSO\_PUBLIC\_RATE\_MAX), as 20 primeiras chamadas do mesmo IP foram aceitas (201, 20 respostas gravadas) e a 21ª, dentro da mesma janela, foi recusada com 429 RATE\_LIMITED e Retry-After 900 s (15 min), sem gravar resposta.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA23 (RN16, RNF2): sem PULSO\_PUBLIC\_RATE\_MAX, 21 respo…» de scripts/nps-tests/parte-2-publico.mjs
2. Enviar 21 POST de resposta do mesmo IP em menos de 15 min, um por pesquisa
3. Conferir o código e a mensagem do limitador em cada POST, e que a 21ª não gravou resposta

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT71.txt](textos/CT71.txt)

```
Caso CT71 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA23 (RN16, RNF2): sem PULSO_PUBLIC_RATE_MAX, 21 respostas do mesmo IP em 15 min: 20 gravadas e a 21ª recusada pelo limitador [PRD₀ R10] (855ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Observação do preparo: uma primeira tentativa usou o servidor com PULSO_PUBLIC_RATE_MAX=100000, valor que scripts/nps-tests/_ajuda.mjs define para os testes; as 21 passaram por isso. O servidor foi reiniciado sem a variável (valor padrão da entrega, como no teste CA23) e as 21 chamadas abaixo são as que valem.
PULSO_PUBLIC_RATE_MAX no processo do servidor: não definido (removido antes do app subir, como no teste CA23) · servidor novo (nenhum POST público antes)
POST 1/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 2/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 3/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 4/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 5/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 6/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 7/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 8/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 9/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 10/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 11/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 12/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 13/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 14/21 -> 201 {"ok":true,"faixa":"promotor","pacientePrimeiroNome":"Paciente","clinica":"Dra. Helena Vilar · Clínica Médica","googleDisponivel":false} · Retry-After: null · pesquisa: respondida, respostas: 1
POST 15/21 -> 201 {
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT72 · RNF3 · Aprovado

**Requisito:** As 6 telas funcionam no Chromium: painel, Raio-X, Recuperação e Configurações a 1280 px de largura; pesquisa e agradecimento a 390 px, cada uma com os elementos do protótipo correspondente.

- **Resultado:** Aprovado
- **História:** H27 · Como gestão, quero ver no painel o NPS do período com variação, a distribuição e a taxa de resposta, filtrando por período, profissional e serviço, com acesso só da gestão.
- **Resultado esperado:** As 6 telas funcionam no Chromium: painel, Raio-X, Recuperação e Configurações a 1280 px de largura; pesquisa e agradecimento a 390 px, cada uma com os elementos do protótipo correspondente.
- **Observado:** Após o desbloqueio (build novo da 9761d5e2, npm run demo na 4320, token válido com GET /api/public/nps/\<token\> 200): a 1280 px, painel Satisfação (NPS), Raio-X do Dia, Recuperação (aba Detratores (NPS)) e Configurações (seção Pesquisa de satisfação (NPS)) abrem com innerWidth 1280, sem rolagem horizontal e sem selo NOVO. A 390 px, /n/\<token\> responde 200 e mostra os 11 botões de nota em 894 ms, com cabeçalho da clínica, consulta, pergunta, escala 0 · Nada provável / 10 · Com certeza, Enviar avaliação e rodapé; depois da nota 10 e do envio, o agradecimento 'Obrigado, Juliana!' com Avaliar no Google e Agora não; innerWidth 390, sem rolagem horizontal, sem as marcas do protótipo; console sem mensagens.

**O que foi feito**

1. Com janela de 1280 px de largura, abrir painel Satisfação (NPS), Raio-X do Dia, Recuperação (aba Detratores) e Configurações (seção NPS); tirar um print de cada e ler window.innerWidth
2. Com janela de 390 px de largura, abrir a página da pesquisa e a de agradecimento; tirar um print de cada e ler window.innerWidth
3. Em cada tela, conferir que os elementos do protótipo correspondente (01 a 06, sem o selo NOVO, o contorno tracejado e o quadro laranja) estão presentes e que não há rolagem horizontal

**Evidência (texto):** Subida (build novo e npm run demo), chamada à API pública com 200, leituras de innerWidth e rolagem das 6 telas e console · [textos/CT72.txt](textos/CT72.txt)

```
CT72 (RNF3) · execução após o desbloqueio · commit 9761d5e2a3ca774b9ce18424867704484ce5d775 (branch factor/pulso-nps-01-202612170413)
executado_em: 2026-12-17T09:58:05Z

Precondição restabelecida (resposta do PM ao bloqueio):
$ git -C repos/pulso-express rev-parse HEAD
9761d5e2a3ca774b9ce18424867704484ce5d775
$ npm run build   -> ✓ built, build_exit=0 (dist/ novo, desta passada)
$ PULSO_DB_PATH=/tmp/ct72/demo2/pulso.sqlite npm run demo   -> Pulso rodando em http://127.0.0.1:4320 (banco da demo novo, populado por ensureDemoNps)
Token: pesquisa da demo com status enviada e expira_em 2026-12-20T13:58:17.428Z (no futuro); valor do token omitido.

Chamada à API pública antes do navegador:
$ curl -s -i http://127.0.0.1:4320/api/public/nps/<token>
HTTP/1.1 200 OK
Cache-Control: no-store
Content-Type: application/json; charset=utf-8
Content-Length: 929

{"estado":"aberta","pacientePrimeiroNome":"Juliana","clinica":"Dra. Helena Vilar · Clínica Médica","profissional":"Dra. Camila Duarte","servico":"Consulta Clínica Completa","dataConsulta":"2026-12-13","horaConsulta":"07:58","validadeDias":7,"expiraEm":"2026-12-20T13:58:17.428Z","comentarioMax":1000,"opcoes":{"promotor":[{"codigo":"pontualidade","rotulo":"Pontualidade"},{"codigo":"atencao_profissional","rotulo":"Atenção do profissional"},{"codigo":"recepcao","rotulo":"Recepção"},{"codigo":"explicacoes_claras","rotulo":"Explicações claras"},{"codigo":"estrutura","rotulo":"Estrutura da clínica"}],"melhorar":[{"codigo":"tempo_espera","rotulo":"Tempo de espera"},{"codigo":"atencao_profissional","rotulo":"Atenção do profissional"},{"codigo":"recepcao","rotulo":"Recepção"},{"codigo":"explicacoes","rotulo":"Explicações"},{"codigo":"preco","rotulo":"Preço"},{"codigo":"agendamento","rotulo":"Agendamento"}]}}

$ curl -s -o /dev/null -w '%{http_code} %{content_type}' http://127.0.0.1:4320/n/<token>
200 text/html; charset=utf-8

Navegador: Chromium /usr/bin/chromium-browser (--no-sandbox), playwright-core, sem fullPage.

1280 px (sessão demo, POST /api/auth/demo-login -> 200):
- painel: {"url": "/admin/nps", "innerWidth": 1280, "rolagemHorizontal": false, "chave": true, "selo": false}
- raio-x: {"url": "/admin", "innerWidth": 1280, "rolagemHorizontal": false, "chave": true, "selo": false}
- recuperacao-detratores: {"url": "/admin/radar", "innerWidth": 1280, "rolagemHorizontal": false, "chave": true, "selo": false}
- configuracoes-nps: {"url": "/admin/configuracoes#nps", "innerWidth": 1280, "rolagemHorizontal": false, "chave": true, "selo": false}

390 px (viewport 390x844, sem sessão):
- page.goto http://127.0.0.1:4320/n/<token> (waitUntil domcontentloaded): HTTP 200 em 73 ms; botões de nota visíveis em 894 ms
- pesquisa: {"url": "/n/<token>", "innerWidth": 390, "rolagemHorizontal": false, "botoes": 11, "enviar": true, "cabecalho": "HV Dra. Helena Vilar · Clínica Médica Pesquisa rápida · leva 20 segundos", "pergunta": "Juliana, de 0 a 10, quanto você recomendaria a clínica a um amigo?", "rodape": true, "marcas": false}
- nota 10 clicada: {"enviar": true, "texto": "HV Dra. Helena Vilar · Clínica Médica Pesquisa rápida · leva 20 segundos Consulta de 13/12/2026 · Consulta Clínica Completa Juliana, de 0 a 10, quanto você recomendaria a clínica a um amigo? 0 1 2 3 4 5 6 7 8 9 10 0 · Nada provável 10 · Com certeza Que bom! O que você mais gostou? Pontualidade Atenç"}
- Enviar avaliação -> agradecimento: {"innerWidth": 390, "rolagemHorizontal": false, "texto": "HV Dra. Helena Vilar · Clínica Médica Pesquisa enviada Obrigado, Juliana! Sua nota 10 já chegou para a equipe da Dra. Camila Duarte. Pode ajudar outros pacientes? Leva 1 minuto. Sua avaliação no Google ajuda quem está procurando um médico de confiança. Avaliar no Google Agora não", "google": true, "marcas": false}

Console do navegador nas páginas do paciente: nenhuma mensagem
```

**Evidência (print):** Satisfação (NPS) no Chromium a 1280 px (npm run demo, build novo) · [prints/CT72-painel-2.png](prints/CT72-painel-2.png)

![Satisfação (NPS) no Chromium a 1280 px (npm run demo, build novo)](prints/CT72-painel-2.png)

**Evidência (print):** Raio-X do Dia no Chromium a 1280 px (npm run demo, build novo) · [prints/CT72-raio-x-2.png](prints/CT72-raio-x-2.png)

![Raio-X do Dia no Chromium a 1280 px (npm run demo, build novo)](prints/CT72-raio-x-2.png)

**Evidência (print):** Detratores no Chromium a 1280 px (npm run demo, build novo) · [prints/CT72-recuperacao-detratores-2.png](prints/CT72-recuperacao-detratores-2.png)

![Detratores no Chromium a 1280 px (npm run demo, build novo)](prints/CT72-recuperacao-detratores-2.png)

**Evidência (print):** Pesquisa de satisfação (NPS) no Chromium a 1280 px (npm run demo, build novo) · [prints/CT72-configuracoes-nps-2.png](prints/CT72-configuracoes-nps-2.png)

![Pesquisa de satisfação (NPS) no Chromium a 1280 px (npm run demo, build novo)](prints/CT72-configuracoes-nps-2.png)

**Evidência (print):** Pesquisa do paciente no Chromium a 390 px: cabeçalho da clínica, consulta, pergunta, 11 botões de nota, Enviar avaliação e rodapé · [prints/CT72-pesquisa.png](prints/CT72-pesquisa.png)

![Pesquisa do paciente no Chromium a 390 px: cabeçalho da clínica, consulta, pergunta, 11 botões de nota, Enviar avaliação e rodapé](prints/CT72-pesquisa.png)

**Evidência (print):** Agradecimento depois da nota 10 no Chromium a 390 px, com o pedido de avaliação no Google · [prints/CT72-agradecimento.png](prints/CT72-agradecimento.png)

![Agradecimento depois da nota 10 no Chromium a 390 px, com o pedido de avaliação no Google](prints/CT72-agradecimento.png)

### CT73 · RNF4 · Aprovado

**Requisito:** 11 de 11 botões de nota (0 a 10) alcançáveis pela tecla Tab, acionáveis por Enter ou espaço e anunciados com o número da nota no nome acessível.

- **Resultado:** Aprovado
- **História:** H21 · Como paciente, quero abrir a pesquisa pelo link no celular, sem login, ver a clínica, o serviço e a data e dar a nota de 0 a 10 com teclado ou leitor de tela.
- **Resultado esperado:** 11 de 11 botões de nota (0 a 10) alcançáveis pela tecla Tab, acionáveis por Enter ou espaço e anunciados com o número da nota no nome acessível.
- **Observado:** 11 de 11 botões de nota alcançados só com Tab, na ordem 0 a 10; os 11 aparecem na árvore de acessibilidade com o número no nome ('Nota 0 de 10' a 'Nota 10 de 10'); em recargas separadas, a nota 8 com foco foi acionada por Enter e por espaço, ficando a única marcada e mostrando 'O que podemos melhorar?'.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA16 (R5, RNF4): só com Tab os 11 botões recebem foco…» de scripts/nps-tests/parte-7-pesquisa.mjs
2. Percorrer a página só com Tab; para cada um dos 11 botões, ler na árvore de acessibilidade o nome acessível e contar quantos receberam foco
3. Acionar cada botão com Enter e outro com espaço, em recargas separadas; tirar print da árvore de acessibilidade

**Evidência (texto):** Comando, linha \[OK\]/\[FAIL\] da suíte, saída das chamadas e observações da execução · [textos/CT73.txt](textos/CT73.txt)

```
Caso CT73 · reaproveitado da Fase 4 + passos executados na aplicação
Comando: npm run build && npm test
Repositorio: pulso-express · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Saida completa: saidas/pulso-express-1.txt

== Trecho literal da saida (linha do teste) ==
  [OK] CA16 (R5, RNF4): só com Tab os 11 botões recebem foco de 0 a 10, cada um com o número no nome acessível, e Enter na nota 8 mostra a pergunta seguinte (381ms)

== Execução dos passos (Chromium headless /usr/bin/chromium-browser, app do commit 9761d5e2 com o preparo de scripts/nps-tests) ==
Recarga com tecla Enter: {"ordemFoco":["Nota 0 de 10","Nota 1 de 10","Nota 2 de 10","Nota 3 de 10","Nota 4 de 10","Nota 5 de 10","Nota 6 de 10","Nota 7 de 10","Nota 8 de 10","Nota 9 de 10","Nota 10 de 10"],"botoesArvoreAx":["Nota 0 de 10","Nota 1 de 10","Nota 2 de 10","Nota 3 de 10","Nota 4 de 10","Nota 5 de 10","Nota 6 de 10","Nota 7 de 10","Nota 8 de 10","Nota 9 de 10","Nota 10 de 10"],"focoAntesDaTecla":"Nota 8 de 10","depois":{"escolhidos":["8"],"seguinte":"O que podemos melhorar?"}}
Recarga com tecla Space: {"ordemFoco":["Nota 0 de 10","Nota 1 de 10","Nota 2 de 10","Nota 3 de 10","Nota 4 de 10","Nota 5 de 10","Nota 6 de 10","Nota 7 de 10","Nota 8 de 10","Nota 9 de 10","Nota 10 de 10"],"botoesArvoreAx":["Nota 0 de 10","Nota 1 de 10","Nota 2 de 10","Nota 3 de 10","Nota 4 de 10","Nota 5 de 10","Nota 6 de 10","Nota 7 de 10","Nota 8 de 10","Nota 9 de 10","Nota 10 de 10"],"focoAntesDaTecla":"Nota 8 de 10","depois":{"escolhidos":["8"],"seguinte":"O que podemos melhorar?"}}

== Cenario do teste: scripts/nps-tests/parte-7-pesquisa.mjs, linhas 52-82 ==
  52      await test("CA16 (R5, RNF4): só com Tab os 11 botões recebem foco de 0 a 10, cada um com o número no nome acessível, e Enter na nota 8 mostra a pergunta seguinte", async () => {
  53        const { token } = prepararPesquisa(ctx.db, { paciente: "Maria Souza" });
  54        await abrirPesquisa(token);
  55        const ordem = [];
  56        for (let i = 0; i < 25 && ordem.length < 11; i++) {
  57          await pagina.tecla("Tab");
  58          const foco = await pagina.avaliar(`(() => {
  59            const el = document.activeElement;
  60            return el && el.closest('fieldset') && el.tagName === 'BUTTON' ? el.getAttribute('aria-label') : null;
  61          })()`);
  62          if (foco) ordem.push(foco);
  63        }
  64        assert.deepEqual(
  65          ordem,
  66          lib.NOTAS.map((n) => `Nota ${n} de 10`),
  67          "foco em ordem de 0 a 10",
  68        );
  69        const ax = await pagina.arvoreAcessibilidade();
  70        const botoesAx = ax.filter((n) => n.papel === "button" && /^Nota \d+ de 10$/.test(n.nome || ""));
  71        assert.equal(botoesAx.length, 11, "11 botões na árvore de acessibilidade");
  72        botoesAx.forEach((b, i) => assert.equal(b.nome, `Nota ${i} de 10`));
  73        const semTabindex = await pagina.avaliar(`[...document.querySelectorAll('fieldset button')].every((b) => b.type === 'button' && b.tabIndex === 0)`);
  74        assert.ok(semTabindex, "botões nativos type=button sem tabindex positivo");
  75        // volta o foco até a nota 8 e aciona com Enter
  76        await pagina.avaliar(`document.querySelector('[aria-label="Nota 8 de 10"]').focus()`);
  77        await pagina.tecla("Enter");
  78        await pagina.esperar(`document.querySelector('[aria-label="Nota 8 de 10"]').getAttribute('aria-pressed') === 'true'`, { oque: "nota 8 escolhida" });
  79        const escolhidos = await pagina.avaliar(`[...document.querySelectorAll('fieldset button[aria-pressed="true"]')].map((b) => b.textContent)`);
  80        assert.deepEqual(escolhidos, ["8"], "só a nota 8 fica escolhida");
  81        await pagina.esperar(`document.body.innerText.includes('O que podemos melhorar?')`, { oque: "pergunta seguinte da nota 8" });
  82      });
```

**Evidência (print):** Nota Nota 8 de 10 acionada com Enter só pelo teclado: pergunta seguinte visível · [prints/CT73.png](prints/CT73.png)

![Nota Nota 8 de 10 acionada com Enter só pelo teclado: pergunta seguinte visível](prints/CT73.png)

**Evidência (texto):** Árvore de acessibilidade do Chromium (page.accessibility.snapshot) com os 11 botões de nota · [textos/CT73-arvore-ax.json](textos/CT73-arvore-ax.json)

```
{
  "role": "WebArea",
  "name": "Pesquisa de satisfação",
  "children": [
    {
      "role": "text",
      "name": "Clínica Demo"
    },
    {
      "role": "text",
      "name": "Pesquisa rápida · leva 20 segundos"
    },
    {
      "role": "text",
      "name": "Consulta de 17/12/2026 · Retorno"
    },
    {
      "role": "heading",
      "name": "Maria, de 0 a 10, quanto você recomendaria a clínica a um amigo?",
      "level": 1
    },
    {
      "role": "button",
      "name": "Nota 0 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 1 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 2 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 3 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 4 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 5 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 6 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 7 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 8 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 9 de 10",
      "pressed": false
    },
    {
      "role": "button",
      "name": "Nota 10 de 10",
      "focused": true,
      "pressed": false
    },
    {
      "role": "button",
      "name": "Enviar avaliação",
      "disabled": true
    },
    {
      "role": "text",
      "name": "Sua resposta vai só para a clínica. Este link vale para uma resposta e expira em 7 dias."
    }
  ]
}
```

**Evidência (print):** Recarga separada: Nota 8 de 10 acionada com espaço · [prints/CT73-espaco.png](prints/CT73-espaco.png)

![Recarga separada: Nota 8 de 10 acionada com espaço](prints/CT73-espaco.png)

## Regressão

### CT74 · CP1 · Aprovado

**Requisito:** Na entrega, a rota devolve o mesmo código HTTP e { appointment } da referência, grava last\_visit\_at, promove o paciente no CRM e dispara o webhook appointment.completed, mesmo com a criação da pesquisa falhando.

- **Resultado:** Aprovado
- **Resultado esperado:** Na entrega, a rota devolve o mesmo código HTTP e { appointment } da referência, grava last\_visit\_at, promove o paciente no CRM e dispara o webhook appointment.completed, mesmo com a criação da pesquisa falhando.
- **Observado:** CA6 e CA7 em \[OK\]. Nas duas versões, POST /status completed devolveu 200 com os mesmos 59 caminhos de { appointment }, status completed, last\_visit\_at igual ao início da consulta, paciente de agendado para avaliado no CRM e 1 webhook appointment.completed recebido; na entrega, com a criação da pesquisa forçada a falhar, 0 pesquisas para a consulta.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os testes CA6 e CA7 de scripts/nps-tests/parte1-g1-criacao.mjs
2. Chamar POST /api/admin/appointments/:id/status com status completed nas duas versões
3. Comparar código HTTP, corpo { appointment }, patients.last\_visit\_at, promoção no CRM e o webhook appointment.completed

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT74.txt](textos/CT74.txt)

```
# CT74 (CP1) · POST /api/admin/appointments/:id/status
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/parte1-g1-criacao.mjs
Trecho literal da saída:
  373:   [OK] CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde 200 como hoje, grava completed, last_visit_at, promove no CRM e dispara appointment.completed (44ms)
  376:   [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1509ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Na entrega, a criação da pesquisa forçada a falhar (configurarNps({ falharGancho: true })); log: '[pulso] NPS: pesquisa não criada: NPS_FALHA_FORCADA' (3 vezes).
Webhook appointment.completed cadastrado por POST /api/admin/webhooks apontando para um receptor HTTP local.
Chamada: POST /api/admin/appointments/<id>/status {"status":"completed"}
Referência:
{
 "http": 200,
 "campos": 59,
 "appointment_status": "completed",
 "consulta_status": "completed",
 "last_visit_at_igual_inicio": true,
 "stage_antes": "agendado",
 "stage_depois": "avaliado",
 "webhook_appointment_completed": 1,
 "pesquisas": null
}
Entrega:
{
 "http": 200,
 "campos": 59,
 "appointment_status": "completed",
 "consulta_status": "completed",
 "last_visit_at_igual_inicio": true,
 "stage_antes": "agendado",
 "stage_depois": "avaliado",
 "webhook_appointment_completed": 1,
 "pesquisas": 0
}
Campos da resposta iguais nas duas versões: True (59 caminhos)
```

### CT75 · CP2 · Aprovado

**Requisito:** Na entrega, o PATCH devolve o mesmo { appointment } da referência, grava last\_visit\_at, promove no CRM e dispara appointment.completed só na mudança de status, com a pesquisa falhando.

- **Resultado:** Aprovado
- **Resultado esperado:** Na entrega, o PATCH devolve o mesmo { appointment } da referência, grava last\_visit\_at, promove no CRM e dispara appointment.completed só na mudança de status, com a pesquisa falhando.
- **Observado:** CA7 em \[OK\]. Nas duas versões, o PATCH com status completed devolveu 200 com os mesmos 59 caminhos de { appointment }, gravou last\_visit\_at, levou o paciente a avaliado no CRM e disparou 1 appointment.completed; o PATCH seguinte sem mudar o status devolveu 200 e o total de webhooks continuou 1. Na entrega, com a pesquisa forçada a falhar.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA7 de scripts/nps-tests/parte1-g1-criacao.mjs
2. Chamar PATCH /api/admin/appointments/:id mudando o status para completed nas duas versões
3. Comparar código HTTP, { appointment }, last\_visit\_at, CRM e o webhook; depois repetir o PATCH sem mudar o status e conferir que o webhook não dispara de novo

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT75.txt](textos/CT75.txt)

```
# CT75 (CP2) · PATCH /api/admin/appointments/:id
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/parte1-g1-criacao.mjs
Trecho literal da saída:
  376:   [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1509ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Na entrega, a criação da pesquisa forçada a falhar (configurarNps({ falharGancho: true })); log: '[pulso] NPS: pesquisa não criada: NPS_FALHA_FORCADA' (3 vezes).
Webhook appointment.completed cadastrado por POST /api/admin/webhooks apontando para um receptor HTTP local.
Chamadas: PATCH /api/admin/appointments/<id> {"status":"completed"}; depois PATCH {"notes":"Observação L6 sem mudar status"}
Referência:
{
 "http": 200,
 "campos": 59,
 "appointment_status": "completed",
 "consulta_status": "completed",
 "last_visit_at_igual_inicio": true,
 "stage_antes": "agendado",
 "stage_depois": "avaliado",
 "webhook_apos_patch_status": 1,
 "patch_sem_status_http": 200,
 "webhook_apos_patch_sem_status": 1
}
Entrega:
{
 "http": 200,
 "campos": 59,
 "appointment_status": "completed",
 "consulta_status": "completed",
 "last_visit_at_igual_inicio": true,
 "stage_antes": "agendado",
 "stage_depois": "avaliado",
 "webhook_apos_patch_status": 1,
 "patch_sem_status_http": 200,
 "webhook_apos_patch_sem_status": 1
}
Campos da resposta iguais nas duas versões: True
```

### CT76 · CP3 · Aprovado

**Requisito:** Na entrega, a rota devolve o mesmo { item }, finished\_at, desfecho, last\_visit\_at e tarefas da referência, sem webhook e sem CRM, com a pesquisa falhando.

- **Resultado:** Aprovado
- **Resultado esperado:** Na entrega, a rota devolve o mesmo { item }, finished\_at, desfecho, last\_visit\_at e tarefas da referência, sem webhook e sem CRM, com a pesquisa falhando.
- **Observado:** CA7 em \[OK\]. Nas duas versões, finalizar devolveu 200 com os mesmos 28 caminhos e o mesmo { item } normalizado, finished\_at preenchido, consulta completed, last\_visit\_at e estágio do CRM sem mudança (agendado nas duas) e 0 webhooks appointment.completed; na entrega, com a pesquisa forçada a falhar.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA7 de scripts/nps-tests/parte1-g1-criacao.mjs (parte da fila)
2. Chamar POST /api/admin/fila/:id/finalizar nas duas versões
3. Comparar código HTTP, { item }, finished\_at, desfecho, last\_visit\_at e tarefas; conferir que não há webhook nem CRM

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT76.txt](textos/CT76.txt)

```
# CT76 (CP3) · POST /api/admin/fila/:id/finalizar
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/parte1-g1-criacao.mjs
Trecho literal da saída:
  376:   [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1509ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Na entrega, a criação da pesquisa forçada a falhar (configurarNps({ falharGancho: true })); log: '[pulso] NPS: pesquisa não criada: NPS_FALHA_FORCADA' (3 vezes).
Webhook appointment.completed cadastrado por POST /api/admin/webhooks apontando para um receptor HTTP local.
Chamada: POST /api/admin/fila/<id>/finalizar {"tipo":"liberar"}
Referência:
{
 "http": 200,
 "campos": 28,
 "item_normalizado": {
  "allergies": "",
  "arrivedAt": null,
  "calledAt": null,
  "calledRoom": "",
  "channel": "admin",
  "chiefComplaint": "",
  "depositCents": 9000,
  "depositStatus": "pending",
  "desfecho": {
   "retornoDias": null,
   "tipo": "liberar"
  },
  "escuta": {},
  "escutaFeita": false,
  "finishedAt": "<instante>",
  "id": "<id>",
  "paidCents": 0,
  "patient": {
   "id": "<id>",
   "name": "Paciente Fila L6",
   "phone": "5511955556003"
  },
  "priceCents": 42000,
  "professional": {
   "id": "prof_helena",
   "name": "Dra. Helena Vilar",
   "room": "Consultório 01"
  },
  "risk": "",
  "service": "Consulta Clínica Completa",
  "startedAt": "<instante>",
  "startsAt": "<instante>",
  "status": "completed",
  "time": "09:00",
  "triageDone": false
 },
 "finished_at_preenchido": true,
 "consulta_status": "completed",
 "last_visit_at_igual_inicio": false,
 "stage_antes": "agendado",
 "stage_depois": "agendado",
 "webhook_appointment_completed": 0,
 "tarefas_antes": null,
 "tarefas_depois": null
}
Entrega:
{
 "http": 200,
 "campos": 28,
 "item_normalizado": {
  "allergies": "",
  "arrivedAt": null,
  "calledAt": null,
  "calledRoom": "",
  "channel": "admin",
  "chiefComplaint": "",
  "depositCents": 9000,
  "depositStatus": "pending",
  "desfecho": {
   "retornoDias": null,
   "tipo": "liberar"
  },
  "escuta": {},
  "escutaFeita": false,
  "finishedAt": "<instante>",
  "id": "<id>",
  "paidCents": 0,
  "patient": {
   "id": "<id>",
   "name": "Paciente Fila L6",
   "phone": "5511955556003"
  },
  "priceCents": 42000,
  "professional": {
   "id": "prof_helena",
   "name": "Dra. Helena Vilar",
   "room": "Consultório 01"
  },
  "risk": "",
  "service": "Consulta Clínica Completa",
  "startedAt": "<instante>",
  "startsAt": "<instante>",
  "status": "completed",
  "time": "09:00",
  "triageDone": false
 },
 "finished_at_preenchido": true,
 "consulta_status": "completed",
 "last_visit_at_igual_inicio": false,
 "stage_antes": "agendado",
 "stage_depois": "agendado",
 "webhook_appointment_completed": 0,
 "tarefas_antes": null,
 "tarefas_depois": null
}
Campos e item normalizado iguais nas duas versões: True
Tabela tasks: não existe com esse nome nas duas versões (contagem null nas duas); as tarefas da recepção ficam iguais pelo teste CA7, que compara consulta e paciente gravados.
```

### CT77 · CP4 · Aprovado

**Requisito:** Sem telefone cadastrado, o GET devolve phone vazio; o PUT sem phone mantém nome, dados do profissional e telefone como na referência; a coluna users.phone não muda outros dados do usuário.

- **Resultado:** Aprovado
- **Resultado esperado:** Sem telefone cadastrado, o GET devolve phone vazio; o PUT sem phone mantém nome, dados do profissional e telefone como na referência; a coluna users.phone não muda outros dados do usuário.
- **Observado:** Usuário admin@pulso.clinic sem telefone. Referência 54512f2 (4330): GET /api/admin/me/perfil 200 sem campo phone. Entrega 9761d5e2 (4340, banco copiado da referência): GET 200 com phone vazio. PUT só com name (sem phone) 200 nas duas; GET depois mostra o nome novo, o mesmo objeto professional de antes e, na entrega, phone ainda vazio. Tabela users: na entrega só a coluna phone a mais (vazia); id, email, role, default\_clinic\_id, active, created\_at e avatar\_url iguais antes e depois, como na referência.

**O que foi feito**

1. Chamar GET /api/admin/me/perfil nas duas versões e ler o campo phone (na referência o campo pode não existir)
2. Chamar PUT /api/admin/me/perfil sem o campo phone, mudando só um dado do usuário, nas duas versões
3. Chamar GET de novo e comparar nome, dados do profissional e telefone; conferir que os demais dados de users não mudaram

**Evidência (texto):** GET, PUT sem phone e GET de /api/admin/me/perfil nas duas versões, com a linha de users antes e depois · [textos/CT77.txt](textos/CT77.txt)

```
CT77 · CP4 · 2026-12-17T13:25:27Z
Sessão de cada versão: POST /api/auth/demo-login (cookie de sessão em arquivo, não impresso). Colunas de senha/segredo omitidas.
===== referencia 54512f2 (porta 4330)
$ GET /api/admin/me/perfil
{"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T13:21:53.289Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar","email":"admin@pulso.clinic","avatarUrl":""},"accesses":["gestao","profissional"],"professional":{"id":"prof_helena","name":"Dra. Helena Vilar","specialty":"Clínica Médica & Longevidade","registry":"CRM-SP 184.920 · RQE 88.210","roomName":"Consultório 01","bio":"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personalizada.","slotIntervalMin":30,"avatarUrl":"/clinica/medico-1.webp"}}
HTTP 200

$ python3 sqlite: SELECT * FROM users (antes)
['id', 'name', 'email', 'role', 'default_clinic_id', 'active', 'created_at', 'avatar_url']
['usr_admin', 'Dra. Helena Vilar', 'admin@pulso.clinic', 'owner', 'cli_helena', '1', '2026-12-17T13:21:53.289Z', '']
$ PUT /api/admin/me/perfil  corpo: {"name":"Dra. Helena Vilar Teste"}   (sem phone)
{"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T13:21:53.289Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar Teste","email":"admin@pulso.clinic","avatarUrl":""},"accesses":["gestao","profissional"],"professional":{"id":"prof_helena","name":"Dra. Helena Vilar","specialty":"Clínica Médica & Longevidade","registry":"CRM-SP 184.920 · RQE 88.210","roomName":"Consultório 01","bio":"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personalizada.","slotIntervalMin":30,"avatarUrl":"/clinica/medico-1.webp"}}
HTTP 200

$ GET /api/admin/me/perfil (depois)
{"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T13:21:53.289Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar Teste","email":"admin@pulso.clinic","avatarUrl":""},"accesses":["gestao","profissional"],"professional":{"id":"prof_helena","name":"Dra. Helena Vilar","specialty":"Clínica Médica & Longevidade","registry":"CRM-SP 184.920 · RQE 88.210","roomName":"Consultório 01","bio":"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personalizada.","slotIntervalMin":30,"avatarUrl":"/clinica/medico-1.webp"}}
HTTP 200

$ python3 sqlite: SELECT * FROM users (depois)
['id', 'name', 'email', 'role', 'default_clinic_id', 'active', 'created_at', 'avatar_url']
['usr_admin', 'Dra. Helena Vilar Teste', 'admin@pulso.clinic', 'owner', 'cli_helena', '1', '2026-12-17T13:21:53.289Z', '']
===== entrega 9761d5e2 (porta 4340)
$ GET /api/admin/me/perfil
{"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T13:21:53.289Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar","email":"admin@pulso.clinic","phone":"","avatarUrl":""},"accesses":["gestao","profissional"],"professional":{"id":"prof_helena","name":"Dra. Helena Vilar","specialty":"Clínica Médica & Longevidade","registry":"CRM-SP 184.920 · RQE 88.210","roomName":"Consultório 01","bio":"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personalizada.","slotIntervalMin":30,"avatarUrl":"/clinica/medico-1.webp"}}
HTTP 200

$ python3 sqlite: SELECT * FROM users (antes)
['id', 'name', 'email', 'role', 'default_clinic_id', 'active', 'created_at', 'avatar_url', 'phone']
['usr_admin', 'Dra. Helena Vilar', 'admin@pulso.clinic', 'owner', 'cli_helena', '1', '2026-12-17T13:21:53.289Z', '', '']
$ PUT /api/admin/me/perfil  corpo: {"name":"Dra. Helena Vilar Teste"}   (sem phone)
{"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T13:21:53.289Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar Teste","e
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT78 · CP5 · Reprovado

**Requisito:** A tela mantém os campos e ações da referência no visual atual e salva como antes; o Telefone salva e recarrega com o número válido; com número inválido mostra INVALID\_PHONE sem perder os outros campos.

- **Resultado:** Reprovado
- **História:** H49 · Como gestão, quero o botão Enviar teste para meu WhatsApp, para ver a mensagem como o paciente a recebe.
- **Resultado esperado:** A tela mantém os campos e ações da referência no visual atual e salva como antes; o Telefone salva e recarrega com o número válido; com número inválido mostra INVALID\_PHONE sem perder os outros campos.
- **Observado:** Meu perfil abre nas duas versões com os mesmos campos (foto, Nome completo, E-mail de acesso, Especialidade, Registro, Consultório) e a entrega acrescenta Telefone. Nome mudado e salvo: 'Perfil salvo.' e o valor volta ao recarregar. Telefone (11) 91234-5678: 'Perfil salvo.' e recarrega como 11912345678. Telefone 'abc' e Salvar alterações: mensagem 'Perfil salvo.', nenhuma mensagem INVALID\_PHONE; o campo Telefone fica vazio e, ao recarregar, o telefone salvo antes (11912345678) não aparece mais; os outros campos continuam preenchidos. Pela API, PUT phone 'abc' também respondeu 200 com phone vazio.
- **Defeitos:** DF10

**O que foi feito**

1. Em cada versão, abrir Meu perfil; tirar print; listar campos e ações
2. Mudar um campo existente (nome), salvar e recarregar; ler o valor
3. Na entrega, preencher o campo Telefone com um número válido, salvar e recarregar; tirar print
4. Preencher o Telefone com um número inválido (abc) e salvar; ler a mensagem e conferir se os outros campos continuam preenchidos; tirar print

**Evidência (print):** Meu perfil na referência · [prints/CT78-ref.png](prints/CT78-ref.png)

![Meu perfil na referência](prints/CT78-ref.png)

**Evidência (print):** Meu perfil na entrega, com Telefone · [prints/CT78-entrega.png](prints/CT78-entrega.png)

![Meu perfil na entrega, com Telefone](prints/CT78-entrega.png)

**Evidência (print):** Telefone válido depois de recarregar · [prints/CT78-valido.png](prints/CT78-valido.png)

![Telefone válido depois de recarregar](prints/CT78-valido.png)

**Evidência (print):** Depois de salvar 'abc': Perfil salvo e Telefone vazio · [prints/CT78-invalido.png](prints/CT78-invalido.png)

![Depois de salvar 'abc': Perfil salvo e Telefone vazio](prints/CT78-invalido.png)

**Evidência (print):** Telefone salvo pela API e recarregado · [prints/CT78-telefone.png](prints/CT78-telefone.png)

![Telefone salvo pela API e recarregado](prints/CT78-telefone.png)

**Evidência (texto):** Leituras da tela e das chamadas · [textos/CT78.txt](textos/CT78.txt)

```
CT78 · CP5 · 2026-12-17T13:41:09Z
CT78 ref (4330) Meu perfil: {"campos":["file:=","text:Nome completo=Dra. Helena Vilar Teste","text:E-mail de acesso=admin@pulso.clinic","text:Especialidade=Clínica Médica & Longevidade","text:Registro (CRM, COREN…)=CRM-SP 184.920 · RQE 88.210","text:Sala=Consultório 01","select-one:Tempo de cada consulta=30","textarea:Apresentação no site=Formada pela USP com residênci"],"botoes":["Trocar minha foto","Painel\nCaixa e indicadores","Site e fotos\nLogo, capa e equi","Configurações\nEquipe e acessos","Salvar alterações","Claro","Escuro","Ativar 2FA (App Autenticador)","Instalar certificado A1 (PEM)","Bloquear tela agora (Alt+L)","Sair de todos os aparelhos"]}
CT78 entrega (4340) Meu perfil: {"campos":["file:=","text:Nome completo=Dra. Helena Vilar Teste","text:E-mail de acesso=admin@pulso.clinic","tel:Telefone=","text:Especialidade=Clínica Médica & Longevidade","text:Registro (CRM, COREN…)=CRM-SP 184.920 · RQE 88.210","text:Sala=Consultório 01","select-one:Tempo de cada consulta=30","textarea:Apresentação no site=Formada pela USP com residênci"],"botoes":["Trocar minha foto","Painel\nCaixa e indicadores","Site e fotos\nLogo, capa e equi","Configurações\nEquipe e acessos","Salvar alterações","Claro","Escuro","Ativar 2FA (App Autenticador)","Instalar certificado A1 (PEM)","Bloquear tela agora (Alt+L)","Sair de todos os aparelhos"]}
CT78 nome -> 'Dra. Helena Vilar', mensagem: Perfil salvo. | Telefone | Salvar alterações
CT78 depois de recarregar: ["text=Dra. Helena Vilar","text=admin@pulso.clinic","tel=","text=Clínica Médica & Longevidade","text=CRM-SP 184.920 · RQE 88.210","text=Consultório 01"]
CT78 telefone válido (11) 91234-5678, mensagem: Perfil salvo. | Telefone | Salvar alterações
CT78 depois de recarregar: ["text=Dra. Helena Vilar","text=admin@pulso.clinic","tel=11912345678","text=Clínica Médica & Longevidade","text=CRM-SP 184.920 · RQE 88.210","text=Consultório 01"]
CT78 telefone 'abc', mensagem: Perfil salvo. | Telefone | Salvar alterações
CT78 campos na tela logo depois: ["text=Dra. Helena Vilar","text=admin@pulso.clinic","tel=","text=Clínica Médica & Longevidade","text=CRM-SP 184.920 · RQE 88.210","text=Consultório 01"]
CT78 depois de recarregar: ["text=Dra. Helena Vilar","text=admin@pulso.clinic","tel=","text=Clínica Médica & Longevidade","text=CRM-SP 184.920 · RQE 88.210","text=Consultório 01"]
```

### CT79 · CP6 · Aprovado

**Requisito:** GET /api/admin/recovery devolve 403 à recepção, enfermagem e profissional; a recepção continua sem as outras filas, sem overview e sem prontuário; recurso sem regra continua negado por padrão, como na referência.

- **Resultado:** Aprovado
- **Resultado esperado:** GET /api/admin/recovery devolve 403 à recepção, enfermagem e profissional; a recepção continua sem as outras filas, sem overview e sem prontuário; recurso sem regra continua negado por padrão, como na referência.
- **Observado:** CA58 em \[OK\]. GET /api/admin/recovery 403 à recepção, enfermagem e profissional nas duas versões; a recepção recebe 403 em overview e no prontuário (notas) nas duas; isAllowedByAccess nega recurso sem regra à recepção (false) e libera à gestão (true) nas duas versões, mudando só /api/admin/nps/detratores para a recepção na entrega.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA58 de scripts/nps-tests/base-comum.mjs
2. Chamar GET /api/admin/recovery com os três usuários nas duas versões e ler o código
3. Chamar overview e a rota do prontuário com a recepção e ler o código; testar um recurso sem regra de acesso (isAllowedByAccess)

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT79.txt](textos/CT79.txt)

```
# CT79 (CP6) · regras de acesso
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/base-comum.mjs
Trecho literal da saída:
  265:   [OK] CA58 (RN46, RN32): GET /api/admin/recovery dá 403 a recepção, enfermagem e profissional; Detratores dá 403 a enfermagem e profissional [PRD₀ R17] (1696ms)
  268:   [OK] CA58 (front): radar e dashboard não aparecem em espaço novo; a recepção ganha só a seção detratores (0ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Chamadas com cada usuário demo (POST /api/auth/demo-login {as}):
Referência: {
 "recepcao": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 403
 },
 "enfermagem": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 },
 "medico": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 }
}
Entrega: {
 "recepcao": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 200,
  "nps_detratores_patch": 404,
  "overview": 403,
  "prontuario_notas": 403
 },
 "enfermagem": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 },
 "medico": {
  "login": 200,
  "recovery": 403,
  "nps_detratores": 403,
  "nps_detratores_patch": 403,
  "overview": 403,
  "prontuario_notas": 404
 }
}
(prontuario_notas = GET /api/admin/patients/<id>/notes; 404 quando o acesso passa da regra e a rota GET não existe)
isAllowedByAccess (server/auth.mjs) chamada direto com req {clinicAccesses, originalUrl, method GET}:
  referência: {recepcao_sem_regra: false, recepcao_recovery: false, recepcao_overview: false, recepcao_detratores: false, enfermagem_detratores: false, gestao_sem_regra: true}
  entrega:    {recepcao_sem_regra: false, recepcao_recovery: false, recepcao_overview: false, recepcao_detratores: true, enfermagem_detratores: false, gestao_sem_regra: true}
```

### CT80 · CP7 · Aprovado

**Requisito:** As rotas e links existentes abrem e gravam como na referência; dos 21 POST do mesmo IP em 15 min, só o 21º é recusado.

- **Resultado:** Aprovado
- **Resultado esperado:** As rotas e links existentes abrem e gravam como na referência; dos 21 POST do mesmo IP em 15 min, só o 21º é recusado.
- **Observado:** CA68 em \[OK\]: book, confirm, triage e proposal e as páginas /confirmar, /triagem e /p gravam como na referência 54512f2; dos 21 POST públicos do mesmo IP em 15 min, só o 21º é recusado.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA68 de scripts/nps-tests/integracao.mjs
2. Chamar book, confirm, triage e proposal e abrir /confirmar, /triagem e /p nas duas versões; comparar o que foi gravado
3. Do mesmo IP, em menos de 15 min, fazer 21 POST públicos somados e ler o resultado de cada um

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT80.txt](textos/CT80.txt)

```
# CT80 (CP7) · rotas e links públicos existentes
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/integracao.mjs
Trecho literal da saída:
  273:   [OK] CA68: /confirmar, /triagem e /p abrem e gravam como no commit 54512f2; dos 21 POST públicos somados (book, confirm, triage, proposal) só o 21º é recusado, com PULSO_PUBLIC_RATE_MAX não definido (1743ms)
```

### CT81 · CP8 · Aprovado

**Requisito:** A resposta tem as mesmas chaves e valores da referência (a chave nova do NPS é a única a mais), immediateActions tem no máximo 12 itens e os cinco chips existentes são iguais.

- **Resultado:** Aprovado
- **Resultado esperado:** A resposta tem as mesmas chaves e valores da referência (a chave nova do NPS é a única a mais), immediateActions tem no máximo 12 itens e os cinco chips existentes são iguais.
- **Observado:** GET /api/admin/overview nas duas versões (gestão, mesma massa): 1661 caminhos em cada, nenhum só numa delas; depois de normalizar host:porta (4340/4350, também codificado em %3A nas URLs do WhatsApp), instantes ISO e ids aleatórios \*\_demo\_\<hex\>, 0 valores diferentes. Os 41 caminhos com pix (inclusive pixPayload) têm valor bruto igual nas duas versões, sem normalização. generatedAt muda também entre duas chamadas da mesma versão (volátil). immediateActions 12 e 12, com os mesmos kinds (stalled\_proposal 2, pending\_deposit 6, waiting\_room 4). Com o NPS de exemplo desligado (PULSO\_DEMO\_NPS=0), a entrega não traz chave a mais.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA45 de scripts/nps-tests/parte-6-raiox.mjs
2. Chamar GET /api/admin/overview nas duas versões e comparar chave a chave
3. Contar immediateActions e comparar os cinco chips existentes

**Evidência (texto):** Comparação chave a chave do overview nas duas versões, com a origem das diferenças (só porta, instantes e ids) · [textos/CT81-2.txt](textos/CT81-2.txt)

```
# CT81 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
## Saída da Fase 4
$ npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
342:   [OK] CA45 (NPS, R41): GET /api/admin/overview não muda e os cartões, os cinco chips e a lista de ações são os mesmos de 54512f2 (53ms)

## Comparação do overview
Subida: entrega 9761d5e2 com PORT=4340 PULSO_DB_PATH=/tmp/factor/v1/ent.sqlite PULSO_DEMO_NPS=0 node server/index.mjs --demo; referência 54512f2 (git archive em /tmp/ref, node_modules da entrega, vite build) com PORT=4350 PULSO_DB_PATH=/tmp/factor/v1/ref.sqlite node server/index.mjs --demo; as duas subidas juntas, banco novo, às 15:11:55Z.
PULSO_DEMO_NPS=0 desliga só os dados de exemplo do NPS da demo (ensureDemoNps, CA66), que gravam na entrega uma consulta concluída a mais (a diferença de massa do DF9); com ele, a massa do dia é igual nas duas (today.appointments igual chave a chave depois da normalização).
GET /api/admin/overview entrega(4340, PULSO_DEMO_NPS=0, banco novo) status 200/200; referência 54512f2 (4350, banco novo) status 200/200
Caminhos na referência: 1661; na entrega: 1661
Só na referência (faltam na entrega): []
Só na entrega: []
Normalização: host:porta das URLs (4340/4350) -> HOST, instantes ISO -> TS, ids aleatórios *_demo_<hex> -> *_demo_ID
Valores diferentes entre as versões depois da normalização (1ª chamada): 0
immediateActions: ref 12, ent 12
kinds: ref {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}, ent {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}
Chaves de topo ref: clinic,generatedAt,kpis,today,series14d,funnel,immediateActions,susSummary,susClinicAlerts
Chaves de topo ent: clinic,generatedAt,kpis,today,series14d,funnel,immediateActions,susSummary,susClinicAlerts
Caminhos com pix: 41
```

### CT82 · CP9 · Aprovado

**Requisito:** Os cartões e os cinco chips existentes mostram os mesmos números e itens da referência, e o dia demo existente continua com os mesmos dados, no visual atual.

- **Resultado:** Aprovado
- **História:** H35 · Como gestão, quero o card Satisfação do mês no Raio-X do Dia, com NPS e variação, distribuição, detratores aguardando contato ("Nota 0–6 aguardando contato") e atalhos para a Recuperação e o painel.
- **Resultado esperado:** Os cartões e os cinco chips existentes mostram os mesmos números e itens da referência, e o dia demo existente continua com os mesmos dados, no visual atual.
- **Observado:** Massa inicial lida por API antes da tela: overview das duas versões igual chave a chave depois de normalizar porta, instantes e ids (today.appointments, kpis, series14d, immediateActions 12 e 12). Raio-X do Dia a 1280 px: as 149 linhas de texto da referência estão todas na entrega; só na entrega aparecem o card Satisfação do mês (0 respostas, NPS —, 0 detratores aguardando contato, Nota 0–6 aguardando contato, Abrir painel NPS, Ver na Recuperação) e o chip Detratores; nos 40 primeiros elementos medidos por getComputedStyle, só diferem o chip Detratores (bento-filter-pill) e o botão raiox-nps-btn, partes novas.
- **Defeitos:** DF9

**O que foi feito**

1. Abrir o Raio-X do Dia nas duas versões; tirar print de cada
2. Ler os cartões, os cinco chips existentes e seus itens e números
3. Comparar, fora o card Satisfação do mês e o chip Detratores (partes novas), os números e itens e o visual (getComputedStyle) com a referência

**Evidência (print):** Raio-X do Dia da entrega, mesma massa · [prints/CT82-entrega-3.png](prints/CT82-entrega-3.png)

![Raio-X do Dia da entrega, mesma massa](prints/CT82-entrega-3.png)

**Evidência (print):** Raio-X do Dia da referência 54512f2 · [prints/CT82-referencia-54512f2-3.png](prints/CT82-referencia-54512f2-3.png)

![Raio-X do Dia da referência 54512f2](prints/CT82-referencia-54512f2-3.png)

**Evidência (texto):** Subida, massa inicial e comparação de textos e estilos · [textos/CT82-3.txt](textos/CT82-3.txt)

```
# CT82 · V1-L1 · commit 9761d5e2a3ca774b9ce18424867704484ce5d775
Subida: entrega 9761d5e2 com PORT=4340 PULSO_DB_PATH=/tmp/factor/v1/ent.sqlite PULSO_DEMO_NPS=0 node server/index.mjs --demo; referência 54512f2 (git archive em /tmp/ref, node_modules da entrega, vite build) com PORT=4350 PULSO_DB_PATH=/tmp/factor/v1/ref.sqlite node server/index.mjs --demo; as duas subidas juntas, banco novo, às 15:11:55Z.
PULSO_DEMO_NPS=0 desliga só os dados de exemplo do NPS da demo (ensureDemoNps, CA66), que gravam na entrega uma consulta concluída a mais (a diferença de massa do DF9); com ele, a massa do dia é igual nas duas (today.appointments igual chave a chave depois da normalização).

## Massa inicial (overview antes de abrir a tela)
Caminhos na referência: 1661; na entrega: 1661
Normalização: host:porta das URLs (4340/4350) -> HOST, instantes ISO -> TS, ids aleatórios *_demo_<hex> -> *_demo_ID
Valores diferentes entre as versões depois da normalização (1ª chamada): 0
immediateActions: ref 12, ent 12
kinds: ref {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}, ent {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}
Caminhos com pix: 41

## Raio-X do Dia
Raio-X do Dia (/admin), Chromium 1280x720, demo-login gestão; entrega 9761d5e2 em 4340 (PULSO_DEMO_NPS=0, banco novo) e referência 54512f2 em 4350 (banco novo), subidas juntas às 15:11:55Z
Linhas de texto: entrega 163, referência 149
Só na entrega: ["Detratores","Satisfação do mês","0 respostas","—","NPS","0% promotores","0% neutros","0% detratores","0 detratores aguardando contato","Nota 0–6 aguardando contato","Abrir painel NPS","Ver na Recuperação"]
Só na referência: []
Estilos (getComputedStyle de h1/h2/h3/button/[class*=card], 40 primeiros) só na entrega: ["BUTTON.bento-filter-pill|12.5px|650|rgb(76, 86, 107)|rgb(255, 245, 246)|999px","BUTTON.raiox-nps-btn|13px|700|rgb(255, 255, 255)|rgb(31, 86, 255)|999px"]
--- texto da entrega ---
Raio-X do dia
Quanto já está garantido no caixa hoje, onde há sangria e onde agir agora.
Quinta-feira, 17 de dezembro
Atualizar
Caixa garantido hoje
R$ 6.670,00
de R$ 8.930,00 previstos
72.7% com sinal Pix
12 ações
Dinheiro em risco
R$ 7.430,00
Recuperado: R$ 3.080,00
Falta evitada (30 dias)
R$ 3.074,40
Sinais Pix: R$ 330,00
+0 novos
Mudanças na tabela SUS
0
0 revogados · 0 reajustes
Série real do caixa
7d
14d
30d
R$ 16.530,00
Confirmado (14d)
R$ 2.956,80
No-show evitado (72.7% Pix)
17/12
R$ 6.670,00
20 consulta(s)
04/12
06/12
08/12
10/12
12/12
14/12
16/12
17/12
Fila de ação imediata
Priorizada por urgência e dinheiro em jogo agora
Ver tudo no Radar
Todas
12
Sinal Pix
6
Recepção
4
Orçamentos
2
Retornos
0
Detratores
0
BV
Beatriz Vasconcelos
Programa Metabólico & Energia 90 Dias (visualizou e nao fechou)
R$ 2.150,00
Sinal R$ 350,00
WhatsApp
TS
Thiago Sampaio
Protocolo Longevidade & Performance Executiva (aguardando resposta)
R$ 1.850,00
Sinal R$ 300,00
WhatsApp
CM
Carlos Eduardo Menezes
Check-up Executivo + ECG em 17/12 as 14:00 com Dra. Helena Vilar
R$ 680,00
Sinal R$ 150,00
Baixar sinal
WhatsApp
AS
André Luiz Silveira
Check-up Executivo + ECG em 18/12 as 14:30 com Dra. Helena Vilar
R$ 680,00
Sinal R$ 150,00
Baixar sinal
WhatsApp
TS
Thiago Sampaio
Check-in feito · Consulta Cardiológica Preventiva (Consultório 02)
R$ 490,00
Sinal R$ 110,00
Chamar TV
DM
Diego Martins
Consulta Cardiológica Preventiva em 18/12 as 09:00 com Dr. Rafael Nogueira
R$ 490,00
Sinal R$ 110,00
Baixar sinal
WhatsApp
Agenda de hoje
20 horários
Dom
13
Seg
14
Ter
15
Qua
16
Qui
17
Sex
18
Sáb
19
08:30
Ricardo Peixoto
Consulta Cardiológica Preventiva
Concluída
09:10
Carlos Eduardo Menezes
Consulta Clínica Completa
Concluída
09:30
Mariana Albuquerque
Check-up Executivo + ECG
Chamada TV
--- texto da referência ---
Raio-X do dia
Quanto já está garantido no caixa hoje, onde há sangria e onde agir agora.
Quinta-feira, 17 de dezembro
Atualizar
Caixa garantido hoje
R$ 6.670,00
de R$ 8.930,00 previstos
72.7% com sinal Pix
12 ações
Dinheiro em risco
R$ 7.430,00
Recuperado: R$ 3.080,
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT83 · CP10 · Aprovado

**Requisito:** Filas, histórico e totais iguais aos da referência com detratores na fila; recovery-send devolve 403 à recepção e recusa fila fora das três.

- **Resultado:** Aprovado
- **Resultado esperado:** Filas, histórico e totais iguais aos da referência com detratores na fila; recovery-send devolve 403 à recepção e recusa fila fora das três.
- **Observado:** CA57 em \[OK\] nos dois testes (o primeiro com detratores na fila). GET /recovery igual nas duas versões (três filas, histórico e totais, 0 diferenças); recovery-send 403 FORBIDDEN à recepção e 400 INVALID\_QUEUE\_TYPE para fila fora das três, nas duas.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os testes CA57 de scripts/nps-tests/parte-5-g5-radar.mjs
2. Chamar GET /api/admin/recovery nas duas versões e comparar as três filas, o histórico e os totais Dinheiro em risco e Recuperado pelo Radar
3. Chamar recovery-send com a recepção e com uma fila fora das três; ler o código

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT83.txt](textos/CT83.txt)

```
# CT83 (CP10) · Recuperação nas duas versões
Comando (Fase 4, rodado uma vez no lote 1): npm run build && npm test
repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
branch: factor/pulso-nps-01-202612170413
commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
executado_em: 2026-12-17T08:59:04Z
Saída completa: saidas/pulso-express-1.txt (201 [OK], 8 [FAIL])
Teste: scripts/nps-tests/parte-5-g5-radar.mjs
Trecho literal da saída:
  334:   [OK] CA57 (RN45): três filas, histórico, Dinheiro em risco e Recuperado pelo Radar iguais em 54512f2 e na entrega (29ms)
  335:   [OK] CA57 (RN45): recovery-send dá 403 FORBIDDEN para a recepção e recusa a fila fora das três, nas duas versões (646ms)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Chamada: GET /api/admin/recovery (gestão)
Chaves de topo ref/entrega: [
 [
  "clinicId",
  "generatedAt",
  "history",
  "params",
  "queues",
  "summary"
 ],
 [
  "clinicId",
  "generatedAt",
  "history",
  "params",
  "queues",
  "summary"
 ]
]
summary (referência): {"antiNoshowCents": 343000, "antiNoshowCount": 7, "contactedCount": 0, "dismissedCount": 0, "overdueReturnsCents": 0, "overdueReturnsCount": 0, "recovered30dCents": 308000, "recoveredCount": 2, "recoveredTotalCents": 308000, "stalledProposalsCents": 400000, "stalledProposalsCount": 2, "totalAtRiskCents": 743000, "totalItems": 9}
summary (entrega): {"antiNoshowCents": 343000, "antiNoshowCount": 7, "contactedCount": 0, "dismissedCount": 0, "overdueReturnsCents": 0, "overdueReturnsCount": 0, "recovered30dCents": 308000, "recoveredCount": 2, "recoveredTotalCents": 308000, "stalledProposalsCents": 400000, "stalledProposalsCount": 2, "totalAtRiskCents": 743000, "totalItems": 9}
Valores diferentes (filas, histórico, totais) depois de normalizar ids e portas: 0 []
POST /api/admin/whatsapp/recovery-send com a recepção (queueType anti_noshow) e com a gestão numa fila fora das três (queueType detratores):
Referência: {"recepcao": {"http": 403, "code": "FORBIDDEN"}, "gestao_fila_fora": {"http": 400, "code": "INVALID_QUEUE_TYPE"}}
Entrega: {"recepcao": {"http": 403, "code": "FORBIDDEN"}, "gestao_fila_fora": {"http": 400, "code": "INVALID_QUEUE_TYPE"}}
```

### CT84 · CP11 · Aprovado

**Requisito:** As abas Anti-No-Show, Orçamentos Parados, Retornos Vencidos e Histórico e o card Dinheiro em risco mantêm os valores da referência; a única aba a mais é Detratores (NPS), no visual atual.

- **Resultado:** Aprovado
- **História:** H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.
- **Resultado esperado:** As abas Anti-No-Show, Orçamentos Parados, Retornos Vencidos e Histórico e o card Dinheiro em risco mantêm os valores da referência; a única aba a mais é Detratores (NPS), no visual atual.
- **Observado:** Após o desbloqueio (as duas demos sobem juntas às 10:49:37Z com banco novo: entrega na 4340, referência na 4350): as abas Anti-No-Show 24h 7, Orçamentos Parados 2, Retornos Vencidos 0 e Histórico 2 mostram os mesmos itens nas duas versões (Histórico: Mariana Albuquerque +R$ 680,00 e Ricardo Peixoto +R$ 2.400,00); o card Dinheiro em risco agora tem R$ 7.430,00, Faltas a evitar R$ 3.430,00 46%, Orçamentos parados R$ 4.000,00 54% e Retornos atrasados R$ 0,00 0% nas duas, e Recuperado pelo Radar R$ 3.080,00. A única aba a mais é Detratores (NPS) 3, com o indicador Detratores sem contato no card, no visual da página. O subtítulo passa de 'Três filas...' para 'Quatro filas ... e pacientes insatisfeitos na pesquisa NPS.'

**O que foi feito**

1. Abrir a Recuperação nas duas versões; tirar print da página de cada
2. Abrir uma a uma as abas Anti-No-Show, Orçamentos Parados, Retornos Vencidos e Histórico; tirar print de cada
3. Ler o card Dinheiro em risco e os valores; comparar com a referência

**Evidência (texto):** Card Dinheiro em risco, abas e itens de cada aba nas duas versões, e a comparação · [textos/CT84-2.txt](textos/CT84-2.txt)

```
Recuperação (/admin/recuperacao), gestão (demo-login), Chromium 1280 px
Desbloqueio: as duas demos sobem juntas às 10:49:37Z, cada uma com banco novo (PULSO_DB_PATH vazio).
Entrega 9761d5e2 em 127.0.0.1:4340; referência 54512f2 em 127.0.0.1:4350 (git archive, build, node server/index.mjs --demo)

Comparação: {
 "abasEntrega": [
  "Anti-No-Show 24h 7",
  "Orçamentos Parados 2",
  "Retornos Vencidos 0",
  "Detratores (NPS) 3",
  "Histórico 2"
 ],
 "abasRef": [
  "Anti-No-Show 24h 7",
  "Orçamentos Parados 2",
  "Retornos Vencidos 0",
  "Histórico 2"
 ],
 "listasIguais": [
  [
   "Anti-No-Show",
   true
  ],
  [
   "Orçamentos Parados",
   true
  ],
  [
   "Retornos Vencidos",
   false
  ],
  [
   "Histórico",
   true
  ]
 ],
 "pillsEntrega": [
  "Faltas a evitar R$ 3.430,00 46%",
  "Orçamentos parados R$ 4.000,00 54%",
  "Retornos atrasados R$ 0,00 0%",
  "Detratores sem contato 2 de 3 pacientes"
 ],
 "pillsRef": [
  "Faltas a evitar R$ 3.430,00 46%",
  "Orçamentos parados R$ 4.000,00 54%",
  "Retornos atrasados R$ 0,00 0%"
 ]
}

== Entrega: card Dinheiro em risco ==
DINHEIRO EM RISCO AGORA
== Referência: card Dinheiro em risco ==
DINHEIRO EM RISCO AGORA

== Entrega: itens por aba ==
{
 "Anti-No-Show": [
  "Camila Rocha Consulta Clínica Completa · 17/12 às 08:50 · Dra. Camila Duarte R$ 420,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuperado",
  "Beatriz Vasconcelos Bioimpedância + Plano Alimentar · 17/12 às 09:20 · Dra. Helena Vilar R$ 320,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar rec",
  "Felipe Augusto Barros Consulta Clínica Completa · 17/12 às 09:50 · Dr. Rafael Nogueira R$ 420,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recup",
  "Carlos Eduardo Menezes Check-up Executivo + ECG · 17/12 às 14:00 · Dra. Helena Vilar R$ 680,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuper",
  "Camila Rocha Consulta Clínica Completa · 17/12 às 15:30 · Dra. Helena Vilar R$ 420,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuperado",
  "Diego Martins Consulta Cardiológica Preventiva · 18/12 às 09:00 · Dr. Rafael Nogueira R$ 490,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recupe",
  "André Luiz Silveira Check-up Executivo + ECG · 18/12 às 14:30 · Dra. Helena Vilar R$ 680,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuperado"
 ],
 "Orçamentos Parados": [
  "Beatriz Vasconcelos Programa Metabólico & Energia 90 Dias · Visualizou e não aprovou · há 4 dia(s) R$ 2.150,00 Visualizou proposta sem fechar RESGATE DE ORÇAMENTO COM GARANTIA Enviar pelo WhatsApp Copiar script Registrar",
  "Thiago Sampaio Protocolo Longevidade & Performance Executiva · Enviada sem retorno · há 6 dia(s) R$ 1.850,00 Parada há 6 dias RESGATE DE ORÇAMENTO COM GARANTIA Enviar pelo WhatsApp Copiar script Registrar contato Marcar "
 ],
 "Retornos Vencidos": [
  "",
  "Radar de recuperação Quatro filas ordenadas pelo maior retorno imediato: sinal pendente antes da falta, orçamentos parados, retornos vencidos e pacientes insatisfeitos na pesquisa NPS. Recalcular filas O WhatsApp da clínica não está conectado: a mensagem fica na conversa como não enviada até você co"
 ],
 "Histórico": [
  "Mariana Albuquerque · Anti-No-Show 16/12/2026 +R$ 680,00 Recuperado",
  "Ricardo Peixoto · Orçamento parado 06/12/2026 +R$ 2.400,00 Recuperado"
 ]
}
== Referência: itens por aba ==
{
 "Anti-No-Show": [
  "Camila Rocha Consulta Clínica Completa · 17/12 às 08:50 · Dra. Camila Duarte R$ 420,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo What
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (print):** Recuperação na entrega 9761d5e2 a 1280 px · [prints/CT84-entrega-2.png](prints/CT84-entrega-2.png)

![Recuperação na entrega 9761d5e2 a 1280 px](prints/CT84-entrega-2.png)

**Evidência (print):** Aba Anti-No-Show na entrega 9761d5e2 · [prints/CT84-entrega-anti-no-show-2.png](prints/CT84-entrega-anti-no-show-2.png)

![Aba Anti-No-Show na entrega 9761d5e2](prints/CT84-entrega-anti-no-show-2.png)

**Evidência (print):** Aba Orçamentos Parados na entrega 9761d5e2 · [prints/CT84-entrega-orcamentos-parados-2.png](prints/CT84-entrega-orcamentos-parados-2.png)

![Aba Orçamentos Parados na entrega 9761d5e2](prints/CT84-entrega-orcamentos-parados-2.png)

**Evidência (print):** Aba Retornos Vencidos na entrega 9761d5e2 · [prints/CT84-entrega-retornos-vencidos-2.png](prints/CT84-entrega-retornos-vencidos-2.png)

![Aba Retornos Vencidos na entrega 9761d5e2](prints/CT84-entrega-retornos-vencidos-2.png)

**Evidência (print):** Aba Histórico na entrega 9761d5e2 · [prints/CT84-entrega-historico-2.png](prints/CT84-entrega-historico-2.png)

![Aba Histórico na entrega 9761d5e2](prints/CT84-entrega-historico-2.png)

**Evidência (print):** Recuperação na referência 54512f2 a 1280 px · [prints/CT84-referencia-54512f2-2.png](prints/CT84-referencia-54512f2-2.png)

![Recuperação na referência 54512f2 a 1280 px](prints/CT84-referencia-54512f2-2.png)

**Evidência (print):** Aba Anti-No-Show na referência 54512f2 · [prints/CT84-referencia-54512f2-anti-no-show-2.png](prints/CT84-referencia-54512f2-anti-no-show-2.png)

![Aba Anti-No-Show na referência 54512f2](prints/CT84-referencia-54512f2-anti-no-show-2.png)

**Evidência (print):** Aba Orçamentos Parados na referência 54512f2 · [prints/CT84-referencia-54512f2-orcamentos-parados-2.png](prints/CT84-referencia-54512f2-orcamentos-parados-2.png)

![Aba Orçamentos Parados na referência 54512f2](prints/CT84-referencia-54512f2-orcamentos-parados-2.png)

**Evidência (print):** Aba Retornos Vencidos na referência 54512f2 · [prints/CT84-referencia-54512f2-retornos-vencidos-2.png](prints/CT84-referencia-54512f2-retornos-vencidos-2.png)

![Aba Retornos Vencidos na referência 54512f2](prints/CT84-referencia-54512f2-retornos-vencidos-2.png)

**Evidência (print):** Aba Histórico na referência 54512f2 · [prints/CT84-referencia-54512f2-historico-2.png](prints/CT84-referencia-54512f2-historico-2.png)

![Aba Histórico na referência 54512f2](prints/CT84-referencia-54512f2-historico-2.png)

### CT85 · CP12 · Aprovado

**Requisito:** Os blocos acessos, whatsapp, equipe e ia abrem pela âncora e pelo clique, mostram os mesmos campos da referência e salvam o valor mudado.

- **Resultado:** Aprovado
- **História:** H50 · Como gestão, quero que os blocos acessos, whatsapp, equipe e ia de Configurações continuem funcionando como hoje (preservar).
- **Resultado esperado:** Os blocos acessos, whatsapp, equipe e ia abrem pela âncora e pelo clique, mostram os mesmos campos da referência e salvam o valor mudado.
- **Observado:** Suíte: teste CA64 de parte3-tela.mjs em \[OK\] (abre pela âncora, mesmos campos de 54512f2, salva). Na tela, referência (4330) e entrega (4340): os blocos acessos, whatsapp, equipe e ia abrem pela âncora e pelo clique no título; campos de acessos, whatsapp e equipe iguais pela leitura; ia igual pelos prints (Provedor, Chave de API, Modelo, Responder automaticamente, Esperar, Pausa, Limite). A entrega tem um bloco a mais, nps (Pesquisa de satisfação). O salvar de cada bloco foi conferido pela suíte, não repetido na tela.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA64 de scripts/nps-tests/parte3-tela.mjs
2. Abrir os blocos acessos, whatsapp, equipe e ia pela âncora e pelo clique nas duas versões; tirar print de cada
3. Mudar um valor em cada bloco, salvar, recarregar e ler

**Evidência (print):** Referência: bloco acessos pela âncora · [prints/CT64-ref-acessos.png](prints/CT64-ref-acessos.png)

![Referência: bloco acessos pela âncora](prints/CT64-ref-acessos.png)

**Evidência (print):** Referência: bloco whatsapp · [prints/CT64-ref-whatsapp.png](prints/CT64-ref-whatsapp.png)

![Referência: bloco whatsapp](prints/CT64-ref-whatsapp.png)

**Evidência (print):** Referência: bloco equipe · [prints/CT64-ref-equipe.png](prints/CT64-ref-equipe.png)

![Referência: bloco equipe](prints/CT64-ref-equipe.png)

**Evidência (print):** Referência: bloco ia · [prints/CT64-ref-ia.png](prints/CT64-ref-ia.png)

![Referência: bloco ia](prints/CT64-ref-ia.png)

**Evidência (print):** Entrega: bloco acessos pela âncora · [prints/CT64-acessos.png](prints/CT64-acessos.png)

![Entrega: bloco acessos pela âncora](prints/CT64-acessos.png)

**Evidência (print):** Entrega: bloco whatsapp · [prints/CT64-whatsapp.png](prints/CT64-whatsapp.png)

![Entrega: bloco whatsapp](prints/CT64-whatsapp.png)

**Evidência (print):** Entrega: bloco equipe · [prints/CT64-equipe.png](prints/CT64-equipe.png)

![Entrega: bloco equipe](prints/CT64-equipe.png)

**Evidência (print):** Entrega: bloco ia · [prints/CT64-ia.png](prints/CT64-ia.png)

![Entrega: bloco ia](prints/CT64-ia.png)

**Evidência (texto):** Linha da suíte e leituras dos blocos nas duas versões · [textos/CT85.txt](textos/CT85.txt)

```
CT85 · CP12 · 2026-12-17T13:34:40Z
Suíte da Fase 4 (saidas/pulso-express-1.txt, linha 403; comando npm run build && npm test):
  [OK] CA64: os blocos acessos, whatsapp, equipe e ia abrem pela âncora, mostram os mesmos campos de 54512f2 e salvam; a única diferença é o bloco Pesquisa de satisfação (NPS) (11608ms)

Tela Configurações nas duas versões, Chromium 1280x720, sessão demo (cookie em arquivo):
===== referência 54512f2 (4330)
[acessos] pela âncora #acessos: {"aberto":true,"titulo":"Funcionários","campos":["select-one:Cadastro na agenda de Dra. Helena Vilar ","select-one:Timeout de inatividade clínica","checkbox:Exigir 2FA para equipe clínica","select-one:Consultório de qual profissional"],"botoes":["Cadastrar funcionário","Recepção","Enfermagem","Consultório","Gestão","Dados","Toda a clínica","Somente própria carteira (com ","Abrir trilha de auditoria","Recepção","Enfermagem","Consultório"]}
[acessos] fechado e aberto pelo clique no título: aberto=true
[whatsapp] pela âncora #whatsapp: {"aberto":true,"titulo":"WhatsApp da clínica","campos":[],"botoes":["QR Code (WhatsApp Web)\nLê o QR","API oficial da Meta\nNúmero ver","Evolution API\nServidor Evoluti","Z-API\nInstância contratada na ","UAZAPI\nInstância contratada na","WAHA\nServidor WAHA (WhatsApp H","Conectar com QR"]}
[whatsapp] fechado e aberto pelo clique no título: aberto=true
[equipe] pela âncora #equipe: {"aberto":true,"titulo":"Atendimento no WhatsApp","campos":["text:Nome","email:E-mail de login","password:Senha inicial (10+ caracteres)","select-one:Papel","checkbox:Distribuir conversas novas automaticamen","checkbox:Assinar mensagens com o nome de quem res","checkbox:Paciente voltou a escrever: a conversa v","tm-closing:Mensagem de despedida (opcional)"],"botoes":["Adicionar","Criar Recepção, Agendamento, F","Novo setor","Novo agente","Salvar regras"]}
[equipe] fechado e aberto pelo clique no título: aberto=true
[ia] pela âncora #ia: {"aberto":true,"titulo":"Assistente de IA","campos":[],"botoes":[]}
[ia] fechado e aberto pelo clique no título: aberto=true
blocos (details com id) da tela: ["acessos","whatsapp","equipe","ia"]
===== entrega 9761d5e2 (4340)
[acessos] pela âncora #acessos: {"aberto":true,"titulo":"Funcionários","campos":["select-one:Cadastro na agenda de Dra. Helena Vilar ","select-one:Timeout de inatividade clínica","checkbox:Exigir 2FA para equipe clínica","select-one:Consultório de qual profissional"],"botoes":["Cadastrar funcionário","Recepção","Enfermagem","Consultório","Gestão","Dados","Toda a clínica","Somente própria carteira (com ","Abrir trilha de auditoria","Recepção","Enfermagem","Consultório"]}
[acessos] fechado e aberto pelo clique no título: aberto=true
[whatsapp] pela âncora #whatsapp: {"aberto":true,"titulo":"WhatsApp da clínica","campos":[],"botoes":["QR Code (WhatsApp Web)\nLê o QR","API oficial da Meta\nNúmero ver","Evolution API\nServidor Evoluti","Z-API\nInstância contratada na ","UAZAPI\nInstância contratada na","WAHA\nServidor WAHA (WhatsApp H","Conectar com QR"]}
[whatsapp] fechado e aberto pelo clique no título: aberto=true
[equipe] pela âncora #equipe: {"aberto":true,"titulo":"Atendimento no WhatsApp","campos":["text:Nome","email:E-mail de login","password:Senha inicial (10+ caracteres)","select-one:Papel","checkbox:Distribuir conversas novas automaticamen","checkbox:Assinar mensagens com o nome de quem res","checkbox:Paciente voltou a escrever: a conversa v","tm-closing:Mensagem de despedida (opcional)"],"botoes":["Adicionar","Criar Recepção, Agendamento, F","Novo setor","Novo agente","Salvar regras"]}
[equipe] fechado e aberto pelo clique no título: aberto=true
[ia] pela âncora #ia: {"aberto":true,"titulo":"Assistente de IA","campos":["ai-provider:Provedor","ai-key:Chave de API","ai-model:Modelo","checkbox:Responder automaticamente","ai-wait:Esperar o paciente terminar (seg)","ai-pause:Pausa quando a equipe responde (h)","ai-cap:Limite de respostas por dia","ai-instr:Instruções da clínica para a IA","checkbox:Boas-vind
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT86 · CP13 · Reprovado

**Requisito:** Os grupos e todos os itens existentes continuam, na mesma ordem, com Recuperação no grupo Pacientes, para cada acesso; a única diferença é o item novo Satisfação (NPS) para a gestão.

- **Resultado:** Reprovado
- **História:** H34 · Como equipe, quero que o menu lateral mantenha os grupos e itens existentes, com Recuperação no grupo Pacientes (preservar).
- **Resultado esperado:** Os grupos e todos os itens existentes continuam, na mesma ordem, com Recuperação no grupo Pacientes, para cada acesso; a única diferença é o item novo Satisfação (NPS) para a gestão.
- **Observado:** Grupos e itens de 54512f2 continuam na mesma ordem nos quatro acessos, com Recuperação no grupo Pacientes da gestão. A gestão ganha só Satisfação (NPS) no grupo Pacientes; mas a recepção também ganha Detratores (NPS) e Comentários NPS no grupo Pacientes e o profissional (Dr. Rafael Nogueira) ganha Comentários NPS; a enfermagem fica igual. Mesmo problema do CT42 (mesmas capturas).
- **Defeitos:** DF11

**O que foi feito**

1. Para cada acesso e cada versão, abrir o menu lateral; tirar print
2. Listar grupos (operacao, pacientes, faturamento, crescimento, sistema) e itens, na ordem
3. Comparar as listas e conferir Recuperação no grupo Pacientes

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT86.txt](textos/CT86.txt)

```
# CT86 (CP13) · menu lateral por acesso nas duas versões
Menu lateral no Chromium a 1280 px, demo da referência 54512f2 na porta 4330 e da entrega 9761d5e2 na 4320; login por /admin?demo (gestão) e /admin?demo=<recepcao|enfermagem|medico>, conferido por GET /api/auth/me.
Commit testado: 9761d5e2a3ca774b9ce18424867704484ce5d775. Script: /tmp/factor/menu6.mjs (lista .fx-nav .fx-nav-group, na ordem).

gestao:
  referência: OPERAÇÃO: Raio-X do Dia, Atendimentos, Agenda Blindada, Conversas | PACIENTES: Pacientes, CRM Kanban, Recuperação | CAIXA & SUS: Financeiro & Pix, Serviços, Contratos, Relatórios, Radar SUS, BPA automático | CRESCIMENTO: Estúdio do Site, Agência & API, Pedágio | SISTEMA: Meu perfil, IA da clínica, Configurações
  entrega:    OPERAÇÃO: Raio-X do Dia, Atendimentos, Agenda Blindada, Conversas | PACIENTES: Pacientes, CRM Kanban, Recuperação, Satisfação (NPS) | CAIXA & SUS: Financeiro & Pix, Serviços, Contratos, Relatórios, Radar SUS, BPA automático | CRESCIMENTO: Estúdio do Site, Agência & API, Pedágio | SISTEMA: Meu perfil, IA da clínica, Configurações
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_admin","name":"Dra. Helena Vilar Teste","emai
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_admin","name":"Dra. Helena Vilar","email":"ad
recepcao:
  referência: (sem rótulo): Atendimentos, Agenda Blindada, Conversas | (sem rótulo): Pacientes, CRM Kanban | (sem rótulo): Contratos | (sem rótulo): Meu perfil
  entrega:    (sem rótulo): Atendimentos, Agenda Blindada, Conversas | (sem rótulo): Pacientes, CRM Kanban, Detratores (NPS), Comentários NPS | (sem rótulo): Contratos | (sem rótulo): Meu perfil
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_recepcao","name":"Rita Souza","email":"r
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_recepcao","name":"Rita Souza","email":"r
enfermagem:
  referência: (sem rótulo): Atendimentos, Agenda do dia | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  entrega:    (sem rótulo): Atendimentos, Agenda do dia | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_enfermagem","name":"Enf. Lia Martins","e
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_enfermagem","name":"Enf. Lia Martins","e
medico:
  referência: (sem rótulo): Atendimentos, Minha agenda | (sem rótulo): Pacientes, Consulta SUS | (sem rótulo): Meu perfil
  entrega:    (sem rótulo): Atendimentos, Minha agenda | (sem rótulo): Pacientes, Consulta SUS, Comentários NPS | (sem rótulo): Meu perfil
  /api/auth/me ref: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_medico","name":"Dr. Rafael Nogueira","em
  /api/auth/me entrega: 200 {"authenticated":true,"locked":false,"lockedAt":null,"user":{"id":"usr_demo_medico","name":"Dr. Rafael Nogueira","em

Diferenças (entrega menos referência): gestão + Satisfação (NPS) no grupo Pacientes; recepção + Detratores (NPS) e + Comentários NPS no grupo Pacientes; enfermagem nenhuma; profissional (medico) + Comentários NPS.
```

**Evidência (print):** Menu lateral (ref, gestao) a 1280 px · [prints/CT42-ref-gestao.png](prints/CT42-ref-gestao.png)

![Menu lateral (ref, gestao) a 1280 px](prints/CT42-ref-gestao.png)

**Evidência (print):** Menu lateral (entrega, gestao) a 1280 px · [prints/CT42-entrega-gestao.png](prints/CT42-entrega-gestao.png)

![Menu lateral (entrega, gestao) a 1280 px](prints/CT42-entrega-gestao.png)

**Evidência (print):** Menu lateral (ref, recepcao) a 1280 px · [prints/CT42-ref-recepcao.png](prints/CT42-ref-recepcao.png)

![Menu lateral (ref, recepcao) a 1280 px](prints/CT42-ref-recepcao.png)

**Evidência (print):** Menu lateral (entrega, recepcao) a 1280 px · [prints/CT42-entrega-recepcao.png](prints/CT42-entrega-recepcao.png)

![Menu lateral (entrega, recepcao) a 1280 px](prints/CT42-entrega-recepcao.png)

**Evidência (print):** Menu lateral (ref, enfermagem) a 1280 px · [prints/CT42-ref-enfermagem.png](prints/CT42-ref-enfermagem.png)

![Menu lateral (ref, enfermagem) a 1280 px](prints/CT42-ref-enfermagem.png)

**Evidência (print):** Menu lateral (entrega, enfermagem) a 1280 px · [prints/CT42-entrega-enfermagem.png](prints/CT42-entrega-enfermagem.png)

![Menu lateral (entrega, enfermagem) a 1280 px](prints/CT42-entrega-enfermagem.png)

**Evidência (print):** Menu lateral (ref, medico) a 1280 px · [prints/CT42-ref-medico.png](prints/CT42-ref-medico.png)

![Menu lateral (ref, medico) a 1280 px](prints/CT42-ref-medico.png)

**Evidência (print):** Menu lateral (entrega, medico) a 1280 px · [prints/CT42-entrega-medico.png](prints/CT42-entrega-medico.png)

![Menu lateral (entrega, medico) a 1280 px](prints/CT42-entrega-medico.png)

### CT87 · CP14 · Aprovado

**Requisito:** A clínica antiga sobe com o esquema novo sem perder dados, com o NPS desligado, e as tabelas existentes por clínica seguem iguais.

- **Resultado:** Aprovado
- **Resultado esperado:** A clínica antiga sobe com o esquema novo sem perder dados, com o NPS desligado, e as tabelas existentes por clínica seguem iguais.
- **Observado:** Banco criado pela referência 54512f2 (42 tabelas; clinics 2, users 1, patients 20, appointments 42; nenhuma tabela nps\_\*) subiu na entrega 9761d5e2 na porta 4340 sem erro no log. As 42 tabelas da referência ficaram com as mesmas contagens e a mesma amostra; users ganhou só a coluna phone; a entrega criou nps\_detractor\_events, nps\_detractors, nps\_responses, nps\_settings e nps\_surveys. nps\_settings das duas clínicas (cli\_helena, cli\_odontoprime) com ativo 0, 120 min, 90 dias, 7 dias, gestao\_e\_profissional.

**O que foi feito**

1. Copiar as tabelas existentes da clínica (contagem de linhas e uma amostra de cada) antes de subir a entrega
2. Subir a entrega (npm run demo) sobre o mesmo banco e ler o log de migração
3. Comparar contagens e amostras das tabelas existentes e ler a configuração do NPS da clínica

**Evidência (texto):** Contagens e amostras das 42 tabelas antes e depois de subir a entrega sobre o banco da referência, log da subida e nps\_settings · [textos/CT87.txt](textos/CT87.txt)

```
CT87 · CP14 · clínica criada pela referência sobe na entrega sem perder dados
Data: 2026-12-17T13:24:17Z
Referência: commit 54512f25599871764be62deff2956544be70455b (git archive em /tmp/ref), npm run build, PORT=4330 PULSO_DB_PATH=/tmp/ref-db/pulso.sqlite node server/index.mjs --demo; POST /api/auth/demo-login -> 200 (grava a clínica demo e o dia demo)
Entrega: commit 9761d5e2a3ca774b9ce18424867704484ce5d775 (/root/repos/pulso-express)

$ python3 ct87.py /tmp/ref-db/pulso.sqlite /tmp/ct87/pulso.sqlite /tmp/ct87/antes.json copia   # cópia (sqlite backup) do banco da referência + contagem e amostra de cada tabela
42 tabelas; linhas: {'clinics': 2, 'users': 1, 'patients': 20, 'appointments': 42} ; tabelas nps_*: []

$ PORT=4340 PULSO_DB_PATH=/tmp/ct87/pulso.sqlite PULSO_DEMO_NPS=0 node server/index.mjs --demo   # entrega sobre o banco da referência (sem dados de exemplo do NPS)
(node:14749) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
Pulso rodando em http://127.0.0.1:4340

$ python3 ct87.py /tmp/ct87/antes.json /tmp/ct87/pulso.sqlite x compara
tabelas da referencia: 42; iguais: 42; diferentes: []
tabelas novas na entrega: ['nps_detractor_events', 'nps_detractors', 'nps_responses', 'nps_settings', 'nps_surveys']
ai_usage: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
anexos: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
api_keys: linhas antes=1 depois=1 amostra=igual colunas_novas=[] -> igual
appointments: linhas antes=42 depois=42 amostra=igual colunas_novas=[] -> igual
audit_log: linhas antes=1 depois=1 amostra=igual colunas_novas=[] -> igual
bpa_contratos: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
bpa_fora: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
bpa_regras: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
bpa_remessas: linhas antes=0 depois=0 amostra=igual colunas_novas=['contract_id'] -> igual
break_glass_access: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
clinic_ai: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
clinic_members: linhas antes=2 depois=2 amostra=igual colunas_novas=[] -> igual
clinical_documents: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
clinical_notes: linhas antes=4 depois=4 amostra=igual colunas_novas=[] -> igual
clinics: linhas antes=2 depois=2 amostra=igual colunas_novas=[] -> igual
contracts: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
exames: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
patient_allergies: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
patient_consents: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
patient_medications: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
patient_problems: linhas antes=8 depois=8 amostra=igual colunas_novas=[] -> igual
patients: linhas antes=20 depois=20 amostra=igual colunas_novas=[] -> igual
professionals: linhas antes=5 depois=5 amostra=igual colunas_novas=[] -> igual
proposals: linhas antes=4 depois=4 amostra=igual colunas_novas=[] -> igual
pulso_config: linhas antes=1 depois=1 amostra=igual colunas_novas=[] -> igual
recepcao_tarefas: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
recovery_actions: linhas antes=2 depois=2 amostra=igual colunas_novas=[] -> igual
services: linhas antes=11 depois=11 amostra=igual colunas_novas=[] -> igual
sessions: linhas antes=1 depois=1 amostra=igual colunas_novas=[] -> igual
transactions: linhas antes=505 depois=505 amostra=igual colunas_novas=[] -> igual
user_certificates: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
users: linhas antes=1 depois=1 amostra=igual colunas_novas=['phone'] -> igual
wa_agent_status: linhas antes=0 depois=0 amostra=igual colunas_novas=[] -> igual
wa_ai_agents: linhas antes=0 depois=0 amostra=igual colunas_nova
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT88 · CP15 · Aprovado

**Requisito:** Os 57 testes da linha de base continuam em \[OK\]; as únicas falhas são as 8 de DATASUS/SUS por falta de sus.sqlite; a varredura do NPS não roda em createApp dos testes.

- **Resultado:** Aprovado
- **Resultado esperado:** Os 57 testes da linha de base continuam em \[OK\]; as únicas falhas são as 8 de DATASUS/SUS por falta de sus.sqlite; a varredura do NPS não roda em createApp dos testes.
- **Observado:** A referência 54512f2 deu 57 \[OK\] e 8 \[FAIL\]; os 57 testes \[OK\] dela estão em \[OK\] na entrega (201 \[OK\]), e as 8 \[FAIL\] da entrega são as mesmas 8 de DATASUS/SUS da referência. Em server/index.mjs, iniciarVarreduraNps só é chamada no bloco isDirectRun, depois de app.listen; createApp não inicia a varredura.

**O que foi feito**

1. Ler o resumo \[OK\]/\[FAIL\] da suite (o código de saída do npm test é 0 mesmo com falhas e não vale)
2. Conferir as 57 linhas \[OK\] da referência e listar os \[FAIL\]
3. Ler em createApp dos testes que a varredura do NPS não roda (nenhum envio de pesquisa sem a chamada explícita)

**Evidência (texto):** Contagens \[OK\]/\[FAIL\] das duas versões, falhas literais e trecho de server/index.mjs · [textos/CT88.txt](textos/CT88.txt)

```
# CT88 (CP15) · suíte anterior e varredura fora dos testes
Entrega: saidas/pulso-express-1.txt (Fase 4, lote 1). Cabeçalho:
  $ npm run build && npm test
  repositorio: pulso-express (https://github.com/FactorOS/pulso-express)
  branch: factor/pulso-nps-01-202612170413
  commit: 9761d5e2a3ca774b9ce18424867704484ce5d775
  executado_em: 2026-12-17T08:59:04Z
Referência 54512f2: cd /tmp/ref && npm test > /tmp/factor/ref-test.txt (rodado nesta passada, 2026-12-17, sem sus.sqlite)
Contagens: referência 57 [OK] e 8 [FAIL]; entrega 201 [OK] e 8 [FAIL] (o código de saída do npm test não vale)
Testes [OK] da referência que não estão em [OK] na entrega: 0 []
[FAIL] da entrega iguais aos da referência: True
[FAIL] da entrega (literal, até 160 caracteres):
  [FAIL] DATASUS: base sus.sqlite indexada com SIGTAP, CID-10, CBOs e 5.722 municipios IBGE: Base sus.sqlite precisa estar indexada
  [FAIL] DATASUS Diff: compara 202610 -> 202611 retornando novos, revogados, reajustes e regras: Expected values to be strictly equal:
  [FAIL] DATASUS: serviço/classificação (S_PASRV) exigido pelo procedimento segura a glosa: Cannot read properties of undefined (reading 'competencia')
  [FAIL] DATASUS Validador Anti-Glosa & Simulador de Edital de Prefeitura: Busca SIGTAP deveria retornar consultas
  [FAIL] Demo por função: recepção, enfermagem e médico entram com o acesso certo; dia demo, problemas e perfil: Expected values to be strictly equal:
  [FAIL] Radar SUS da clínica: preço SUS de cada serviço, código que saiu da tabela, preço que caiu, contrato × tabela, selo do menu, só a gestão: Provided value cannot 
  [FAIL] Fase 3 (SUS): CIAP-2 na evolução e exportação BPA-I com pendências/prontos, auditada: {"error":"Não foi possível verificar as regras SIGTAP/CBO agora. Tente nov
  [FAIL] Bloco 6 (P2 Demográfico APS/SUS): endereço estruturado, raça/cor, nacionalidade, responsável legal integrados a Receita Controlada e BPA-I: {"error":"Não foi po

Varredura do NPS em createApp (server/index.mjs, grep):
  8:import { configurarNps, iniciarVarreduraNps } from "./nps-envio.mjs";
  252:const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  253:if (isDirectRun) {
  276:    iniciarVarreduraNps(db, wa);
iniciarVarreduraNps só é chamada dentro de if (isDirectRun) { ... app.listen(...) }: createApp, usado pelos testes, não a inicia.
Nesta passada, h6.mjs subiu createApp da entrega com banco :memory: e a varredura só rodou pela chamada explícita varrerEnvios (retorno processadas 0).
```

**Evidência (texto):** Saída de npm test na referência 54512f2 (57 \[OK\], 8 \[FAIL\]) · [textos/CT88-referencia.txt](textos/CT88-referencia.txt)

```
$ cd /tmp/ref && npm test   # referência 54512f2 (git archive), 2026-12-17

> pulso@1.0.0 test
> node scripts/run-tests.mjs


=== PULSO â€” SUITE DE TESTES AUTOMATIZADOS ===

  [OK] NEWS2: limites da tabela, Escala 2, oxigênio suplementar e dados incompletos (1ms)
(node:30150) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
  [OK] Pix EMVCo: gera payload valido, CRC16 confere e QR Code PNG DataURL e gerado (35ms)
  [OK] ICS RFC 5545: gera evento VCALENDAR valido com resumo e horarios (1ms)
  [FAIL] DATASUS: base sus.sqlite indexada com SIGTAP, CID-10, CBOs e 5.722 municipios IBGE: Base sus.sqlite precisa estar indexada

false !== true

  [FAIL] DATASUS Diff: compara 202610 -> 202611 retornando novos, revogados, reajustes e regras: Expected values to be strictly equal:
+ actual - expected

+ null
- undefined

  [FAIL] DATASUS: serviço/classificação (S_PASRV) exigido pelo procedimento segura a glosa: Cannot read properties of undefined (reading 'competencia')
  [FAIL] DATASUS Validador Anti-Glosa & Simulador de Edital de Prefeitura: Busca SIGTAP deveria retornar consultas
  [OK] Parser DBF nativo: valida leitura de arquivo DBF dBase III sintetico (0ms)
  [OK] Auth: bloqueia /api/admin sem sessao (401) e autentica via demo-login com HttpOnly (55ms)
  [FAIL] Demo por função: recepção, enfermagem e médico entram com o acesso certo; dia demo, problemas e perfil: Expected values to be strictly equal:

404 !== 200

  [OK] Recepção recebe: gera Pix da consulta (QR + copia e cola), confirma, recebe em dinheiro e fecha o caixa do dia (93ms)
  [OK] Fluxo E2E completo: Agendamento Publico -> Double-Booking 409 -> Confirmacao -> Triagem -> ICS -> Proposta -> Pix -> Metricas do Raio-X (96ms)
  [OK] Isolamento Multi-Clinica: clonar clinica B nao vaza pacientes da clinica A (8ms)
  [OK] API v1: cria chave pls_live_, autentica via Bearer e executa endpoints v1 (24ms)
  [OK] Seguranca: usuario de outra clinica NAO acessa, lista, clona nem apaga a clinica A (667ms)
  [OK] Seguranca: CSRF de outro site e bloqueado, mesma origem passa (4ms)
  [OK] Seguranca: forca bruta trava a conta e X-Forwarded-For forjado nao burla o limite (3762ms)
  [OK] Seguranca: senha antiga e re-hasheada (scrypt2 N=2^17) e cookie e HttpOnly+SameSite=Strict (721ms)
  [OK] Seguranca: headers (CSP, nosniff, frame) e trocar senha derruba as outras sessoes (1346ms)
  [OK] Seguranca: em producao o login demo some e a conta de senha publica e desativada (686ms)
  [OK] WhatsApp: credenciais criptografadas no banco e segredo nunca volta para a tela (685ms)
  [OK] WhatsApp: webhook exige token/assinatura, aceita Meta e gateways, ignora grupo e repeticao (32ms)
  [OK] WhatsApp: outra clinica nao le conversas nem injeta mensagem com o proprio token (364ms)
  [OK] WhatsApp: envio via gateway (WAHA), falha fica registrada e Pix sai com copia e cola valido (32ms)
  [OK] IA: responde sozinha com dados da clinica, respeita regras de saude, passa para a equipe e pausa quando humano assume (321ms)
  [OK] IA: intruso nao le nem troca a configuracao de IA de outra clinica (371ms)
  [OK] IA (Claude 5.x): boas-vindas antes da IA nao vira prefill, max_tokens com folga, data no prompt, falha vai para a equipe (52ms)
  [OK] Multiatendimento: equipe, setores, distribuicao, assumir, transferir, nota interna, finalizar e reabrir (2175ms)
  [OK] Fase 3 ICP-Brasil/Selo: gera selo SHA-256 de documento A4 e verifica publicamente sem vazar PII (12ms)
  [OK] Fase 2 Einstein: exame crítico com read-back (oculto à recepção) e trilha de override CDS na prescrição (10ms)
  [OK] Fase 1 P0: imutabilidade + adendo CFM, consentimento triagem backend, sexo/CNS e auditoria /fila (35ms)
  [OK] Especialidades: guarda Odontologia, Cardiologia e Fisioterapia no prontuário (8ms)
  [OK] Prontuario: evolucao guarda o mapa do corpo e a receita (campo drug do painel) (12ms)
  [OK] Equipes (PEC): recepcao -> escuta -> m
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT89 · CP16 · Aprovado

**Requisito:** O envio pelo gateway, a Recuperação pelo WhatsApp, as conversas e o webhook do WhatsApp se comportam como na referência, sem serem alterados pelo envio da pesquisa.

- **Resultado:** Aprovado
- **Resultado esperado:** O envio pelo gateway, a Recuperação pelo WhatsApp, as conversas e o webhook do WhatsApp se comportam como na referência, sem serem alterados pelo envio da pesquisa.
- **Observado:** Nas duas versões, com o gateway Evolution falso, recovery-send devolveu 201 com os mesmos 31 caminhos e o gateway recebeu um POST /message/sendText/teste com {number 5511955556004, text 'Olá, podemos remarcar?'}; a entrada pelo webhook devolveu 200 {ok: true, received: 1} e a conversa ficou com evento, a saída 'sent' e a entrada 'received'. Na entrega, a varredura do NPS rodou (0 processadas) e o envio e a entrada seguintes repetiram o mesmo comportamento.

**O que foi feito**

1. Nas duas versões, enviar uma mensagem pela Recuperação (recovery-send) e gravar o que o gateway recebeu
2. Enviar uma mensagem de entrada ao webhook do WhatsApp e ler as conversas gravadas
3. Na entrega, rodar a varredura de envios do NPS e conferir que o gateway, as conversas e o webhook não mudaram de comportamento

**Evidência (texto):** Comando, commit, trecho literal da saída e chamadas/respostas desta passada · [textos/CT89.txt](textos/CT89.txt)

```
# CT89 (CP16) · gateway, Recuperação pelo WhatsApp, conversas e webhook
Commit testado: 9761d5e2a3ca774b9ce18424867704484ce5d775; referência 54512f2 (/tmp/ref)

## Passos que o teste não cobre: /tmp/factor/h6.mjs (node, PULSO_DEMO=1), cada versão com createApp e banco :memory: semeado pela demo
Referência: /tmp/ref (git archive 54512f2; cmp de server/index.mjs com git show 54512f2 igual). Entrega: /root/repos/pulso-express (9761d5e2).
Gateway Evolution falso: receptor HTTP local; PUT /api/admin/whatsapp/config {provider: evolution, fields: {url, instancia: teste, apiKey: chave-teste}} e POST /api/admin/whatsapp/provider {provider: evolution}.
Passos: recovery-send (anti_noshow) para Paciente Radar L6; entrada no POST /api/public/whatsapp/cli_helena/webhook?token=<webhook_token> (formato Cloud API, texto 'Oi, quero remarcar'); leitura de wa_messages do contato; na entrega, varrerEnvios(db, wa) do NPS e repetição do envio e da entrada.
Referência:
{
 "config": 200,
 "provider": 200,
 "recovery_send_1": {
  "http": 201,
  "campos": [
   "action.appointmentId:null",
   "action.channel:string",
   "action.clinicId:string",
   "action.createdAt:string",
   "action.id:string",
   "action.notes:string",
   "action.patientId:string",
   "action.patientName:string",
   "action.patientPhone:string",
   "action.potentialCents:number",
   "action.proposalId:null",
   "action.queueType:string",
   "action.recoveredCents:number",
   "action.resolvedAt:null",
   "action.scriptUsed:string",
   "action.status:string",
   "conversationId:string",
   "message.agentName:null",
   "message.ai:boolean",
   "message.author:string",
   "message.body:string",
   "message.createdAt:string",
   "message.direction:string",
   "message.error:null",
   "message.eventKind:null",
   "message.fromPhone:boolean",
   "message.id:string",
   "message.media:null",
   "message.pix:null",
   "message.rule:null",
   "message.status:string"
  ],
  "gateway": [
   {
    "metodo": "POST",
    "url": "/message/sendText/teste",
    "corpo": {
     "number": "5511955556004",
     "text": "Olá, podemos remarcar?"
    }
   }
  ]
 },
 "entrada_1": {
  "http": 200,
  "corpo": {
   "ok": true,
   "received": 1
  }
 },
 "conversa_1": [
  {
   "direction": "event",
   "body": "Dra. assumiu ao responder",
   "status": "sent",
   "author": ""
  },
  {
   "direction": "out",
   "body": "Olá, podemos remarcar?",
   "status": "sent",
   "author": "Dra. Helena Vilar"
  },
  {
   "direction": "in",
   "body": "Oi, quero remarcar",
   "status": "received",
   "author": ""
  }
 ],
 "gateway_total": 1
}
Entrega:
{
 "config": 200,
 "provider": 200,
 "recovery_send_1": {
  "http": 201,
  "campos": [
   "action.appointmentId:null",
   "action.channel:string",
   "action.clinicId:string",
   "action.createdAt:string",
   "action.id:string",
   "action.notes:string",
   "action.patientId:string",
   "action.patientName:string",
   "action.patientPhone:string",
   "action.potentialCents:number",
   "action.proposalId:null",
   "action.queueType:string",
   "action.recoveredCents:number",
   "action.resolvedAt:null",
   "action.scriptUsed:string",
   "action.status:string",
   "conversationId:string",
   "message.agentName:null",
   "message.ai:boolean",
   "message.author:string",
   "message.body:string",
   "message.createdAt:string",
   "message.direction:string",
   "message.error:null",
   "message.eventKind:null",
   "message.fromPhone:boolean",
   "message.id:string",
   "message.media:null",
   "message.pix:null",
   "message.rule:null",
   "message.status:string"
  ],
  "gateway": [
   {
    "metodo": "POST",
    "url": "/message/sendText/teste",
    "corpo": {
     "number": "5511955556004",
     "text": "Olá, podemos remarcar?"
    }
   }
  ]
 },
 "entrada_1": {
  "http": 200,
  "corpo": {
   "ok": true,
   "received": 1
  }
 },
 "conversa_1": [
  {
   "direction": "event",
   "body": "Dra. assumiu ao responder",
   "status": "sent",
   "author": ""
  },
  {
   "direction": "out",
   
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

## Defeitos

- **DF1** · severidade Média · Encerrado · caso CT67: 92 dos 144 testes novos em \[OK\] não trazem no nome a regra do PRD₀ que cobrem (sem a marca \[PRD₀ R\<n\>\]); por exemplo, «CA1 (NPS): consulta marcada como realizada às 10:00 por POST /status tem exatamente uma pesquisa agendada para 12:00 do mesmo dia», «CA8 (NPS): às 12:00 a varredura envia…» e «CA14: com duas pesquisas agendadas para daqui a 2 h, a gestão desliga e salva…» não têm código R\<n\> nenhum. As 19 regras têm ao menos uma linha \[OK\] com \[PRD₀ R\<n\>\] e nenhum teste novo está em \[FAIL\] (textos/CT67.txt).
- **DF2** · severidade Alta · Encerrado · caso CT15: Na pesquisa do paciente (T2-S05), o texto do rodapé 'Sua resposta vai só para a clínica. Este link vale para uma resposta e expira em 7 dias.' tem cor computada rgb(76, 86, 107) (#4c566b), e não #7a8396 (rgb(122, 131, 150)) como escreve a Especificação de tela. A diferença é de 45 a 46 por canal, acima da tolerância de 8 (textos/CT15-estilo.json, rodape.color).
- **DF3** · severidade Alta · Verificado · caso CT30: No painel Satisfação (NPS) a 1280 px, os filtros à direita do título ficam deslocados para a esquerda, além da tolerância de 4 px: Período x 892 a 1038 (Especificação: 916 a 1056), Profissional x 1046 a 1156 (1067 a 1170), Serviço x 1164 a 1252 (1181 a 1262). O título começa em x 280 (Especificação: 272). O item Satisfação (NPS) do menu está em y 550 a 588 (Especificação: y 248 a 288), com mais grupos do menu acima dele (textos/CT30-estilo.json; prints/CT30.png ao lado de prints/material-T1.png).
- **DF4** · severidade Alta · Verificado · caso CT30: Na faixa de cards do painel Satisfação (NPS) a 1280 px, os três cards vão de y 105 a 271 (Especificação: y 108 a 262, 9 px a mais embaixo) e o card Taxa de resposta vai de x 1020 a 1252 (Especificação: x 1027 a 1263), fora da tolerância de 4 px (textos/CT30-estilo.json; prints/CT30.png ao lado de prints/material-T1.png).
- **DF5** · severidade Alta · Verificado · caso CT30: No card Comentários recentes do painel Satisfação (NPS), as linhas de comentário não têm divisória entre elas: border-bottom computado 0px, onde a Especificação pede 1 px #edf0f5 entre as linhas (textos/CT30-estilo.json; prints/CT30-comentarios.png ao lado de prints/material-T1.png).
- **DF6** · severidade Alta · Em correção · caso CT39: Em Comentários recentes, a linha da nota 3 mostra 3, “Esperei muito”, Maria S. · Consulta · 10/12, 12:00 e o selo Detrator: a data aparece como 10/12, 12:00, sem o ano 2026 que o resultado esperado escreve (10/12/2026). Os filtros mostram Todos 10, Detratores 1 e Com comentário 4 (prints/CT39-todos.png, prints/CT39-detratores.png, prints/CT39-com-comentario.png). O critério admite duas leituras (registradas na execução).
- **DF7** · severidade Média · Em correção · caso CT43: No Raio-X do Dia, o atalho Ver na Recuperação do card Satisfação do mês abre /admin/radar?aba=detratores com a aba Anti-No-Show 24h selecionada e a lista Anti-No-Show; a aba Detratores (NPS) não fica aberta (prints/CT43-ver-recuperacao.png). O atalho Abrir painel NPS abre /admin/nps.
- **DF8** · severidade Alta · Em correção · caso CT47: Na Recuperação (gestão, 1280 px), o indicador Detratores sem contato aparece como quarta linha empilhada do card Dinheiro em risco agora, com 516 x 54 px em x 301 a 817, y 506 a 560; no Material M8 os quatro indicadores ficam lado a lado e o de detratores é um bloco de 137 x 74 px em x 717 a 853, y 218 a 291. Fundo #fff3ea, número 1 de 1 pacientes em #b5470c e texto conferem (prints/CT47.png, prints/material-T5.png, textos/CT47-complemento.json). O critério admite duas leituras (registradas na execução).
- **DF9** · severidade Alta · Verificado · caso CT82: Com as duas demos subidas juntas e banco novo (entrega 9761d5e2 na 4340, referência 54512f2 na 4350), o Raio-X do Dia da entrega mostra Caixa garantido hoje R$ 5.810,00 de R$ 8.070,00 previstos e 34.9% com sinal Pix (referência: R$ 5.570,00 de R$ 7.830,00 e 71%); Série real do caixa R$ 20.020,00 confirmado (14d) e No-show evitado (34.9% Pix) (referência: R$ 15.430,00 e 71% Pix); 17/12 R$ 5.810,00 19 consulta(s) contra R$ 5.570,00 18 consulta(s); a Agenda de hoje tem 19 horários, com 02:49 Marcos Vinícius Prado, Retorno de Exames &amp; Ajustes, Concluída, que a referência não tem (18 horários). Os cinco chips existentes (Todas 12, Sinal Pix 6, Recepção 4, Orçamentos 2, Retornos 0), o getComputedStyle dos 14 seletores, Dinheiro em risco R$ 7.430,00 e Falta evitada R$ 2.766,40 são iguais (textos/CT82-2.txt, prints/CT82-entrega-2.png, prints/CT82-referencia-54512f2-2.png).
- **DF10** · severidade Alta · Em correção · caso CT78: Com Telefone abc, a tela mostra 'Perfil salvo.' e nenhuma mensagem INVALID\_PHONE; o campo Telefone fica vazio e, depois de recarregar, o telefone salvo antes (11912345678) não aparece mais. Nome, e-mail, especialidade, registro e consultório continuam preenchidos. PUT /api/admin/me/perfil com phone 'abc' responde 200 com phone vazio (prints/CT78-invalido.png, textos/CT78.txt).
- **DF11** · severidade Alta · Em correção · caso CT42: Grupos e itens de 54512f2 continuam na mesma ordem nos quatro acessos, e a gestão ganha só Satisfação (NPS) no grupo Pacientes. Mas a recepção (Rita Souza) também ganha Detratores (NPS) e Comentários NPS no grupo Pacientes (referência: Pacientes, CRM Kanban; entrega: Pacientes, CRM Kanban, Detratores (NPS), Comentários NPS) e o profissional (Dr. Rafael Nogueira) ganha Comentários NPS; a enfermagem fica igual (textos/CT42.txt; prints/CT42-ref-recepcao.png e prints/CT42-entrega-recepcao.png; prints/CT42-ref-medico.png e prints/CT42-entrega-medico.png). O critério admite duas leituras (registradas na execução).

## Aceite do PM

- **Resultado:** Rejeitado
- **Avaliador:** Italo, PM da iniciativa (decisão tomada pelo assistente Claude, por delegação do Italo)
- **Data:** 2026-12-17
- **Observações:** Rejeitado: devolvidos à Fase 4 DF6, DF7, DF8, DF10, DF11 e DF13. DF2, DF12 e DF14 não são defeito; DF1 fora desta entrega.

---

_Gerado por gera\_evidencias.py 1.2.0 a partir de resultados.json (resultados-verificacao@1). Não editar à mão: corrija o resultados.json e gere de novo._
