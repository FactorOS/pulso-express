# Evidências da verificação · PULSO-NPS-01

Rodada 2 (reteste) · pasta reteste-1

## Resumo

- **Data:** 2026-12-17
- **Iniciativa:** PULSO-NPS-01 (PULSO-NPS-01)
- **Casos executados:** 21
- **Aprovados:** 18
- **Reprovados:** 1
- **Bloqueados:** 2
- **Defeitos:** 7 (0 em aberto)
- **Aceite do PM:** Aceito com ressalvas

**Critério de aprovação:** Todos os casos de aceite aprovados e nenhum Defeito aberto de severidade média, alta ou crítica.

| Tipo | Total | Aprovados | Reprovados | Bloqueados |
|---|---:|---:|---:|---:|
| Critérios de aceite | 5 | 4 | 1 | 0 |
| Regressão | 16 | 14 | 0 | 2 |

**Versão testada**

| Repositório | Branch | Commit | PR |
|---|---|---|---|
| pulso-express | factor/pulso-nps-01-202612170413 | `7f1eff0985ce7cf8613b0794998c722977d5ffb3` | #1 |

## Critérios de aceite

### CT39 · CA39 · Aprovado

**Requisito:** Todos lista as 10 respostas; Detratores lista só a de nota 3; Com comentário lista as 4 com comentário; a de nota 3 mostra nota 3, "Esperei muito", Maria S., Consulta e 10/12/2026.

- **Resultado:** Aprovado
- **História:** H30 · Como gestão, quero ler os comentários recentes com os filtros Todos, Detratores e Com comentário, com nota, texto, nome abreviado, serviço e data.
- **Resultado esperado:** Todos lista as 10 respostas; Detratores lista só a de nota 3; Com comentário lista as 4 com comentário; a de nota 3 mostra nota 3, "Esperei muito", Maria S., Consulta e 10/12/2026.
- **Observado:** Testes \[OK\] na suíte: DF6 (CT39, CA39) e os dois CA39 (NPS). No Chromium a 1280 px, painel Satisfação (NPS) da clínica de teste (assistente de configuração inicial concluído por POST /api/admin/primeiro-acesso/concluir, 200), período 30 dias: pílulas Todos 10, Detratores 1, Com comentário 4; Todos lista 10 respostas, Detratores só a de nota 3, Com comentário as 4 com comentário. A linha da nota 3 mostra 3, “Esperei muito”, Maria S. · Consulta · 10/12/2026, 12:00 e o selo Detrator: a data aparece com o ano (DF6 não se repete).
- **Defeitos:** DF6

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento
2. Localizar os dois testes «CA39 (NPS)…» de scripts/nps-tests/parte-4-painel.mjs (Carregar mais com cursor; filtros Todos, Detratores e Com comentário)
3. Aplicar, um de cada vez, os filtros Todos, Detratores e Com comentário nos comentários recentes; tirar print de cada
4. Ler a lista de cada filtro e o item de nota 3

**Evidência (print):** Comentários recentes, filtro Todos (10) · [prints/CT39-todos.png](prints/CT39-todos.png)

![Comentários recentes, filtro Todos (10)](prints/CT39-todos.png)

**Evidência (print):** Filtro Detratores: só a nota 3 com 10/12/2026, 12:00 · [prints/CT39-detratores.png](prints/CT39-detratores.png)

![Filtro Detratores: só a nota 3 com 10/12/2026, 12:00](prints/CT39-detratores.png)

**Evidência (print):** Filtro Com comentário (4) · [prints/CT39-com-comentario.png](prints/CT39-com-comentario.png)

![Filtro Com comentário (4)](prints/CT39-com-comentario.png)

**Evidência (texto):** Comando, trecho da suíte e listas lidas · [textos/CT39.txt](textos/CT39.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] DF6 (CT39, CA39): comentário de 10/12/2026 12:00 aparece como 10/12/2026, 12:00; hoje e ontem seguem por extenso (3ms)
  [OK] CA39 (NPS): filtros Todos (10), Detratores (só a nota 3) e Com comentário (4); a nota 3 mostra 3, Esperei muito, Maria S., Consulta e 10/12/2026 (773ms)
  [OK] CA39 (NPS): Carregar mais com cursor (respondida_em, id) não repete nem pula itens com a mesma data, e os totais valem em toda página (804ms)

Leitura no Chromium (1280 px) e por API, literal:
{
 "titulo": "Satisfação (NPS)",
 "filtros": {
  "Todos": {
   "pilula": [
    "Todos 10",
    "Detratores 1",
    "Com comentário 4"
   ],
   "itens": [
    "3 “Esperei muito” Maria S. · Consulta · 10/12/2026, 12:00 Detrator",
    "10 “Equipe atenciosa” Paciente T. · Consulta · 09/12/2026, 09:00 Promotor",
    "10 Sem comentário Paciente T. · Consulta · 07/12/2026, 09:00 Promotor",
    "10 Sem comentário Paciente T. · Consulta · 05/12/2026, 09:00 Promotor",
    "9 Sem comentário Paciente T. · Consulta · 03/12/2026, 09:00 Promotor",
    "9 Sem comentário Paciente T. · Consulta · 01/12/2026, 09:00 Promotor",
    "10 “Voltarei” Paciente T. · Retorno · 27/11/2026, 09:00 Promotor",
    "9 Sem comentário Paciente T. · Retorno · 25/11/2026, 09:00 Promotor",
    "8 Sem comentário Paciente T. · Retorno · 23/11/2026, 09:00 Neutro",
    "7 “Poderia ser mais rápido” Paciente T. · Retorno · 21/11/2026, 09:00 Neutro"
   ]
  },
  "Detratores": {
   "pilula": [
    "Todos 10",
    "Detratores 1",
    "Com comentário 4"
   ],
   "itens": [
    "3 “Esperei muito” Maria S. · Consulta · 10/12/2026, 12:00 Detrator"
   ]
  },
  "Com comentário": {
   "pilula": [
    "Todos 10",
    "Detratores 1",
    "Com comentário 4"
   ],
   "itens": [
    "3 “Esperei muito” Maria S. · Consulta · 10/12/2026, 12:00 Detrator",
    "10 “Equipe atenciosa” Paciente T. · Consulta · 09/12/2026, 09:00 Promotor",
    "10 “Voltarei” Paciente T. · Retorno · 27/11/2026, 09:00 Promotor",
    "7 “Poderia ser mais rápido” Paciente T. · Retorno · 21/11/2026, 09:00 Neutro"
   ]
  }
 }
}
```

### CT43 · CA43 · Aprovado

**Requisito:** O card Satisfação do mês mostra NPS 60, variação +30 e a barra 70/20/10, iguais ao painel filtrado pelo mês de dezembro; mostra 3 detratores com o subtítulo "Nota 0–6 aguardando contato"; os atalhos abrem a aba Detratores da Recuperação e o painel NPS; cada seção T4-S01 a T4-S03 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).

- **Resultado:** Aprovado
- **História:** H35 · Como gestão, quero o card Satisfação do mês no Raio-X do Dia, com NPS e variação, distribuição, detratores aguardando contato ("Nota 0–6 aguardando contato") e atalhos para a Recuperação e o painel.
- **Resultado esperado:** O card Satisfação do mês mostra NPS 60, variação +30 e a barra 70/20/10, iguais ao painel filtrado pelo mês de dezembro; mostra 3 detratores com o subtítulo "Nota 0–6 aguardando contato"; os atalhos abrem a aba Detratores da Recuperação e o painel NPS; cada seção T4-S01 a T4-S03 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).
- **Observado:** No Raio-X do Dia (gestão, 1280x720, entrega na porta 4325 com a massa de CA43 gravada por \_parte6-dados.mjs): o card Satisfação do mês mostra 10 respostas, 60, +30 vs. mês anterior, NPS · zona de qualidade, barra 70%/20%/10% e legenda 70% promotores 20% neutros 10% detratores; o painel filtrado por dezembro (GET /api/admin/nps/painel?periodo=mes&amp;mes=2026-12) dá NPS 60, variação 30, 7/2/1 (70/20/10). O alerta mostra 3 detratores aguardando contato, Nota 0–6 aguardando contato. Na Fila de ação imediata, os chips são Todas 12, Sinal Pix 6, Recepção 4, Orçamentos 2, Retornos 0, Detratores 3: o de Detratores é o último (quebra para a segunda linha), 34 px de altura, fundo rgb(255, 245, 246), sem selo NOVO. Ativado, lista 3 linhas (igual ao chip e aos 3 itens Novo), cada uma com nota, Nota {n} · serviço · trecho, selo Detrator, respondeu {quando} e botão WhatsApp; fundo rgb(255, 248, 245), quadrado da nota 32x32 rgb(255, 243, 234) com número rgb(181, 71, 12). Ver na Recuperação abre /admin/radar?aba=detratores com a aba Detratores (NPS) selecionada (o contador da aba mostra 4: Novo e Contatado); Abrir painel NPS abre /admin/nps (Satisfação (NPS)). Medidas do card e do alerta gravadas sem nulos. Ordem das linhas: respondidas em 20/10, 27/11 e ontem; a ordem da aba Detratores não foi comparada nesta execução. Teste CA43 em \[OK\] na suíte.
- **Defeitos:** DF7

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA43 (NPS, R20; RN27, RN22): o card Satisfação do…» de scripts/nps-tests/parte-6-raiox.mjs
2. Abrir o Raio-X do Dia a 1280 px; tirar print da página inteira; ler NPS, variação, barra de distribuição e detratores no card Satisfação do mês
3. Abrir o painel NPS filtrado pelo mês de dezembro e comparar NPS e distribuição com o card
4. Conferir cada seção da Especificação (T4-S01 a T4-S03: card Satisfação do mês, chip e linha de detrator) com getComputedStyle e getBoundingClientRect, e que o resto da tela é o atual
5. Clicar em Ver na Recuperação; voltar e clicar em Abrir painel NPS; tirar print de onde cada atalho abre

**Evidência (texto):** Medidas de T4-S01 a T4-S03 no Raio-X, comparações do chip e das linhas de detrator, destinos dos atalhos e painel de dezembro · [textos/CT43-estilo-2.json](textos/CT43-estilo-2.json)

```
{
 "caso": "CT43",
 "commit": "7f1eff0985ce7cf8613b0794998c722977d5ffb3",
 "viewport": "1280x720",
 "login": 200,
 "medidas": {
  "T4_S01_L1_card": {
   "sel": "[data-testid=raiox-nps-card]",
   "x": 912,
   "y": 628,
   "w": 340,
   "h": 297,
   "texto": "Satisfação do mês 10 respostas 60 +30 vs. mês anterior NPS · zona de qualidade 70% promotores 20% neutros 10% detratores 3 3 detratores aguardando contato Nota 0–6 aguardando contato Abrir painel NPS ",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(255, 255, 255)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "28px"
  },
  "T4_S01_L2_titulo": {
   "sel": "[data-testid=raiox-nps-card] .bento-card-title",
   "x": 934,
   "y": 648,
   "w": 138,
   "h": 24,
   "texto": "Satisfação do mês",
   "fonte": "\"Manrope Variable\"",
   "peso": "750",
   "tamanho": "16px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "0px"
  },
  "T4_S01_L2_contagem": {
   "sel": "[data-testid=raiox-nps-card] .raiox-nps-respostas",
   "x": 1161,
   "y": 651,
   "w": 69,
   "h": 18,
   "texto": "10 respostas",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "12px",
   "cor": "rgb(76, 86, 107)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(76, 86, 107)",
   "raio": "0px"
  },
  "T4_S01_L3_numero": {
   "sel": "[data-testid=raiox-nps-card] [data-testid=raiox-nps-valor]",
   "x": 934,
   "y": 680,
   "w": 51,
   "h": 44,
   "texto": "60",
   "fonte": "\"Plus Jakarta Sans Local\"",
   "peso": "800",
   "tamanho": "44px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "0px"
  },
  "T4_S01_L3_variacao": {
   "sel": "[data-testid=raiox-nps-card] [data-testid=raiox-nps-variacao]",
   "x": 995,
   "y": 704,
   "w": 134,
   "h": 24,
   "texto": "+30 vs. mês anterior",
   "fonte": "\"Manrope Variable\"",
   "peso": "800",
   "tamanho": "12px",
   "cor": "rgb(21, 128, 61)",
   "fundo": "rgb(231, 246, 236)",
   "borda": "0px rgb(21, 128, 61)",
   "raio": "999px"
  },
  "T4_S01_L4_classificacao": {
   "sel": "[data-testid=raiox-nps-card] [data-testid=raiox-nps-zona]",
   "x": 934,
   "y": 730,
   "w": 296,
   "h": 18,
   "texto": "NPS · zona de qualidade",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "12px",
   "cor": "rgb(76, 86, 107)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(76, 86, 107)",
   "raio": "0px"
  },
  "T4_S01_L5_barra": {
   "sel": "[data-testid=raiox-nps-card] .raiox-nps-dist",
   "x": 934,
   "y": 760,
   "w": 296,
   "h": 10,
   "texto": "",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(243, 245, 249)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "999px"
  },
  "T4_S01_L5_barra_larguras": [
   "is-promotor 70% rgb(21, 128, 61)",
   "is-neutro 20% rgb(163, 172, 189)",
   "is-detrator 10% rgb(212, 90, 20)"
  ],
  "T4_S01_L5_legenda": {
   "sel": "[data-testid=raiox-nps-card] [data-testid=raiox-nps-legenda]",
   "x": 934,
   "y": 778,
   "w": 296,
   "h": 20,
   "texto": "70% promotores 20% neutros 10% detratores",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "12px",
   "cor": "rgb(76, 86, 107)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(76, 86, 107)",
   "raio": "0px"
  },
  "T4_S03_L1_alerta": {
   "sel": "[data-testid=raiox-nps-card] [data-testid=raiox-nps-alerta]",
   "x": 934,
   "y": 809,
   "w": 296,
   "h": 52,
   "texto": "3 3 detratores aguardando contato Nota 0–6 aguardando contato",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(255, 243, 234)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "14px"
  },
  "T4_S03_L2_numero": {
   "sel": "[data-testid=raiox-nps-card] .raiox-nps-alerta-n",
   "x": 946,
   "y": 820,
   "w": 30,
   "h": 30,
   "texto": "3",
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Linha \[OK\] do teste CA43 na suíte da Fase 4 · [textos/CT43-suite.txt](textos/CT43-suite.txt)

```
CT43 · trecho da suíte da Fase 4 (saidas/pulso-express-1.txt, npm run build && npm test, commit 7f1eff0)
344:  [OK] CA43 (NPS, R20; RN27, RN22): o card Satisfação do mês mostra NPS 60, +30, barra 70/20/10, 3 detratores com o subtítulo Nota 0–6 aguardando contato e os dois atalhos [PRD₀ R11] (87ms)
```

**Evidência (print):** Card Satisfação do mês no Raio-X · [prints/CT43-card-2.png](prints/CT43-card-2.png)

![Card Satisfação do mês no Raio-X](prints/CT43-card-2.png)

**Evidência (print):** Fila de ação imediata com o chip Detratores 3 por último · [prints/CT43-chip.png](prints/CT43-chip.png)

![Fila de ação imediata com o chip Detratores 3 por último](prints/CT43-chip.png)

**Evidência (print):** Chip Detratores ativo com as três linhas de detrator no Raio-X · [prints/CT43-linha-detrator.png](prints/CT43-linha-detrator.png)

![Chip Detratores ativo com as três linhas de detrator no Raio-X](prints/CT43-linha-detrator.png)

**Evidência (print):** Destino do atalho Ver na Recuperação: aba Detratores (NPS) · [prints/CT43-ver-recuperacao-2.png](prints/CT43-ver-recuperacao-2.png)

![Destino do atalho Ver na Recuperação: aba Detratores (NPS)](prints/CT43-ver-recuperacao-2.png)

**Evidência (print):** Destino do atalho Abrir painel NPS · [prints/CT43-abrir-painel-2.png](prints/CT43-abrir-painel-2.png)

![Destino do atalho Abrir painel NPS](prints/CT43-abrir-painel-2.png)

### CT47 · CA47 · Reprovado

**Requisito:** A aba aparece ao lado de Anti-No-Show, Orçamentos Parados e Retornos Vencidos; o item mostra nota 4 e Maria Souza, Retorno, Dr. Paulo e 16/12/2026, "Demorou muito", há quanto tempo respondeu (3 horas) e o status Novo; cada seção T5-S01 a T5-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).

- **Resultado:** Reprovado
- **História:** H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.
- **Resultado esperado:** A aba aparece ao lado de Anti-No-Show, Orçamentos Parados e Retornos Vencidos; o item mostra nota 4 e Maria Souza, Retorno, Dr. Paulo e 16/12/2026, "Demorou muito", há quanto tempo respondeu (3 horas) e o status Novo; cada seção T5-S01 a T5-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).
- **Observado:** Na Recuperação (gestão, 1280x720, entrega na porta 4326 com o item Novo de Maria Souza criado por criarDetrator de scripts/nps-tests/\_parte5.mjs), as abas são Anti-No-Show 24h, Orçamentos Parados, Retornos Vencidos, Detratores (NPS), Histórico; o item mostra 4 de 10, Maria Souza, Retorno · Dr. Paulo · 16/12/2026 às 14:00, Novo, “Demorou muito”, Respondeu há 3 horas. Os quatro indicadores do card Dinheiro em risco agora estão lado a lado (x 301, 432, 563, 694; y 246) e Detratores sem contato é o quarto, mas mede 123 x 128 px (x 694 a 816, y 246 a 373) contra 137 x 74 px (x 717 a 853, y 218 a 291) de T5-S01-L1: altura 54 px acima, além da tolerância de 30 px; largura -14, x -23 e y +28 ficam dentro da tolerância. Painel de contato: 372 px, x 880 a 1251 (esperado 892 a 1263, 12 px, ressalva), borda 2px rgb(31, 86, 255); título Contato com Maria Souza e (11) 98765-4321; mensagem pronta em caixa rgb(244, 246, 250); botões Enviar pelo WhatsApp e Copiar script; anotação com 'visível só para a equipe'. Teste CA47 em \[OK\] na suíte.
- **Defeitos:** DF8, DF15

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA47 (aceite, RN33): a aba fica ao lado das outra…» de scripts/nps-tests/parte-5-g3-tela.mjs
2. Como gestão, abrir a Recuperação e clicar na aba Detratores (NPS); tirar print da página inteira
3. Ler a ordem das abas e os dados do item
4. Conferir cada seção da Especificação (T5-S01 a T5-S04: abas, lista de detratores, itens com status e painel de contato) com getComputedStyle e getBoundingClientRect e comparar com as linhas e com o Material; mensagem pronta pelo modelo fixo (T5-S04-L6)

**Evidência (texto):** getBoundingClientRect e getComputedStyle de T5-S01 a T5-S04, com a comparação de T5-S01-L1 e do painel · [textos/CT47-estilo-2.json](textos/CT47-estilo-2.json)

```
{
 "caso": "CT47",
 "commit": "7f1eff0985ce7cf8613b0794998c722977d5ffb3",
 "viewport": "1280x720",
 "login": 200,
 "medidas": {
  "T5_S01_indicadores": [
   {
    "classe": "cpill t-ambar",
    "texto": "Faltas a evitar R$ 3.430,00 46%",
    "x": 301,
    "y": 246,
    "w": 123,
    "h": 128
   },
   {
    "classe": "cpill t-lilas",
    "texto": "Orçamentos parados R$ 4.000,00 54%",
    "x": 432,
    "y": 246,
    "w": 123,
    "h": 128
   },
   {
    "classe": "cpill t-agua",
    "texto": "Retornos atrasados R$ 0,00 0%",
    "x": 563,
    "y": 246,
    "w": 123,
    "h": 128
   },
   {
    "classe": "cpill nps-det-indicador",
    "texto": "Detratores sem contato 1 de 1 pacientes",
    "x": 694,
    "y": 246,
    "w": 123,
    "h": 128
   }
  ],
  "T5_S01_L1_indicador": {
   "sel": ".nps-det-indicador",
   "x": 694,
   "y": 246,
   "w": 123,
   "h": 128,
   "texto": "Detratores sem contato 1 de 1 pacientes",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(255, 243, 234)",
   "borda": "0px none rgb(13, 20, 36)",
   "bordaEsq": "0px rgb(13, 20, 36)",
   "raio": "12px",
   "padding": "9px 11px",
   "gap": "6px 8px"
  },
  "T5_S01_L1_comparacao": {
   "esperado": "137 x 74 px, x 717 a 853, y 218 a 291",
   "obtido": "123 x 128 px, x 694 a 816, y 246 a 373",
   "dif_largura": -14,
   "dif_altura": 54,
   "dif_x": -23,
   "dif_y": 28
  },
  "T5_S02_abas": [
   {
    "texto": "Anti-No-Show 24h 7",
    "selecionada": "true",
    "x": 286,
    "y": 421,
    "w": 169,
    "h": 34,
    "cor": "rgb(13, 20, 36)",
    "fundo": "rgb(255, 255, 255)",
    "peso": "650"
   },
   {
    "texto": "Orçamentos Parados 2",
    "selecionada": "false",
    "x": 461,
    "y": 421,
    "w": 186,
    "h": 34,
    "cor": "rgb(76, 86, 107)",
    "fundo": "rgba(0, 0, 0, 0)",
    "peso": "650"
   },
   {
    "texto": "Retornos Vencidos 0",
    "selecionada": "false",
    "x": 653,
    "y": 421,
    "w": 173,
    "h": 34,
    "cor": "rgb(76, 86, 107)",
    "fundo": "rgba(0, 0, 0, 0)",
    "peso": "650"
   },
   {
    "texto": "Detratores (NPS) 1",
    "selecionada": "false",
    "x": 832,
    "y": 421,
    "w": 161,
    "h": 34,
    "cor": "rgb(76, 86, 107)",
    "fundo": "rgba(0, 0, 0, 0)",
    "peso": "650"
   },
   {
    "texto": "Histórico 2",
    "selecionada": "false",
    "x": 999,
    "y": 421,
    "w": 113,
    "h": 34,
    "cor": "rgb(76, 86, 107)",
    "fundo": "rgba(0, 0, 0, 0)",
    "peso": "650"
   }
  ],
  "T5_S03_lista": {
   "sel": ".nps-det-list",
   "x": 280,
   "y": 481,
   "w": 584,
   "h": 180,
   "texto": "4 de 10 Maria Souza Retorno · Dr. Paulo · 16/12/2026 às 14:00 Novo “Demorou muito” Respondeu há 3 horas WhatsApp Marcar como contatado Resolvido",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px none rgb(13, 20, 36)",
   "bordaEsq": "0px rgb(13, 20, 36)",
   "raio": "0px",
   "padding": "0px",
   "gap": "12px"
  },
  "T5_S03_item": {
   "sel": ".nps-det-item",
   "x": 280,
   "y": 481,
   "w": 584,
   "h": 180,
   "texto": "4 de 10 Maria Souza Retorno · Dr. Paulo · 16/12/2026 às 14:00 Novo “Demorou muito” Respondeu há 3 horas WhatsApp Marcar como contatado Resolvido",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(255, 255, 255)",
   "borda": "2px solid rgb(31, 86, 255)",
   "bordaEsq": "2px rgb(31, 86, 255)",
   "raio": "22px",
   "padding": "16px 18px",
   "gap": "14px"
  },
  "T5_S03-score": {
   "sel": ".nps-det-item .nps-det-score",
   "x": 300,
   "y": 499,
   "w": 52,
   "h": 52,
   "texto": "4 de 10",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(181, 71, 12)",
   "fundo": "rgb(255, 243, 234)",
   "borda": "1px solid rgb(243, 180, 138)",
   "bordaEsq": "1px rgb(243, 180, 138)",
   "raio": "14px",
   "padding": "0px",
   "gap": "norma
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Linha \[OK\] do teste CA47 na suíte da Fase 4 · [textos/CT47-suite.txt](textos/CT47-suite.txt)

```
CT47 · trecho da suíte da Fase 4 (saidas/pulso-express-1.txt, npm run build && npm test, commit 7f1eff0)
329:  [OK] CA47 (aceite, RN33): a aba fica ao lado das outras e o item mostra nota, paciente, consulta, comentário, há quanto tempo e Novo [PRD₀ R15] (2785ms)
```

**Evidência (print):** Card Dinheiro em risco agora com os quatro indicadores; Detratores sem contato mais alto que o esperado · [prints/CT47-indicador.png](prints/CT47-indicador.png)

![Card Dinheiro em risco agora com os quatro indicadores; Detratores sem contato mais alto que o esperado](prints/CT47-indicador.png)

**Evidência (print):** Aba Detratores (NPS) com o item e o painel de contato aberto · [prints/CT47-aba-detratores.png](prints/CT47-aba-detratores.png)

![Aba Detratores (NPS) com o item e o painel de contato aberto](prints/CT47-aba-detratores.png)

### CT59 · CA59 · Aprovado

**Requisito:** Após recarregar, os seis campos mostram os valores salvos (ligado, 30 min, 60 dias, 14 dias, pedido no Google ligado com o link, Toda a equipe); a pesquisa da consulta fica agendada para 10:30; cada seção T6-S01 (menos L1), T6-S02, T6-S03, T6-S04 e T6-S05 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO.

- **Resultado:** Aprovado
- **História:** H47 · Como gestão, quero configurar por clínica liga e desliga, tempo de envio, intervalo, validade do link, consentimento (obrigatório e travado), avaliação no Google com o link e quem vê os comentários, e ver os valores salvos e aplicados.
- **Resultado esperado:** Após recarregar, os seis campos mostram os valores salvos (ligado, 30 min, 60 dias, 14 dias, pedido no Google ligado com o link, Toda a equipe); a pesquisa da consulta fica agendada para 10:30; cada seção T6-S01 (menos L1), T6-S02, T6-S03, T6-S04 e T6-S05 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO.
- **Observado:** Em Configurações \> Pesquisa de satisfação (NPS) (gestão, 1280x720): ao abrir, ligado, 2 horas, 90 dias, 7 dias, Google ligado com link demo, Gestão e profissional avaliado. Mudados para ligado, 30 min, 60 dias, 14 dias, Google ligado com https://g.page/r/CT59-v1l1/review e Toda a equipe; Salvar fez PUT /api/admin/nps/configuracoes 200 e, após recarregar, os seis campos mostram esses valores. Agendamento às 10:30 para a consulta realizada às 10:00 com relógio fixado: teste CA59 em \[OK\] na suíte (não refeito no navegador). Medidas: bloco x 280 a 1251 (esperado 272 a 1263, 8 e 12 px, ressalva); título 'Pesquisa de satisfação (NPS)' e subtítulo 'Pergunta de 0 a 10 pelo WhatsApp…' (14px, 400); ícone rgb(233, 239, 255) contra #eef2ff (dif 5, ressalva); selo Ativa rgb(231, 246, 236) = #e7f6ec; interruptor 44 x 26 rgb(21, 128, 61) contra 42 x 26 #15803d; opções 30 min, 2 horas, 24 horas; consentimento marcado e desabilitado, explicação terminando em 'ficam de fora e aparecem no relatório.'; rádio selecionado rgb(243, 246, 255) = #f3f6ff; barra rgb(7, 94, 84) = #075e54, balão rgb(220, 248, 198) = #dcf8c6, variáveis rgb(238, 242, 255) = #eef2ff ({paciente}, {profissional}, {clinica}, {link}; {clinica} mantido por decisão do PM no DF12); rodapé com Enviar teste para meu WhatsApp (borda rgb(21, 128, 61)) e Salvar rgb(31, 86, 255) = #1f56ff. A parte inferior inteira aparece em prints/CT59-rodape.png. T6-S01-L1 (grade) fora, por decisão do PM. Fundo do chat da prévia não medido (elemento transparente); aparece bege no print.
- **Defeitos:** DF13

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA59: a gestão muda os seis campos na tela, salva e, ao recarregar…» de scripts/nps-tests/parte3-tela.mjs e conferir que ele está em \[OK\] na branch integrada
2. Tirar print da seção NPS com os valores padrão; mudar liga e desliga para ligado, tempo de envio para 30 min, intervalo para 60 dias, validade para 14 dias, ligar o pedido de avaliação no Google com um link do Google e quem vê os comentários para Toda a equipe; salvar; recarregar a página; tirar print dos seis campos
3. Marcar uma consulta como realizada às 10:00 e ler a pesquisa criada (status e horário de envio)
4. Conferir cada seção da Especificação: T6-S01 (L2 a L5: bloco NPS x 272 a 1263, título e subtítulo, ícone #eef2ff, selo Ativa #e7f6ec), T6-S02 regras de envio (interruptor 42 x 26 #15803d, opções 30 min, 2 horas, 24 horas), T6-S03 consentimento marcado e desabilitado com a explicação, Google, Quem vê os comentários (rádio selecionado #f3f6ff), T6-S04 editor e prévia (barra #075e54, fundo #efeae2, balão #dcf8c6, botões de variável #eef2ff), T6-S05 rodapé (Enviar teste para meu WhatsApp com borda #15803d e Salvar #1f56ff); ler com getComputedStyle e getBoundingClientRect e comparar com as linhas e com o Material

**Evidência (texto):** Valores dos seis campos antes e depois de recarregar, PUT de gravação e medidas de T6-S01 a T6-S05 sem nulos · [textos/CT59-estilo-2.json](textos/CT59-estilo-2.json)

```
{
 "caso": "CT59",
 "commit": "7f1eff0985ce7cf8613b0794998c722977d5ffb3",
 "viewport": "1280x720",
 "login": 200,
 "passos": [
  "valores ao abrir: {\"ativo\":true,\"tempo\":\"120\",\"intervalo\":\"90\",\"validade\":\"7\",\"google\":true,\"link_google\":\"https://g.page/r/pulso-clinica-demo/review\",\"quem_ve\":\"gestao_e_profissional\"}",
  "tempo 30 min -> 30",
  "intervalo 60 dias -> input",
  "validade 14 dias -> input",
  "antes de salvar: {\"ativo\":true,\"tempo\":\"30\",\"intervalo\":\"60\",\"validade\":\"14\",\"google\":true,\"link_google\":\"https://g.page/r/CT59-v1l1/review\",\"quem_ve\":\"toda_equipe\"}",
  "Salvar: PUT /api/admin/nps/configuracoes -> 200",
  "após recarregar: {\"ativo\":true,\"tempo\":\"30\",\"intervalo\":\"60\",\"validade\":\"14\",\"google\":true,\"link_google\":\"https://g.page/r/CT59-v1l1/review\",\"quem_ve\":\"toda_equipe\"}"
 ],
 "medidas": {
  "T6_S01_L2_bloco": {
   "sel": "#nps",
   "x": 280,
   "x2": 1251,
   "y": 455,
   "w": 972,
   "h": 904,
   "texto": "Pesquisa de satisfação (NPS) Pergunta de 0 a 10 pelo WhatsApp depois que a consulta é marcada como realizada. Ativa Enviar pesquisa depois da consulta Dispara quando a recepção ou o profissional marca “Realizada”. Enviar",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgb(255, 255, 255)",
   "borda": "1px rgba(13, 20, 36, 0.07)",
   "raio": "24px"
  },
  "T6_S01_L3_titulo": {
   "sel": "#nps > summary strong",
   "x": 357,
   "x2": 1132,
   "y": 472,
   "w": 776,
   "h": 23,
   "texto": "Pesquisa de satisfação (NPS)",
   "fonte": "\"Manrope Variable\"",
   "peso": "600",
   "tamanho": "15px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "0px"
  },
  "T6_S01_L3_subtitulo": {
   "sel": "#nps > summary span (Pergunta de 0 a 10…)",
   "x": 357,
   "y": 472,
   "w": 776,
   "h": 44,
   "texto": "Pesquisa de satisfação (NPS)Pergunta de 0 a 10 pelo WhatsApp depois que a consulta é marcada como realizada.",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)"
  },
  "T6_S01_L4_icone": {
   "sel": "#nps > summary .cfg-bloco-icon",
   "x": 301,
   "x2": 340,
   "y": 474,
   "w": 40,
   "h": 40,
   "texto": "",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(31, 86, 255)",
   "fundo": "rgb(233, 239, 255)",
   "borda": "0px rgb(31, 86, 255)",
   "raio": "12px"
  },
  "T6_S01_L5_selo": {
   "sel": "#nps > summary .cfg-bloco-status",
   "x": 1149,
   "x2": 1196,
   "y": 482,
   "w": 49,
   "h": 24,
   "texto": "Ativa",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "0px",
   "fundo_pill_cfg": "rgb(231, 246, 236) (span.cfg-pill ok nps-pill-on)"
  },
  "T6_S01_summary_filhos": [
   "svg. «» bg=rgba(0, 0, 0, 0) parentBg=rgb(233, 239, 255)",
   "path. «» bg=rgba(0, 0, 0, 0) parentBg=rgba(0, 0, 0, 0)",
   "strong. «Pesquisa de satisfação (NPS)» bg=rgba(0, 0, 0, 0) parentBg=rgba(0, 0, 0, 0)",
   "span. «Pergunta de 0 a 10 pelo WhatsApp depois que a cons» bg=rgba(0, 0, 0, 0) parentBg=rgba(0, 0, 0, 0)",
   "span.cfg-pill ok nps-pill-on «Ativa» bg=rgb(231, 246, 236) parentBg=rgba(0, 0, 0, 0)",
   "svg. «» bg=rgba(0, 0, 0, 0) parentBg=rgba(0, 0, 0, 0)",
   "path. «» bg=rgba(0, 0, 0, 0) parentBg=rgba(0, 0, 0, 0)"
  ],
  "T6_S02_interruptor": {
   "sel": ".nps-sw",
   "x": 692,
   "x2": 735,
   "y": 571,
   "w": 44,
   "h": 26,
   "texto": "Enviar pesquisa depois da consulta",
   "fonte": "\"Manrope Variable\"",
   "peso": "400",
   "tamanho": "14px",
   "cor": "rgb(13, 20, 36)",
   "fundo": "rgba(0, 0, 0, 0)",
   "borda": "0px rgb(13, 20, 36)",
   "raio": "0px"
  },
  "T6_S02_interruptor_trilho": [
   {
    "tag": "LABEL",
    "cls": "wa-switch nps-sw",
    "w": 44,
    "h": 26,
    "bg": "rgba(0, 0, 0, 
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Linhas \[OK\] de CA59 (10:00 agenda 10:30) e DF13 na suíte da Fase 4 · [textos/CT59-suite.txt](textos/CT59-suite.txt)

```
CT59 · trecho da suíte da Fase 4 (saidas/pulso-express-1.txt, npm run build && npm test, commit 7f1eff0)
257:  [OK] DF13 (CT59, CA59): a explicação do consentimento termina em 'ficam de fora e aparecem no relatório.' (435ms)
404:  [OK] CA59: a gestão muda os seis campos na tela, salva e, ao recarregar, vê os valores; consulta realizada às 10:00 agenda a pesquisa para 10:30 (5922ms)
```

**Evidência (print):** Seção NPS com os valores ao abrir · [prints/CT59-padrao-2.png](prints/CT59-padrao-2.png)

![Seção NPS com os valores ao abrir](prints/CT59-padrao-2.png)

**Evidência (print):** Seção NPS após salvar e recarregar · [prints/CT59-recarregado.png](prints/CT59-recarregado.png)

![Seção NPS após salvar e recarregar](prints/CT59-recarregado.png)

**Evidência (print):** Parte inferior: Quem vê os comentários, editor e prévia · [prints/CT59-inferior.png](prints/CT59-inferior.png)

![Parte inferior: Quem vê os comentários, editor e prévia](prints/CT59-inferior.png)

**Evidência (print):** Fim da seção: consentimento, Google, Quem vê os comentários com Toda a equipe, prévia e rodapé com os dois botões · [prints/CT59-rodape.png](prints/CT59-rodape.png)

![Fim da seção: consentimento, Google, Quem vê os comentários com Toda a equipe, prévia e rodapé com os dois botões](prints/CT59-rodape.png)

### CT42 · CA42 · Aprovado

**Requisito:** Os grupos operacao, pacientes, faturamento, crescimento e sistema e todos os itens de 54512f2 continuam, na mesma ordem, com Recuperação no grupo Pacientes; a única diferença é o item Satisfação (NPS) no grupo Pacientes da gestão.

- **Resultado:** Aprovado
- **História:** H34 · Como equipe, quero que o menu lateral mantenha os grupos e itens existentes, com Recuperação no grupo Pacientes (preservar).
- **Resultado esperado:** Os grupos operacao, pacientes, faturamento, crescimento e sistema e todos os itens de 54512f2 continuam, na mesma ordem, com Recuperação no grupo Pacientes; a única diferença é o item Satisfação (NPS) no grupo Pacientes da gestão.
- **Observado:** Menu lateral a 1280 px, quatro acessos nas duas versões. Gestão: referência OPERAÇÃO (Raio-X do Dia, Atendimentos, Agenda Blindada, Conversas), PACIENTES (Pacientes, CRM Kanban, Recuperação), CAIXA &amp; SUS (Financeiro &amp; Pix, Serviços, Contratos, Relatórios, Radar SUS, BPA automático), CRESCIMENTO (Estúdio do Site, Agência &amp; API, Pedágio), SISTEMA (Meu perfil, IA da clínica, Configurações); entrega igual, na mesma ordem, com Satisfação (NPS) a mais no grupo Pacientes, logo depois de Recuperação. Recepção, enfermagem e profissional: listas idênticas nas duas versões (sem Detratores (NPS) nem Comentários NPS no menu; DF11 não se repete).
- **Defeitos:** DF11

**O que foi feito**

1. Em cada versão e para cada um dos quatro acessos, abrir o menu lateral e registrar a lista de grupos e itens, na ordem; tirar print do menu de cada par
2. Comparar, acesso a acesso, os grupos operacao, pacientes, faturamento, crescimento e sistema e todos os itens de 54512f2
3. Conferir a posição de Recuperação e a única diferença entre as listas

**Evidência (print):** Menu da gestão na referência · [prints/CT42-referencia-gestao.png](prints/CT42-referencia-gestao.png)

![Menu da gestão na referência](prints/CT42-referencia-gestao.png)

**Evidência (print):** Menu da gestão na entrega, com Satisfação (NPS) · [prints/CT42-entrega-gestao.png](prints/CT42-entrega-gestao.png)

![Menu da gestão na entrega, com Satisfação (NPS)](prints/CT42-entrega-gestao.png)

**Evidência (print):** Print CT42-referencia-recepcao · [prints/CT42-referencia-recepcao.png](prints/CT42-referencia-recepcao.png)

![Print CT42-referencia-recepcao](prints/CT42-referencia-recepcao.png)

**Evidência (print):** Print CT42-entrega-recepcao · [prints/CT42-entrega-recepcao.png](prints/CT42-entrega-recepcao.png)

![Print CT42-entrega-recepcao](prints/CT42-entrega-recepcao.png)

**Evidência (print):** Print CT42-referencia-enfermagem · [prints/CT42-referencia-enfermagem.png](prints/CT42-referencia-enfermagem.png)

![Print CT42-referencia-enfermagem](prints/CT42-referencia-enfermagem.png)

**Evidência (print):** Print CT42-entrega-enfermagem · [prints/CT42-entrega-enfermagem.png](prints/CT42-entrega-enfermagem.png)

![Print CT42-entrega-enfermagem](prints/CT42-entrega-enfermagem.png)

**Evidência (print):** Print CT42-referencia-profissional · [prints/CT42-referencia-profissional.png](prints/CT42-referencia-profissional.png)

![Print CT42-referencia-profissional](prints/CT42-referencia-profissional.png)

**Evidência (print):** Print CT42-entrega-profissional · [prints/CT42-entrega-profissional.png](prints/CT42-entrega-profissional.png)

![Print CT42-entrega-profissional](prints/CT42-entrega-profissional.png)

**Evidência (texto):** Listas de grupos e itens por acesso e versão · [textos/CT42.txt](textos/CT42.txt)

```

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "referencia-gestao": [
  "OPERAÇÃO | Raio-X do Dia | Atendimentos | Agenda Blindada | Conversas",
  "PACIENTES | Pacientes | CRM Kanban | Recuperação | 12",
  "CAIXA & SUS | Financeiro & Pix | Serviços | Contratos | Relatórios | Radar SUS | BPA automático",
  "CRESCIMENTO | Estúdio do Site | Agência & API | Pedágio",
  "SISTEMA | Meu perfil | IA da clínica | Configurações"
 ],
 "referencia-recepcao": [
  "Atendimentos | Agenda Blindada | Conversas",
  "Pacientes | CRM Kanban",
  "Contratos",
  "Meu perfil"
 ],
 "referencia-enfermagem": [
  "Atendimentos | Agenda do dia",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ],
 "referencia-profissional": [
  "Atendimentos | Minha agenda",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ],
 "entrega-gestao": [
  "OPERAÇÃO | Raio-X do Dia | Atendimentos | Agenda Blindada | Conversas",
  "PACIENTES | Pacientes | CRM Kanban | Recuperação | 12 | Satisfação (NPS)",
  "CAIXA & SUS | Financeiro & Pix | Serviços | Contratos | Relatórios | Radar SUS | BPA automático",
  "CRESCIMENTO | Estúdio do Site | Agência & API | Pedágio",
  "SISTEMA | Meu perfil | IA da clínica | Configurações"
 ],
 "entrega-recepcao": [
  "Atendimentos | Agenda Blindada | Conversas",
  "Pacientes | CRM Kanban",
  "Contratos",
  "Meu perfil"
 ],
 "entrega-enfermagem": [
  "Atendimentos | Agenda do dia",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ],
 "entrega-profissional": [
  "Atendimentos | Minha agenda",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ]
}
  [OK] DF11 (CT42, CA42): só a gestão ganha item novo no menu; recepção e profissional sem Detratores (NPS) e Comentários NPS (0ms)
```

## Regressão

### CT74 · CP1 · Aprovado

**Requisito:** Na entrega, a rota devolve o mesmo código HTTP e { appointment } da referência, grava last\_visit\_at, promove o paciente no CRM e dispara o webhook appointment.completed, mesmo com a criação da pesquisa falhando.

- **Resultado:** Aprovado
- **Resultado esperado:** Na entrega, a rota devolve o mesmo código HTTP e { appointment } da referência, grava last\_visit\_at, promove o paciente no CRM e dispara o webhook appointment.completed, mesmo com a criação da pesquisa falhando.
- **Observado:** Na saída da suíte no commit 7f1eff0 (207 \[OK\], 8 \[FAIL\] de DATASUS/SUS), os testes CA6 (NPS) e CA7 (NPS) de parte1-g1-criacao.mjs estão \[OK\]: POST /status completed devolve o mesmo código e { appointment } da referência, grava last\_visit\_at, promove no CRM e dispara appointment.completed com a criação da pesquisa falhando.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os testes CA6 e CA7 de scripts/nps-tests/parte1-g1-criacao.mjs
2. Chamar POST /api/admin/appointments/:id/status com status completed nas duas versões
3. Comparar código HTTP, corpo { appointment }, patients.last\_visit\_at, promoção no CRM e o webhook appointment.completed

**Evidência (texto):** Comando e trecho literal da suíte · [textos/CT74.txt](textos/CT74.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA6 (NPS): com a criação da pesquisa forçada a falhar, POST /status responde 200 como hoje, grava completed, last_visit_at, promove no CRM e dispara appointment.completed (56ms)
  [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1760ms)
```

### CT75 · CP2 · Aprovado

**Requisito:** Na entrega, o PATCH devolve o mesmo { appointment } da referência, grava last\_visit\_at, promove no CRM e dispara appointment.completed só na mudança de status, com a pesquisa falhando.

- **Resultado:** Aprovado
- **Resultado esperado:** Na entrega, o PATCH devolve o mesmo { appointment } da referência, grava last\_visit\_at, promove no CRM e dispara appointment.completed só na mudança de status, com a pesquisa falhando.
- **Observado:** Na saída da suíte no commit 7f1eff0, o teste CA7 (NPS) de parte1-g1-criacao.mjs está \[OK\]: PATCH /appointments/:id com completed igual à referência, last\_visit\_at, CRM e webhook só na mudança de status, com a pesquisa falhando.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA7 de scripts/nps-tests/parte1-g1-criacao.mjs
2. Chamar PATCH /api/admin/appointments/:id mudando o status para completed nas duas versões
3. Comparar código HTTP, { appointment }, last\_visit\_at, CRM e o webhook; depois repetir o PATCH sem mudar o status e conferir que o webhook não dispara de novo

**Evidência (texto):** Comando e trecho literal da suíte · [textos/CT75.txt](textos/CT75.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1760ms)
```

### CT76 · CP3 · Aprovado

**Requisito:** Na entrega, a rota devolve o mesmo { item }, finished\_at, desfecho, last\_visit\_at e tarefas da referência, sem webhook e sem CRM, com a pesquisa falhando.

- **Resultado:** Aprovado
- **Resultado esperado:** Na entrega, a rota devolve o mesmo { item }, finished\_at, desfecho, last\_visit\_at e tarefas da referência, sem webhook e sem CRM, com a pesquisa falhando.
- **Observado:** Na saída da suíte no commit 7f1eff0, o teste CA7 (NPS) de parte1-g1-criacao.mjs (parte da fila) está \[OK\]: finalizar na fila devolve o mesmo { item }, finished\_at, desfecho, last\_visit\_at e tarefas da referência, sem webhook e sem CRM, com a pesquisa falhando.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA7 de scripts/nps-tests/parte1-g1-criacao.mjs (parte da fila)
2. Chamar POST /api/admin/fila/:id/finalizar nas duas versões
3. Comparar código HTTP, { item }, finished\_at, desfecho, last\_visit\_at e tarefas; conferir que não há webhook nem CRM

**Evidência (texto):** Comando e trecho literal da suíte · [textos/CT76.txt](textos/CT76.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA7 (NPS): PATCH /appointments/:id e POST /fila/:id/finalizar devolvem o mesmo código e campos do commit 54512f2 e gravam os mesmos valores, com a criação da pesquisa forçada a falhar (1760ms)
```

### CT77 · CP4 · Aprovado

**Requisito:** Sem telefone cadastrado, o GET devolve phone vazio; o PUT sem phone mantém nome, dados do profissional e telefone como na referência; a coluna users.phone não muda outros dados do usuário.

- **Resultado:** Aprovado
- **Resultado esperado:** Sem telefone cadastrado, o GET devolve phone vazio; o PUT sem phone mantém nome, dados do profissional e telefone como na referência; a coluna users.phone não muda outros dados do usuário.
- **Observado:** Usuário enfermagem (sem telefone). GET /api/admin/me/perfil: entrega 200 com phone "" (referência sem o campo); PUT só com o nome: 200 nas duas; GET depois: nome 'Enf. Lia Martins QA', e-mail e avatar iguais nas duas versões, phone continua "" na entrega.

**O que foi feito**

1. Chamar GET /api/admin/me/perfil nas duas versões e ler o campo phone (na referência o campo pode não existir)
2. Chamar PUT /api/admin/me/perfil sem o campo phone, mudando só um dado do usuário, nas duas versões
3. Chamar GET de novo e comparar nome, dados do profissional e telefone; conferir que os demais dados de users não mudaram

**Evidência (texto):** Chamadas e respostas literais nas duas versões · [textos/CT77.txt](textos/CT77.txt)

```

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "logins": {
  "entrega": {
   "gestao": 200,
   "recepcao": 200,
   "enfermagem": 200,
   "profissional": 200
  },
  "referencia": {
   "gestao": 200,
   "recepcao": 200,
   "enfermagem": 200,
   "profissional": 200
  }
 },
 "CT77": {
  "entrega": {
   "getAntes": {
    "status": 200,
    "user": {
     "name": "Enf. Lia Martins",
     "email": "enfermagem@demo.pulso.clinic",
     "phone": "",
     "avatarUrl": ""
    }
   },
   "put": {
    "status": 200
   },
   "getDepois": {
    "status": 200,
    "user": {
     "name": "Enf. Lia Martins QA",
     "email": "enfermagem@demo.pulso.clinic",
     "phone": "",
     "avatarUrl": ""
    }
   }
  },
  "referencia": {
   "getAntes": {
    "status": 200,
    "user": {
     "name": "Enf. Lia Martins",
     "email": "enfermagem@demo.pulso.clinic",
     "avatarUrl": ""
    }
   },
   "put": {
    "status": 200
   },
   "getDepois": {
    "status": 200,
    "user": {
     "name": "Enf. Lia Martins QA",
     "email": "enfermagem@demo.pulso.clinic",
     "avatarUrl": ""
    }
   }
  }
 }
}
```

### CT78 · CP5 · Aprovado

**Requisito:** A tela mantém os campos e ações da referência no visual atual e salva como antes; o Telefone salva e recarrega com o número válido; com número inválido mostra INVALID\_PHONE sem perder os outros campos.

- **Resultado:** Aprovado
- **História:** H49 · Como gestão, quero o botão Enviar teste para meu WhatsApp, para ver a mensagem como o paciente a recebe.
- **Resultado esperado:** A tela mantém os campos e ações da referência no visual atual e salva como antes; o Telefone salva e recarrega com o número válido; com número inválido mostra INVALID\_PHONE sem perder os outros campos.
- **Observado:** No Chromium a 1280 px, Meu perfil tem na referência e na entrega os mesmos campos (Nome completo, E-mail de acesso desabilitado, Especialidade, Registro, Sala, Tempo de cada consulta, Apresentação no site) e as mesmas ações; a entrega acrescenta só o campo Telefone. Nas duas versões, o nome mudado para 'Dra. Helena Vilar Teste' salvou (PUT /api/admin/me/perfil 200) e continuou após recarregar. Na entrega, o Telefone (11) 91234-5678 salvou e, ao recarregar, mostrou 11912345678. Com 'abc', o PUT respondeu 400 {code: INVALID\_PHONE} e a tela mostrou 'Telefone inválido: use DDD e número, só com dígitos.'; nome e demais campos continuaram preenchidos, e ao recarregar o Telefone seguiu 11912345678. O nome original foi restaurado no fim.
- **Defeitos:** DF10

**O que foi feito**

1. Em cada versão, abrir Meu perfil; tirar print; listar campos e ações
2. Mudar um campo existente (nome), salvar e recarregar; ler o valor
3. Na entrega, preencher o campo Telefone com um número válido, salvar e recarregar; tirar print
4. Preencher o Telefone com um número inválido (abc) e salvar; ler a mensagem e conferir se os outros campos continuam preenchidos; tirar print

**Evidência (texto):** Campos, ações, chamadas PUT e valores lidos após recarregar nas duas versões; trecho do teste DF10 · [textos/CT78-tela.txt](textos/CT78-tela.txt)

```
CT78 (CP5) · reteste-1 · V1-L1 · Chromium 1280x720 (playwright-core, /usr/bin/chromium-browser --no-sandbox)
commit entrega 7f1eff0985ce7cf8613b0794998c722977d5ffb3 · referencia 54512f2 (:4321)
script: /tmp/factor/v1/ct78.mjs

== referencia (http://localhost:4321) · POST /api/auth/demo-login -> 200 · GET /admin/meu-perfil ==
campos: ["Nome completo = \"Dra. Helena Vilar\"","E-mail de acesso = \"admin@pulso.clinic\" (desabilitado)","Especialidade = \"Clínica Médica & Longevidade\"","Registro (CRM, COREN…) = \"CRM-SP 184.920 · RQE 88.210\"","Sala = \"Consultório 01\"","Tempo de cada consulta = \"30\"","Apresentação no site = \"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personalizada.\""]
acoes: ["Trocar minha foto","Trocar minha foto","PainelCaixa e indicadores","Site e fotosLogo, capa e equipe","ConfiguraçõesEquipe e acessos","Salvar alterações","Claro","Escuro","Ativar 2FA (App Autenticador)","Instalar certificado A1 (PEM)","Bloquear tela agora (Alt+L)","Sair de todos os aparelhos"]
nome: "Dra. Helena Vilar" -> "Dra. Helena Vilar Teste"; salvar: PUT /api/admin/me/perfil -> 200 {"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T17:56:17.558Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar Teste","email":"admin@pulso.clini
nome após recarregar: "Dra. Helena Vilar Teste"
restaura nome original; salvar: PUT /api/admin/me/perfil -> 200 {"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T17:56:17.558Z","stats":{"hoje":8,"mes":5,"pacientes":5},"user":{"name":"Dra. Helena Vilar","email":"admin@pulso.clinic","av

== entrega (http://localhost:4320) · POST /api/auth/demo-login -> 200 · GET /admin/meu-perfil ==
campos: ["Nome completo = \"Dra. Helena Vilar\"","E-mail de acesso = \"admin@pulso.clinic\" (desabilitado)","Telefone = \"11912345678\"","Especialidade = \"Clínica Médica & Longevidade\"","Registro (CRM, COREN…) = \"CRM-SP 184.920 · RQE 88.210\"","Sala = \"Consultório 01\"","Tempo de cada consulta = \"30\"","Apresentação no site = \"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personalizada.\""]
acoes: ["Trocar minha foto","Trocar minha foto","PainelCaixa e indicadores","Site e fotosLogo, capa e equipe","ConfiguraçõesEquipe e acessos","Salvar alterações","Claro","Escuro","Ativar 2FA (App Autenticador)","Instalar certificado A1 (PEM)","Bloquear tela agora (Alt+L)","Sair de todos os aparelhos"]
nome: "Dra. Helena Vilar" -> "Dra. Helena Vilar Teste"; salvar: PUT /api/admin/me/perfil -> 200 {"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T17:56:03.470Z","stats":{"hoje":8,"mes":16,"pacientes":14},"user":{"name":"Dra. Helena Vilar Teste","email":"admin@pulso.cli
nome após recarregar: "Dra. Helena Vilar Teste"
telefone válido (11) 91234-5678; salvar: PUT /api/admin/me/perfil -> 200 {"clinicName":"Dra. Helena Vilar · Clínica Médica","memberSince":"2026-12-17T17:56:03.470Z","stats":{"hoje":8,"mes":16,"pacientes":14},"user":{"name":"Dra. Helena Vilar Teste","email":"admin@pulso.cli
após recarregar: telefone = "11912345678" nome = "Dra. Helena Vilar Teste"
telefone inválido abc; salvar: PUT /api/admin/me/perfil -> 400 {"error":"Telefone inválido: use DDD e número, só com dígitos.","code":"INVALID_PHONE"}
mensagens na tela: []
texto INVALID_PHONE na página: não · trecho: "Telefone inválido: use DDD e número, só com dígitos."
campos após o erro (sem recarregar): ["Nome completo = \"Dra. Helena Vilar Teste\"","E-mail de acesso = \"admin@pulso.clinic\" (desabilitado)","Telefone = \"abc\"","Especialidade = \"Clínica Médica & Longevidade\"","Registro (CRM, COREN…) = \"CRM-SP 184.920 · RQE 88.210\"","Sala = \"Consultório 01\"","Tempo de cada consulta = \"30\"","Apresentação no site = \"Formada pela USP com residência no Hospital das Clínicas. Foco em check-up profundo, saúde metabólica e prevenção personali
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (print):** Referência: Seus dados · [prints/CT78-referencia-campos.png](prints/CT78-referencia-campos.png)

![Referência: Seus dados](prints/CT78-referencia-campos.png)

**Evidência (print):** Referência: nome alterado após recarregar · [prints/CT78-referencia-nome-recarregado.png](prints/CT78-referencia-nome-recarregado.png)

![Referência: nome alterado após recarregar](prints/CT78-referencia-nome-recarregado.png)

**Evidência (print):** Entrega: Seus dados com Telefone · [prints/CT78-entrega-campos.png](prints/CT78-entrega-campos.png)

![Entrega: Seus dados com Telefone](prints/CT78-entrega-campos.png)

**Evidência (print):** Entrega: nome alterado após recarregar · [prints/CT78-entrega-nome-recarregado.png](prints/CT78-entrega-nome-recarregado.png)

![Entrega: nome alterado após recarregar](prints/CT78-entrega-nome-recarregado.png)

**Evidência (print):** Entrega: Telefone 11912345678 após recarregar · [prints/CT78-entrega-telefone-recarregado.png](prints/CT78-entrega-telefone-recarregado.png)

![Entrega: Telefone 11912345678 após recarregar](prints/CT78-entrega-telefone-recarregado.png)

**Evidência (print):** Entrega: mensagem do telefone inválido com nome preenchido · [prints/CT78-entrega-mensagem-invalido.png](prints/CT78-entrega-mensagem-invalido.png)

![Entrega: mensagem do telefone inválido com nome preenchido](prints/CT78-entrega-mensagem-invalido.png)

**Evidência (print):** Entrega: campo com abc após salvar · [prints/CT78-entrega-telefone-invalido.png](prints/CT78-entrega-telefone-invalido.png)

![Entrega: campo com abc após salvar](prints/CT78-entrega-telefone-invalido.png)

**Evidência (print):** Entrega: após recarregar, telefone salvo antes continua · [prints/CT78-entrega-apos-invalido.png](prints/CT78-entrega-apos-invalido.png)

![Entrega: após recarregar, telefone salvo antes continua](prints/CT78-entrega-apos-invalido.png)

### CT79 · CP6 · Aprovado

**Requisito:** GET /api/admin/recovery devolve 403 à recepção, enfermagem e profissional; a recepção continua sem as outras filas, sem overview e sem prontuário; recurso sem regra continua negado por padrão, como na referência.

- **Resultado:** Aprovado
- **Resultado esperado:** GET /api/admin/recovery devolve 403 à recepção, enfermagem e profissional; a recepção continua sem as outras filas, sem overview e sem prontuário; recurso sem regra continua negado por padrão, como na referência.
- **Observado:** CA58 \[OK\] na suíte. Por HTTP nas duas versões: GET /api/admin/recovery 403 para recepção, enfermagem e profissional (200 gestão); overview 403 para os três; prontuário com a recepção 403; rota sem regra com a recepção 403, igual à referência.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA58 de scripts/nps-tests/base-comum.mjs
2. Chamar GET /api/admin/recovery com os três usuários nas duas versões e ler o código
3. Chamar overview e a rota do prontuário com a recepção e ler o código; testar um recurso sem regra de acesso (isAllowedByAccess)

**Evidência (texto):** Trecho da suíte e códigos HTTP literais · [textos/CT79.txt](textos/CT79.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA58 (RN46, RN32): GET /api/admin/recovery dá 403 a recepção, enfermagem e profissional; Detratores dá 403 a enfermagem e profissional [PRD₀ R17] (1975ms)
  [OK] CA58 (front): radar e dashboard não aparecem em espaço novo; a recepção ganha só a seção detratores (0ms)

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "entrega": {
  "recepcao": {
   "recovery": 403,
   "overview": 403
  },
  "enfermagem": {
   "recovery": 403,
   "overview": 403
  },
  "profissional": {
   "recovery": 403,
   "overview": 403
  },
  "gestao": {
   "recovery": 200,
   "overview": 200
  },
  "prontuarioRecepcao": 403,
  "rotaInexistenteRecepcao": 403
 },
 "referencia": {
  "recepcao": {
   "recovery": 403,
   "overview": 403
  },
  "enfermagem": {
   "recovery": 403,
   "overview": 403
  },
  "profissional": {
   "recovery": 403,
   "overview": 403
  },
  "gestao": {
   "recovery": 200,
   "overview": 200
  },
  "prontuarioRecepcao": 403,
  "rotaInexistenteRecepcao": 403
 }
}
```

### CT80 · CP7 · Aprovado

**Requisito:** As rotas e links existentes abrem e gravam como na referência; dos 21 POST do mesmo IP em 15 min, só o 21º é recusado.

- **Resultado:** Aprovado
- **Resultado esperado:** As rotas e links existentes abrem e gravam como na referência; dos 21 POST do mesmo IP em 15 min, só o 21º é recusado.
- **Observado:** Na saída da suíte no commit 7f1eff0, o teste CA68 de integracao.mjs está \[OK\]: book, confirm, triage e proposal gravam como em 54512f2, /confirmar, /triagem e /p iguais, e dos 21 POST somados só o 21º é recusado.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA68 de scripts/nps-tests/integracao.mjs
2. Chamar book, confirm, triage e proposal e abrir /confirmar, /triagem e /p nas duas versões; comparar o que foi gravado
3. Do mesmo IP, em menos de 15 min, fazer 21 POST públicos somados e ler o resultado de cada um

**Evidência (texto):** Comando e trecho literal da suíte · [textos/CT80.txt](textos/CT80.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA68: /confirmar, /triagem e /p abrem e gravam como no commit 54512f2; dos 21 POST públicos somados (book, confirm, triage, proposal) só o 21º é recusado, com PULSO_PUBLIC_RATE_MAX não definido (2092ms)
```

### CT81 · CP8 · Aprovado

**Requisito:** A resposta tem as mesmas chaves e valores da referência (a chave nova do NPS é a única a mais), immediateActions tem no máximo 12 itens e os cinco chips existentes são iguais.

- **Resultado:** Aprovado
- **Resultado esperado:** A resposta tem as mesmas chaves e valores da referência (a chave nova do NPS é a única a mais), immediateActions tem no máximo 12 itens e os cinco chips existentes são iguais.
- **Observado:** Primeira tentativa com cada versão no próprio banco demo (:4320 e :4321) teve massa diferente (consultas de hoje com quantidade e ids distintos): impedimento. Restabelecida a mesma massa (cópia idêntica do banco, mesmo sha256, cada versão na porta 4324, uma de cada vez): GET /api/admin/overview tem as mesmas 9 chaves de topo e as mesmas 1724 folhas nas duas versões, nenhuma chave só na entrega nem só na referência; a única diferença de valor é generatedAt, que também muda entre duas chamadas da mesma versão. immediateActions tem 12 itens nas duas, com os mesmos kinds (2 stalled\_proposal, 6 pending\_deposit, 4 waiting\_room) na mesma ordem. Teste CA45 em \[OK\] na suíte da Fase 4.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA45 de scripts/nps-tests/parte-6-raiox.mjs
2. Chamar GET /api/admin/overview nas duas versões e comparar chave a chave
3. Contar immediateActions e comparar os cinco chips existentes

**Evidência (texto):** Tentativa com massa diferente, restabelecimento da mesma massa e comparação chave a chave do overview nas duas versões, com duas chamadas por versão · [textos/CT81-2.txt](textos/CT81-2.txt)

```
CT81 (CP8) · reteste-1 · lote V1-L1
commit testado (entrega): 7f1eff0985ce7cf8613b0794998c722977d5ffb3 · referencia: 54512f2 (servida de /tmp/ref)
executado_em: 2026-12-17T18:37:04Z

== Suite da Fase 4 (saidas/pulso-express-1.txt, comando: npm run build && npm test, commit 7f1eff0) ==
  [OK] CA45 (NPS, R41): GET /api/admin/overview não muda e os cartões, os cinco chips e a lista de ações são os mesmos de 54512f2 (75ms)

== Tentativa 1 (bloqueada): entrega em :4320 e referencia em :4321, cada uma com o proprio banco demo ==
chamada: POST /api/auth/demo-login e GET /api/admin/overview (2x) em cada versao (script /tmp/factor/v1/ov.mjs)
 "nOnlyE": 83,
 "nOnlyR": 24,
 "nDiff": 744,
 "iaE": 12,
 "iaR": 12,
amostra de diferencas: today.total, today.completed, today.expectedRevenueCents, today.appointments[len], today.appointments[2].id ...
conclusao: massa de dados diferente entre as versoes (quantidade e ids das consultas de hoje): impedimento, nao regressao.

== Precondicao restabelecida: mesma massa nas duas versoes, mesma porta (4324), uma de cada vez ==
massa: sha256 da copia da entrega 0fd616d745af3825 / da referencia 0fd616d745af3825
ent login 200 overview ok
ref login 200 overview ok
banco: VACUUM INTO do pulso.sqlite da entrega -> massa/base.sqlite, copiado para massa/ent.sqlite e massa/ref.sqlite (mesmo sha256); PULSO_DB_PATH aponta cada versao para a sua copia; npm run demo (node server/index.mjs --demo)
chamadas: POST /api/auth/demo-login -> 200; GET /api/admin/overview duas vezes seguidas em cada versao

== Comparacao chave a chave, nos dois sentidos (saida literal) ==
{
 "chaves_topo_ent": [
  "clinic",
  "generatedAt",
  "kpis",
  "today",
  "series14d",
  "funnel",
  "immediateActions",
  "susSummary",
  "susClinicAlerts"
 ],
 "chaves_topo_ref": [
  "clinic",
  "generatedAt",
  "kpis",
  "today",
  "series14d",
  "funnel",
  "immediateActions",
  "susSummary",
  "susClinicAlerts"
 ],
 "folhas_ent": 1724,
 "folhas_ref": 1724,
 "so_na_entrega": [],
 "so_na_referencia": [],
 "diferencas": [
  {
   "chave": "generatedAt",
   "entrega": "2026-12-17T18:36:31.001Z",
   "referencia": "2026-12-17T18:36:33.149Z",
   "muda_entre_2_chamadas_entrega": true,
   "muda_entre_2_chamadas_referencia": true
  }
 ],
 "immediateActions_entrega": 12,
 "immediateActions_referencia": 12,
 "tipos_immediateActions_iguais": true,
 "tipos": [
  null
 ]
}

== Chips (kind) das immediateActions ==
entrega 12 itens {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}
referencia 12 itens {"stalled_proposal":2,"pending_deposit":6,"waiting_room":4}
```

### CT82 · CP9 · Bloqueado

**Requisito:** Os cartões e os cinco chips existentes mostram os mesmos números e itens da referência, e o dia demo existente continua com os mesmos dados, no visual atual.

- **Resultado:** Bloqueado
- **História:** H35 · Como gestão, quero o card Satisfação do mês no Raio-X do Dia, com NPS e variação, distribuição, detratores aguardando contato ("Nota 0–6 aguardando contato") e atalhos para a Recuperação e o painel.
- **Resultado esperado:** Os cartões e os cinco chips existentes mostram os mesmos números e itens da referência, e o dia demo existente continua com os mesmos dados, no visual atual.
- **Observado:** Raio-X do Dia aberto nas duas versões (prints); a massa inicial das duas demos difere (consultas do dia e concluídas), como mostra o overview do CT81. Compensação pedida pelo PM: na entrega o Raio-X do Dia carrega sem erro de JavaScript, sem chamada /api/ com status \>= 400 e sem texto de erro; os títulos da referência aparecem na mesma ordem e a entrega acrescenta só o card Satisfação do mês, o chip Detratores e os atalhos Abrir painel NPS e Ver na Recuperação; a diferença restante na lista é de linha da agenda do dia (massa); números não comparados.
- **Motivo do bloqueio:** As duas demos do Ambiente não sobem com a mesma massa inicial (precondição do caso); sem massa equivalente, os números dos cartões e chips não se comparam. Decisão do PM (resposta 27373d81-093f-427b-8bc9-00cd1c0d3e97): segue bloqueado no pacote; responsável PM (Italo), conferência na homologação.

**O que foi feito**

1. Abrir o Raio-X do Dia nas duas versões; tirar print de cada
2. Ler os cartões, os cinco chips existentes e seus itens e números
3. Comparar, fora o card Satisfação do mês e o chip Detratores (partes novas), os números e itens e o visual (getComputedStyle) com a referência

**Evidência (print):** Print CT82-referencia · [prints/CT82-referencia.png](prints/CT82-referencia.png)

![Print CT82-referencia](prints/CT82-referencia.png)

**Evidência (print):** Print CT82-entrega · [prints/CT82-entrega.png](prints/CT82-entrega.png)

![Print CT82-entrega](prints/CT82-entrega.png)

**Evidência (texto):** Texto CT82 · [textos/CT82.txt](textos/CT82.txt)

```

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "CT82-referencia": "Raio-X do dia Quanto já está garantido no caixa hoje, onde há sangria e onde agir agora. Quinta-feira, 17 de dezembro Atualizar Caixa garantido hoje R$ 6.670,00 de R$ 8.930,00 previstos 72.7% com sinal Pix 12 ações Dinheiro em risco R$ 7.430,00 Recuperado: R$ 3.080,00 Falta evitada (30 dias) R$ 3.074,40 Sinais Pix: R$ 330,00 +0 novos Mudanças na tabela SUS 0 0 revogados · 0 reajustes Série real do caixa 7d 14d 30d R$ 16.530,00 Confirmado (14d) R$ 2.956,80 No-show evitado (72.7% Pix) 17/12 R$ 6.670,00 20 consulta(s) 04/12 06/12 08/12 10/12 12/12 14/12 16/12 17/12 Fila de ação imediata Priorizada por urgência e dinheiro em jogo agora Ver tudo no Radar Todas 12 Sinal Pix 6 Recepção 4 Orçamentos 2 Retornos 0 BV Beatriz Vasconcelos Programa Metabólico & Energia 90 Dias (visualizou e nao fechou) R$ 2.150,00 Sinal R$ 350,00 WhatsApp TS Thiago Sampaio Protocolo Longevidade & Performance Executiva (aguardando resposta) R$ 1.850,00 Sinal R$ 300,00 WhatsApp CM Carlos Eduardo Menezes Check-up Executivo + ECG em 17/12 as 14:00 com Dra. Helena Vilar R$ 680,00 Sinal R$ 150,00 Baixar sinal WhatsApp AS André Luiz Silveira Check-up Executivo + ECG em 18/12 as 14:30 com Dra. Helena Vilar R$ 680,00 Sinal R$ 150,00 Baixar sinal WhatsApp TS Thiago Sampaio Check-in feito · Consulta Cardiológica Preventiva (Consultório 02) R$ 490,00 Sinal R$ 110,00 Chamar TV DM Diego Martins Consulta Cardiológica Preventiva em 18/12 as 09:00 com Dr. Rafael Nogueira R$ 490,00 Sinal R$ 110,00 Baixar sinal WhatsApp Agenda de hoje 20 horários Dom 13 Seg 14 Ter 15 Qua 16 Qui 17 Sex 18 Sáb 19 08:30 Ricardo Peixoto Consulta Cardiológica Preventiva Concluída 09:30 Mariana Albuquerque Check-up Executivo + ECG Chamada TV 10:00 Juliana Ferraz Protocolo Metabólico & Nutrologia Na espera 11:00 Felipe Augusto Barros Bioimpedância + Plano Alimentar Na espera 12:10 Carlos Eduardo Menezes Consulta Clínica Completa Concluída Abrir Agenda Blindada Blindagem Pix Dra. Helena Vilar · Clínica Médica Clínica Médica, Check-up & Longevidade Faltas/mês sem sinal 10 Economia estimada/ano + R$ 39.600,00 Ajustar sinal Pix no site Funil comercial CRM Lead do Site (2) R$ 1.140,00 Agendado (3) R$ 1.590,00 Confirmado (Pix) (3) R$ 1.460,00 Avaliado (2) R$ 4.000,00 Em Tratamento (1) R$ 2.400,00 Retorno VIP (3) R$ 1.370,00",
 "CT82-entrega": "Raio-X do dia Quanto já está garantido no caixa hoje, onde há sangria e onde agir agora. Quinta-feira, 17 de dezembro Atualizar Caixa garantido hoje R$ 6.910,00 de R$ 9.170,00 previstos 36.9% com sinal Pix 12 ações Dinheiro em risco R$ 7.430,00 Recuperado: R$ 3.080,00 Falta evitada (30 dias) R$ 3.074,40 Sinais Pix: R$ 330,00 +0 novos Mudanças na tabela SUS 0 0 revogados · 0 reajustes Série real do caixa 7d 14d 30d R$ 21.010,00 Confirmado (14d) R$ 2.956,80 No-show evitado (36.9% Pix) 17/12 R$ 6.910,00 21 consulta(s) 04/12 06/12 08/12 10/12 12/12 14/12 16/12 17/12 Fila de ação imediata Priorizada por urgência e dinheiro em jogo agora Ver tudo no Radar Todas 12 Sinal Pix 6 Recepção 4 Orçamentos 2 Retornos 0 Detratores 2 BV Beatriz Vasconcelos Programa Metabólico & Energia 90 Dias (visualizou e nao fechou) R$ 2.150,00 Sinal R$ 350,00 WhatsApp TS Thiago Sampaio Protocolo Longevidade & Performance Executiva (aguardando resposta) R$ 1.850,00 Sinal R$ 300,00 WhatsApp CM Carlos Eduardo Menezes Check-up Executivo + ECG em 17/12 as 14:00 com Dra. Helena Vilar R$ 680,00 Sinal R$ 150,00 Baixar sinal WhatsApp AS André Luiz Silveira Check-up Executivo + ECG em 18/12 as 14:30 com Dra. Helena Vilar R$ 680,00 Sinal R$ 150,00 Baixar sinal WhatsApp TS Thiago Sampaio Check-in feito · Consulta Cardiológica Preventiva (Consultório 02) R$ 490,00 Sinal R$ 110,00 Chamar TV DM Diego Martins Consulta Cardiológica Preventiva em 18/12 as 09:00 com Dr. Rafael Nogueira R$ 490,00 Sinal R$ 110,00 Baixar sinal WhatsApp Agenda de hoje 21 horár
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Compensação do PM: Raio-X carrega sem erro na entrega e estrutura igual à da referência, sem comparar números · [textos/CT82-estrutura.txt](textos/CT82-estrutura.txt)

```
Compensação pedida pelo PM (resposta 27373d81, 17/12/2026): conferir que o Raio-X carrega sem erro na entrega e que a estrutura é a mesma da referência, sem comparar números.
O caso continua BLOQUEADO: as demos 4320 (entrega 7f1eff0985ce7cf8613b0794998c722977d5ffb3) e 4321 (referência 54512f25599871764be62deff2956544be70455b) sobem com massas diferentes.
Executado em 2026-12-17T18:21:15Z por /tmp/factor/comp.mjs (Chromium sem tela, 1280x720, sessão de gestão por POST /api/auth/demo-login).

Rota aberta: entrega /admin/dashboard, referência /admin/dashboard
Chamadas /api/ da página na entrega (status): [{"url": "/api/auth/me", "status": 200}, {"url": "/api/admin/context?clinicId=cli_helena", "status": 200}, {"url": "/api/admin/overview", "status": 200}, {"url": "/api/admin/primeiro-acesso", "status": 200}, {"url": "/api/admin/nps/resumo-raio-x", "status": 200}]
Chamadas /api/ com status >= 400 na entrega: []
Erros de JavaScript / console.error na entrega: []
Texto de erro na tela da entrega: False
Títulos da entrega: ["Raio-X do dia", "Série real do caixa", "Fila de ação imediata", "Agenda de hoje", "Satisfação do mês", "Dra. Helena Vilar · Clínica Médica", "Funil comercial"]
Títulos da referência: ["Raio-X do dia", "Série real do caixa", "Fila de ação imediata", "Agenda de hoje", "Dra. Helena Vilar · Clínica Médica", "Funil comercial"]
Títulos (sem números) só na entrega: ['Satisfação do mês']; só na referência: []; ordem dos comuns igual: True
Botões, abas e links (sem números) só na entrega: ["Detratores #", "# Marcos Vinícius Prado Retorno de Exames & Ajustes Concluída", "Abrir painel NPS", "Ver na Recuperação"]
Botões, abas e links (sem números) só na referência: ["# Carlos Eduardo Menezes Consulta Clínica Completa Concluída"]
Botões, abas e links da entrega: ["Atualizar", "Caixa garantido hoje R$ # de R$ # previstos # com sinal Pix", "# ações Dinheiro em risco R$ # Recuperado: R$ #", "Falta evitada (# dias) R$ # Sinais Pix: R$ #", "+# novos Mudanças na tabela SUS # # revogados · # reajustes", "#d", "#d", "#d", "Ver tudo no Radar", "Todas #", "Sinal Pix #", "Recepção #", "Orçamentos #", "Retornos #", "Detratores #", "WhatsApp", "WhatsApp", "Baixar sinal", "WhatsApp", "Baixar sinal", "WhatsApp", "Chamar TV", "Baixar sinal", "WhatsApp", "# Ricardo Peixoto Consulta Cardiológica Preventiva Concluída", "# Mariana Albuquerque Check-up Executivo + ECG Chamada TV", "# Marcos Vinícius Prado Retorno de Exames & Ajustes Concluída", "# Juliana Ferraz Protocolo Metabólico & Nutrologia Na espera", "# Felipe Augusto Barros Bioimpedância + Plano Alimentar Na espera", "Abrir Agenda Blindada", "Abrir painel NPS", "Ver na Recuperação", "Ajustar sinal Pix no site", "CRM", "Lead do Site (#) R$ #", "Agendado (#) R$ #", "Confirmado (Pix) (#) R$ #", "Avaliado (#) R$ #", "Em Tratamento (#) R$ #", "Retorno VIP (#) R$ #"]
Botões, abas e links da referência: ["Atualizar", "Caixa garantido hoje R$ # de R$ # previstos # com sinal Pix", "# ações Dinheiro em risco R$ # Recuperado: R$ #", "Falta evitada (# dias) R$ # Sinais Pix: R$ #", "+# novos Mudanças na tabela SUS # # revogados · # reajustes", "#d", "#d", "#d", "Ver tudo no Radar", "Todas #", "Sinal Pix #", "Recepção #", "Orçamentos #", "Retornos #", "WhatsApp", "WhatsApp", "Baixar sinal", "WhatsApp", "Baixar sinal", "WhatsApp", "Chamar TV", "Baixar sinal", "WhatsApp", "# Ricardo Peixoto Consulta Cardiológica Preventiva Concluída", "# Mariana Albuquerque Check-up Executivo + ECG Chamada TV", "# Juliana Ferraz Protocolo Metabólico & Nutrologia Na espera", "# Felipe Augusto Barros Bioimpedância + Plano Alimentar Na espera", "# Carlos Eduardo Menezes Consulta Clínica Completa Concluída", "Abrir Agenda Blindada", "Ajustar sinal Pix no site", "CRM", "Lead do Site (#) R$ #", "Agendado (#) R$ #", "Confirmado (Pix) (#) R$ #", "Avaliado (#) R$ #", "Em Tratamento (#) R$ #", "Retorno VIP (#) R$ #"]
```

### CT83 · CP10 · Aprovado

**Requisito:** Filas, histórico e totais iguais aos da referência com detratores na fila; recovery-send devolve 403 à recepção e recusa fila fora das três.

- **Resultado:** Aprovado
- **Resultado esperado:** Filas, histórico e totais iguais aos da referência com detratores na fila; recovery-send devolve 403 à recepção e recusa fila fora das três.
- **Observado:** CA57 \[OK\] na suíte. GET /api/admin/recovery: mesmas chaves (clinicId, generatedAt, params, summary, queues, history), mesmas filas, histórico e totais; só diferem URLs públicas, scriptText e whatsappUrl com o token de cada link. recovery-send: 403 à recepção e 404 a fila fora das três, igual nas duas versões.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar os testes CA57 de scripts/nps-tests/parte-5-g5-radar.mjs
2. Chamar GET /api/admin/recovery nas duas versões e comparar as três filas, o histórico e os totais Dinheiro em risco e Recuperado pelo Radar
3. Chamar recovery-send com a recepção e com uma fila fora das três; ler o código

**Evidência (texto):** Texto CT83 · [textos/CT83.txt](textos/CT83.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA57 (RN45): três filas, histórico, Dinheiro em risco e Recuperado pelo Radar iguais em 54512f2 e na entrega (19ms)
  [OK] CA57 (RN45): recovery-send dá 403 FORBIDDEN para a recepção e recusa a fila fora das três, nas duas versões (792ms)

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "chavesEntrega": [
  "clinicId",
  "generatedAt",
  "params",
  "summary",
  "queues",
  "history"
 ],
 "chavesReferencia": [
  "clinicId",
  "generatedAt",
  "params",
  "summary",
  "queues",
  "history"
 ],
 "diferencas": [
  ".queues.antiNoshow.0.confirmUrl",
  ".queues.antiNoshow.0.scriptText",
  ".queues.antiNoshow.0.whatsappUrl",
  ".queues.antiNoshow.1.confirmUrl",
  ".queues.antiNoshow.1.scriptText",
  ".queues.antiNoshow.1.whatsappUrl",
  ".queues.antiNoshow.5.confirmUrl",
  ".queues.antiNoshow.5.scriptText",
  ".queues.antiNoshow.5.whatsappUrl",
  ".queues.antiNoshow.6.confirmUrl",
  ".queues.antiNoshow.6.scriptText",
  ".queues.antiNoshow.6.whatsappUrl",
  ".queues.stalledProposals.0.publicUrl",
  ".queues.stalledProposals.0.scriptText",
  ".queues.stalledProposals.0.whatsappUrl",
  ".queues.stalledProposals.1.publicUrl",
  ".queues.stalledProposals.1.scriptText",
  ".queues.stalledProposals.1.whatsappUrl"
 ],
 "send": {
  "entrega": {
   "recepcao": 403,
   "filaFora": 404
  },
  "referencia": {
   "recepcao": 403,
   "filaFora": 404
  }
 }
}
```

### CT84 · CP11 · Aprovado

**Requisito:** As abas Anti-No-Show, Orçamentos Parados, Retornos Vencidos e Histórico e o card Dinheiro em risco mantêm os valores da referência; a única aba a mais é Detratores (NPS), no visual atual.

- **Resultado:** Aprovado
- **História:** H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.
- **Resultado esperado:** As abas Anti-No-Show, Orçamentos Parados, Retornos Vencidos e Histórico e o card Dinheiro em risco mantêm os valores da referência; a única aba a mais é Detratores (NPS), no visual atual.
- **Observado:** Recuperação a 1280 px: Dinheiro em risco agora R$ 7.430,00, Faltas a evitar R$ 3.430,00 46%, Orçamentos parados R$ 4.000,00 54%, Retornos atrasados R$ 0,00 nas duas versões; abas Anti-No-Show 24h 7, Orçamentos Parados 2, Retornos Vencidos 0, Histórico 2 iguais, com Detratores (NPS) 3 a mais na entrega, no visual atual.

**O que foi feito**

1. Abrir a Recuperação nas duas versões; tirar print da página de cada
2. Abrir uma a uma as abas Anti-No-Show, Orçamentos Parados, Retornos Vencidos e Histórico; tirar print de cada
3. Ler o card Dinheiro em risco e os valores; comparar com a referência

**Evidência (print):** Print CT84-referencia · [prints/CT84-referencia.png](prints/CT84-referencia.png)

![Print CT84-referencia](prints/CT84-referencia.png)

**Evidência (print):** Print CT84-entrega · [prints/CT84-entrega.png](prints/CT84-entrega.png)

![Print CT84-entrega](prints/CT84-entrega.png)

**Evidência (print):** Print CT84-referencia-historico · [prints/CT84-referencia-historico.png](prints/CT84-referencia-historico.png)

![Print CT84-referencia-historico](prints/CT84-referencia-historico.png)

**Evidência (print):** Print CT84-entrega-historico · [prints/CT84-entrega-historico.png](prints/CT84-entrega-historico.png)

![Print CT84-entrega-historico](prints/CT84-entrega-historico.png)

**Evidência (texto):** Texto CT84 · [textos/CT84.txt](textos/CT84.txt)

```

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "CT84-referencia": {
  "topo": "Radar de recuperação Três filas ordenadas pelo maior retorno imediato: sinal pendente antes da falta, orçamentos parados e retornos vencidos. Recalcular filas O WhatsApp da clínica não está conectado: a mensagem fica na conversa como não enviada até você conectar. Conectar DINHEIRO EM RISCO AGORA R$ 7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0% RECUPERADO PELO RADAR (30D) R$ 3.080,00 2 pacientes salvos de volta para a agenda · Total acumulado: R$ 3.080,00 Anti-No-Show 24h 7 Orçamentos Parados 2 Retornos Vencidos 0 Histórico 2 Carlos Eduardo Menezes Check-up Executivo + ECG · 17/12 às 14:00 · Dra. Helena Vilar R$ 680,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuperado Camila Rocha Consulta Clínica Completa · 17/12 às 15:30 · Dra. Helena Vilar R$ 420,0",
  "abas": [
   "Anti-No-Show 24h 7",
   "Orçamentos Parados 2",
   "Retornos Vencidos 0",
   "Histórico 2"
  ],
  "porAba": {
   "Orçamentos Parados": "0 Dias · Visualizou e não aprovou · há 5 dia(s) R$ 2.150,00 Visualizou proposta sem fechar RESGATE DE ORÇAMENTO COM GARANTIA Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuperado Thiago Sampaio Protocolo Longevidade & Performance Executiva · Enviada sem retorno · há 7 dia(s) R$ 1.850,00 Parada há 7 dias RESGATE DE ORÇAMENTO COM GARANTIA Enviar pelo WhatsApp Copiar script Registrar contato Marcar recuperado 1–2 de 2 na fila 10 por página 25 por página 50 por página 100 por página",
   "Retornos Vencidos": "ilas O WhatsApp da clínica não está conectado: a mensagem fica na conversa como não enviada até você conectar. Conectar DINHEIRO EM RISCO AGORA R$ 7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0% RECUPERADO PELO RADAR (30D) R$ 3.080,00 2 pacientes salvos de volta para a agenda · Total acumulado: R$ 3.080,00 Anti-No-Show 24h 7 Orçamentos Parados 2 Retornos Vencidos 0 Histórico 2 Fila limpa nesta categoria. Nenhum dinheiro parado aqui agora.",
   "Histórico": "7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0% RECUPERADO PELO RADAR (30D) R$ 3.080,00 2 pacientes salvos de volta para a agenda · Total acumulado: R$ 3.080,00 Anti-No-Show 24h 7 Orçamentos Parados 2 Retornos Vencidos 0 Histórico 2 Mariana Albuquerque · Anti-No-Show 16/12/2026 +R$ 680,00 Recuperado Ricardo Peixoto · Orçamento parado 06/12/2026 +R$ 2.400,00 Recuperado 1–2 de 2 ações 10 por página 25 por página 50 por página 100 por página"
  }
 },
 "CT84-entrega": {
  "topo": "Radar de recuperação Quatro filas ordenadas pelo maior retorno imediato: sinal pendente antes da falta, orçamentos parados, retornos vencidos e pacientes insatisfeitos na pesquisa NPS. Recalcular filas O WhatsApp da clínica não está conectado: a mensagem fica na conversa como não enviada até você conectar. Conectar DINHEIRO EM RISCO AGORA R$ 7.430,00 Faltas a evitar R$ 3.430,00 46% Orçamentos parados R$ 4.000,00 54% Retornos atrasados R$ 0,00 0% Detratores sem contato 2 de 3 pacientes RECUPERADO PELO RADAR (30D) R$ 3.080,00 2 pacientes salvos de volta para a agenda · Total acumulado: R$ 3.080,00 Anti-No-Show 24h 7 Orçamentos Parados 2 Retornos Vencidos 0 Detratores (NPS) 3 Histórico 2 Carlos Eduardo Menezes Check-up Executivo + ECG · 17/12 às 14:00 · Dra. Helena Vilar R$ 680,00 Sinal Pix pendente BLINDAGEM COM SINAL PIX (ANTI-NO-SHOW) Enviar pelo WhatsApp Copiar script Registrar contato ",
  "abas": [
   "Anti-No-Show 24h 7",
   "Orçamentos Parados 2",
   "Retornos Vencidos 0",
   "Detratores (NPS) 3",
   "Histórico 2"
  ],
  "porAba": {
   "Orçamentos Parados": "0 Dias · Visualizou e não aprovou · há 5 dia(s) R$ 2.150,00 Visualizou proposta sem fechar RESGATE DE ORÇ
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

### CT85 · CP12 · Aprovado

**Requisito:** Os blocos acessos, whatsapp, equipe e ia abrem pela âncora e pelo clique, mostram os mesmos campos da referência e salvam o valor mudado.

- **Resultado:** Aprovado
- **História:** H50 · Como gestão, quero que os blocos acessos, whatsapp, equipe e ia de Configurações continuem funcionando como hoje (preservar).
- **Resultado esperado:** Os blocos acessos, whatsapp, equipe e ia abrem pela âncora e pelo clique, mostram os mesmos campos da referência e salvam o valor mudado.
- **Observado:** Nas duas versões, cada bloco (acessos, whatsapp, equipe, ia) abre pela âncora /admin/configuracoes#\<bloco\> e pelo clique no título a partir da tela sem âncora, com os mesmos campos e botões na referência e na entrega. Na entrega, cada bloco salvou o valor mudado e o manteve após recarregar: acessos, 'Somente própria carteira' (PATCH /api/admin/clinic/visibility 200, botão ativo após recarregar; depois restaurado 'Toda a clínica'); whatsapp, Evolution API com URL https://evo.exemplo.com.br e instância clinica-v1l1 (PUT /api/admin/whatsapp/config 200, campos com esses valores após recarregar; configuração deixada assim); equipe, mensagem de encerramento com ' \[V1-L1\]' (PUT /api/admin/whatsapp/team/settings 200, lida após recarregar; restaurada); ia, Esperar o paciente terminar 8 -\> 15 (PUT /api/admin/whatsapp/ai/settings 200, 15 após recarregar; restaurado). Teste CA64 em \[OK\] na suíte.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA64 de scripts/nps-tests/parte3-tela.mjs
2. Abrir os blocos acessos, whatsapp, equipe e ia pela âncora e pelo clique nas duas versões; tirar print de cada
3. Mudar um valor em cada bloco, salvar, recarregar e ler

**Evidência (texto):** Abertura por âncora e por clique, campos e botões dos quatro blocos nas duas versões; trecho do teste CA64 · [textos/CT85-blocos.txt](textos/CT85-blocos.txt)

```
CT85 (CP12) · reteste-1 · V1-L1 · Chromium 1280x720
commit entrega 7f1eff0985ce7cf8613b0794998c722977d5ffb3 · referencia 54512f2 (:4321)
script: /tmp/factor/v1/ct85.mjs

== referencia (http://localhost:4321) · demo-login 200 ==
[acessos] âncora /admin/configuracoes#acessos: blocos abertos = ["acessos"]
[acessos] campos: ["select[select-one]","select[select-one]","select[select-one]","input[checkbox]","select[select-one]"]
[acessos] botões: ["Cadastrar funcionário","Recepção","Enfermagem","Consultório","Gestão","Dados","Senha","Apagar","Recepção","Enfermagem","Consultório","Gestão","Dados","Recepção","Enfermagem","Consultório","Gestão","Senha","Apagar","Recepção","Enfermagem","Consultório","Gestão","Senha","Apagar","Toda a clínica","Somente própria carteira (com break-glas","Abrir trilha de auditoria","Recepção","Enfermagem","Consultório"]
[acessos] clique no bloco (sem âncora): abertos antes [] depois ["acessos"]
[whatsapp] âncora /admin/configuracoes#whatsapp: blocos abertos = ["acessos","whatsapp"]
[whatsapp] campos: []
[whatsapp] botões: ["QR Code (WhatsApp Web)Lê o QR com o celu","API oficial da MetaNúmero verificado na ","Evolution APIServidor Evolution API que ","Z-APIInstância contratada na Z-API.Risco","UAZAPIInstância contratada na UAZAPI.Ris","WAHAServidor WAHA (WhatsApp HTTP API) qu","Conectar com QR"]
[whatsapp] clique no bloco (sem âncora): abertos antes [] depois ["whatsapp"]
[equipe] âncora /admin/configuracoes#equipe: blocos abertos = ["whatsapp","equipe"]
[equipe] campos: ["input[text] ph=\"Nome\"","input[email] ph=\"E-mail de login\"","input[password] ph=\"Senha inicial (10+ caracteres)\"","select[select-one]","input[checkbox]","input[checkbox]","input[checkbox]","textarea[textarea]#tm-closing"]
[equipe] botões: ["","","","Adicionar","Criar Recepção, Agendamento, Financeiro,","Novo setor","Novo agente","Salvar regras"]
[equipe] clique no bloco (sem âncora): abertos antes [] depois ["equipe"]
[ia] âncora /admin/configuracoes#ia: blocos abertos = ["equipe","ia"]
[ia] campos: ["select[select-one]#ai-provider","input[password]#ai-key ph=\"Cole a chave aqui\"","input[text]#ai-model ph=\"padrão do provedor\"","input[checkbox] (desab.)","input[number]#ai-wait","input[number]#ai-pause","input[number]#ai-cap","textarea[textarea]#ai-instr ph=\"Ex.: Atendemos Unimed e Bradesco. Estacionamento conveniado na rua de trás. Tratar todos por você.\"","input[checkbox]","textarea[textarea]","input[checkbox]","input[time]","input[time]","textarea[textarea]"]
[ia] botões: ["Salvar IA","Dom","Seg","Ter","Qua","Qui","Sex","Sáb","Adicionar palavra-chave","Salvar assistente"]
[ia] clique no bloco (sem âncora): abertos antes [] depois ["ia"]

== entrega (http://localhost:4320) · demo-login 200 ==
[acessos] âncora /admin/configuracoes#acessos: blocos abertos = ["acessos"]
[acessos] campos: ["select[select-one]","select[select-one]","select[select-one]","input[checkbox]","select[select-one]"]
[acessos] botões: ["Cadastrar funcionário","Recepção","Enfermagem","Consultório","Gestão","Dados","Senha","Apagar","Recepção","Enfermagem","Consultório","Gestão","Dados","Recepção","Enfermagem","Consultório","Gestão","Senha","Apagar","Recepção","Enfermagem","Consultório","Gestão","Senha","Apagar","Toda a clínica","Somente própria carteira (com break-glas","Abrir trilha de auditoria","Recepção","Enfermagem","Consultório"]
[acessos] clique no bloco (sem âncora): abertos antes [] depois ["acessos"]
[whatsapp] âncora /admin/configuracoes#whatsapp: blocos abertos = ["acessos","whatsapp"]
[whatsapp] campos: []
[whatsapp] botões: ["QR Code (WhatsApp Web)Lê o QR com o celu","API oficial da MetaNúmero verificado na ","Evolution APIServidor Evolution API que ","Z-APIInstância contratada na Z-API.Risco","UAZAPIInstância contratada na UAZAPI.Ris","WAHAServidor WAHA (WhatsApp HTTP API) qu","Conectar com QR"]
[whatsapp] clique no bloco (sem âncora): abertos antes [] depois ["whatsapp"]
[equipe] âncora /admin/configuracoes#equipe: blocos abertos = ["whatsapp","eq
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

**Evidência (texto):** Na entrega, valor mudado, chamada de gravação e valor lido após recarregar em cada bloco · [textos/CT85-persistencia.txt](textos/CT85-persistencia.txt)

```
CT85 (CP12) · persistência dos quatro blocos na entrega · Chromium 1280x720
commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3 · script /tmp/factor/v1/ct85b.mjs (cada recarga: about:blank e GET /admin/configuracoes#<bloco>)
== entrega (http://localhost:4320) · demo-login 200 ==
[acessos] antes: ["Toda a clínica [btn btn-sm btn-primary]","Somente própria carteira (com  [btn btn-sm btn-secondary]"]
[acessos] clique em Somente própria carteira: PATCH /api/admin/clinic/visibility -> 200
[acessos] após recarregar: ["Toda a clínica [btn btn-sm btn-secondary]","Somente própria carteira (com  [btn btn-sm btn-primary]"]
[acessos] restaura Toda a clínica: PATCH /api/admin/clinic/visibility -> 200
[whatsapp] botões com Evolution: ["QR Code (WhatsApp Web)Lê o QR ","API oficial da MetaNúmero veri","Evolution APIServidor Evolutio","Z-APIInstância contratada na Z","UAZAPIInstância contratada na ","WAHAServidor WAHA (WhatsApp HT","Salvar e usar esta conexão","Copiar","Gerar novo token"]
[whatsapp] clico em: "Salvar e usar esta conexão"
[whatsapp] gravação: PUT /api/admin/whatsapp/config -> 200
[whatsapp] após recarregar: inputs ["wa-f-url=https://evo.exemplo.com.br","wa-f-instancia=clinica-v1l1","wa-f-apiKey=(senha)"] · texto do bloco contém clinica-v1l1: não · contém evo.exemplo.com.br: sim · trecho: "WhatsApp da clínica Conectar o número: QR Code, API oficial da Meta ou gateway. Conectado WhatsApp · Conectado Evolution API · Evolution API Não oficial QR Code (WhatsApp Web) Lê o QR com o celular da clínica, como no Wh"
[equipe] #tm-closing "Atendimento finalizado. Se precisar de algo, é só chamar por" -> ...[V1-L1]; Salvar regras: PUT /api/admin/whatsapp/team/settings -> 200
[equipe] após recarregar termina com [V1-L1]: sim "Atendimento finalizado. Se precisar de algo, é só chamar por aqui. 💙 [V1-L1]"
[equipe] restaura: PUT /api/admin/whatsapp/team/settings -> 200
[ia] #ai-wait 8 -> 15; Salvar assistente: PUT /api/admin/whatsapp/ai/settings -> 200
[ia] após recarregar #ai-wait = 15 (igual ao salvo)
[ia] restaura: PUT /api/admin/whatsapp/ai/settings -> 200
prints: [["acessos",{"caminho":"prints/CT85-entrega-acessos-recarregado.png","bytes":48610}],["whatsapp",{"caminho":"prints/CT85-entrega-whatsapp-recarregado.png","bytes":37338}],["equipe",{"caminho":"prints/CT85-entrega-equipe-recarregado.png","bytes":35270}],["ia",{"caminho":"prints/CT85-entrega-ia-recarregado.png","bytes":37042}]]
```

**Evidência (print):** referencia: bloco acessos aberto pela âncora · [prints/CT85-referencia-acessos-ancora.png](prints/CT85-referencia-acessos-ancora.png)

![referencia: bloco acessos aberto pela âncora](prints/CT85-referencia-acessos-ancora.png)

**Evidência (print):** referencia: bloco acessos aberto pelo clique · [prints/CT85-referencia-acessos-clique.png](prints/CT85-referencia-acessos-clique.png)

![referencia: bloco acessos aberto pelo clique](prints/CT85-referencia-acessos-clique.png)

**Evidência (print):** referencia: bloco whatsapp aberto pela âncora · [prints/CT85-referencia-whatsapp-ancora.png](prints/CT85-referencia-whatsapp-ancora.png)

![referencia: bloco whatsapp aberto pela âncora](prints/CT85-referencia-whatsapp-ancora.png)

**Evidência (print):** referencia: bloco whatsapp aberto pelo clique · [prints/CT85-referencia-whatsapp-clique.png](prints/CT85-referencia-whatsapp-clique.png)

![referencia: bloco whatsapp aberto pelo clique](prints/CT85-referencia-whatsapp-clique.png)

**Evidência (print):** referencia: bloco equipe aberto pela âncora · [prints/CT85-referencia-equipe-ancora.png](prints/CT85-referencia-equipe-ancora.png)

![referencia: bloco equipe aberto pela âncora](prints/CT85-referencia-equipe-ancora.png)

**Evidência (print):** referencia: bloco equipe aberto pelo clique · [prints/CT85-referencia-equipe-clique.png](prints/CT85-referencia-equipe-clique.png)

![referencia: bloco equipe aberto pelo clique](prints/CT85-referencia-equipe-clique.png)

**Evidência (print):** referencia: bloco ia aberto pela âncora · [prints/CT85-referencia-ia-ancora.png](prints/CT85-referencia-ia-ancora.png)

![referencia: bloco ia aberto pela âncora](prints/CT85-referencia-ia-ancora.png)

**Evidência (print):** referencia: bloco ia aberto pelo clique · [prints/CT85-referencia-ia-clique.png](prints/CT85-referencia-ia-clique.png)

![referencia: bloco ia aberto pelo clique](prints/CT85-referencia-ia-clique.png)

**Evidência (print):** entrega: bloco acessos aberto pela âncora · [prints/CT85-entrega-acessos-ancora.png](prints/CT85-entrega-acessos-ancora.png)

![entrega: bloco acessos aberto pela âncora](prints/CT85-entrega-acessos-ancora.png)

**Evidência (print):** entrega: bloco acessos aberto pelo clique · [prints/CT85-entrega-acessos-clique.png](prints/CT85-entrega-acessos-clique.png)

![entrega: bloco acessos aberto pelo clique](prints/CT85-entrega-acessos-clique.png)

**Evidência (print):** entrega: bloco whatsapp aberto pela âncora · [prints/CT85-entrega-whatsapp-ancora.png](prints/CT85-entrega-whatsapp-ancora.png)

![entrega: bloco whatsapp aberto pela âncora](prints/CT85-entrega-whatsapp-ancora.png)

**Evidência (print):** entrega: bloco whatsapp aberto pelo clique · [prints/CT85-entrega-whatsapp-clique.png](prints/CT85-entrega-whatsapp-clique.png)

![entrega: bloco whatsapp aberto pelo clique](prints/CT85-entrega-whatsapp-clique.png)

**Evidência (print):** entrega: bloco equipe aberto pela âncora · [prints/CT85-entrega-equipe-ancora.png](prints/CT85-entrega-equipe-ancora.png)

![entrega: bloco equipe aberto pela âncora](prints/CT85-entrega-equipe-ancora.png)

**Evidência (print):** entrega: bloco equipe aberto pelo clique · [prints/CT85-entrega-equipe-clique.png](prints/CT85-entrega-equipe-clique.png)

![entrega: bloco equipe aberto pelo clique](prints/CT85-entrega-equipe-clique.png)

**Evidência (print):** entrega: bloco ia aberto pela âncora · [prints/CT85-entrega-ia-ancora.png](prints/CT85-entrega-ia-ancora.png)

![entrega: bloco ia aberto pela âncora](prints/CT85-entrega-ia-ancora.png)

**Evidência (print):** entrega: bloco ia aberto pelo clique · [prints/CT85-entrega-ia-clique.png](prints/CT85-entrega-ia-clique.png)

![entrega: bloco ia aberto pelo clique](prints/CT85-entrega-ia-clique.png)

**Evidência (print):** entrega: bloco acessos após salvar e recarregar · [prints/CT85-entrega-acessos-recarregado.png](prints/CT85-entrega-acessos-recarregado.png)

![entrega: bloco acessos após salvar e recarregar](prints/CT85-entrega-acessos-recarregado.png)

**Evidência (print):** entrega: bloco whatsapp após salvar e recarregar · [prints/CT85-entrega-whatsapp-recarregado.png](prints/CT85-entrega-whatsapp-recarregado.png)

![entrega: bloco whatsapp após salvar e recarregar](prints/CT85-entrega-whatsapp-recarregado.png)

**Evidência (print):** entrega: bloco equipe após salvar e recarregar · [prints/CT85-entrega-equipe-recarregado.png](prints/CT85-entrega-equipe-recarregado.png)

![entrega: bloco equipe após salvar e recarregar](prints/CT85-entrega-equipe-recarregado.png)

**Evidência (print):** entrega: bloco ia após salvar e recarregar · [prints/CT85-entrega-ia-recarregado.png](prints/CT85-entrega-ia-recarregado.png)

![entrega: bloco ia após salvar e recarregar](prints/CT85-entrega-ia-recarregado.png)

### CT86 · CP13 · Aprovado

**Requisito:** Os grupos e todos os itens existentes continuam, na mesma ordem, com Recuperação no grupo Pacientes, para cada acesso; a única diferença é o item novo Satisfação (NPS) para a gestão.

- **Resultado:** Aprovado
- **História:** H34 · Como equipe, quero que o menu lateral mantenha os grupos e itens existentes, com Recuperação no grupo Pacientes (preservar).
- **Resultado esperado:** Os grupos e todos os itens existentes continuam, na mesma ordem, com Recuperação no grupo Pacientes, para cada acesso; a única diferença é o item novo Satisfação (NPS) para a gestão.
- **Observado:** Mesmas listas do CT42: grupos e itens iguais e na mesma ordem para os quatro acessos, Recuperação no grupo Pacientes; a única diferença é Satisfação (NPS) na gestão.

**O que foi feito**

1. Para cada acesso e cada versão, abrir o menu lateral; tirar print
2. Listar grupos (operacao, pacientes, faturamento, crescimento, sistema) e itens, na ordem
3. Comparar as listas e conferir Recuperação no grupo Pacientes

**Evidência (print):** Print CT42-referencia-gestao · [prints/CT42-referencia-gestao.png](prints/CT42-referencia-gestao.png)

![Print CT42-referencia-gestao](prints/CT42-referencia-gestao.png)

**Evidência (print):** Print CT42-entrega-gestao · [prints/CT42-entrega-gestao.png](prints/CT42-entrega-gestao.png)

![Print CT42-entrega-gestao](prints/CT42-entrega-gestao.png)

**Evidência (texto):** Texto CT86 · [textos/CT86.txt](textos/CT86.txt)

```

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "referencia-gestao": [
  "OPERAÇÃO | Raio-X do Dia | Atendimentos | Agenda Blindada | Conversas",
  "PACIENTES | Pacientes | CRM Kanban | Recuperação | 12",
  "CAIXA & SUS | Financeiro & Pix | Serviços | Contratos | Relatórios | Radar SUS | BPA automático",
  "CRESCIMENTO | Estúdio do Site | Agência & API | Pedágio",
  "SISTEMA | Meu perfil | IA da clínica | Configurações"
 ],
 "referencia-recepcao": [
  "Atendimentos | Agenda Blindada | Conversas",
  "Pacientes | CRM Kanban",
  "Contratos",
  "Meu perfil"
 ],
 "referencia-enfermagem": [
  "Atendimentos | Agenda do dia",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ],
 "referencia-profissional": [
  "Atendimentos | Minha agenda",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ],
 "entrega-gestao": [
  "OPERAÇÃO | Raio-X do Dia | Atendimentos | Agenda Blindada | Conversas",
  "PACIENTES | Pacientes | CRM Kanban | Recuperação | 12 | Satisfação (NPS)",
  "CAIXA & SUS | Financeiro & Pix | Serviços | Contratos | Relatórios | Radar SUS | BPA automático",
  "CRESCIMENTO | Estúdio do Site | Agência & API | Pedágio",
  "SISTEMA | Meu perfil | IA da clínica | Configurações"
 ],
 "entrega-recepcao": [
  "Atendimentos | Agenda Blindada | Conversas",
  "Pacientes | CRM Kanban",
  "Contratos",
  "Meu perfil"
 ],
 "entrega-enfermagem": [
  "Atendimentos | Agenda do dia",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ],
 "entrega-profissional": [
  "Atendimentos | Minha agenda",
  "Pacientes | Consulta SUS",
  "Meu perfil"
 ]
}
```

### CT87 · CP14 · Aprovado

**Requisito:** A clínica antiga sobe com o esquema novo sem perder dados, com o NPS desligado, e as tabelas existentes por clínica seguem iguais.

- **Resultado:** Aprovado
- **Resultado esperado:** A clínica antiga sobe com o esquema novo sem perder dados, com o NPS desligado, e as tabelas existentes por clínica seguem iguais.
- **Observado:** Banco criado pela referência 54512f2 (demo): clinics 2, users 1, clinic\_members 2, patients 20, appointments 42, professionals 5, services 11, sem tabelas nps. A entrega subiu sobre o mesmo banco ('Pulso rodando'), as contagens e amostras ficaram iguais, ganhou nps\_settings, nps\_surveys, nps\_responses, nps\_detractors e nps\_detractor\_events, e nps\_settings das duas clínicas com ativo 0.

**O que foi feito**

1. Copiar as tabelas existentes da clínica (contagem de linhas e uma amostra de cada) antes de subir a entrega
2. Subir a entrega (npm run demo) sobre o mesmo banco e ler o log de migração
3. Comparar contagens e amostras das tabelas existentes e ler a configuração do NPS da clínica

**Evidência (texto):** Texto CT87 · [textos/CT87.txt](textos/CT87.txt)

```
$ cd /tmp/ref && PULSO_DB_PATH=/tmp/factor/ct87.sqlite PORT=4331 node server/index.mjs --demo   (referência 54512f2)
health 4331: 0
demo-login referência: 200
8955 
Banco criado pela referência (antes da entrega):
{"clinics":2,"users":1,"clinic_members":2,"patients":20,"appointments":42,"professionals":5,"services":11,"payments":"sem tabela","amostra_patients":[{"id":"pat_01","name":"Mariana Albuquerque","phone":"5511988124401"},{"id":"pat_02","name":"Ricardo Peixoto","phone":"5511991042219"}],"amostra_appointments":[{"id":"apt_demo_0682f7100d6dcbc7","status":"completed","starts_at":"2026-12-17T12:10:00-03:00"},{"id":"apt_demo_097e7756d1287d2f","status":"completed","starts_at":"2026-12-17T13:10:00-03:00"}],"amostra_users":[{"id":"usr_admin","email":"admin@pulso.clinic","name":"Dra. Helena Vilar"}],"tabelas_nps":[],"nps_settings":"sem tabela"}

$ cd repos/pulso-express (entrega 7f1eff0) && PULSO_DB_PATH=/tmp/factor/ct87.sqlite PORT=4332 node server/index.mjs
health 4332: 0
Log de subida da entrega (literal):
(Use `node --trace-warnings ...` to show where the warning was created)
Pulso rodando em http://127.0.0.1:4332
8986 

Banco depois de a entrega subir sobre ele:
{"clinics":2,"users":1,"clinic_members":2,"patients":20,"appointments":42,"professionals":5,"services":11,"payments":"sem tabela","amostra_patients":[{"id":"pat_01","name":"Mariana Albuquerque","phone":"5511988124401"},{"id":"pat_02","name":"Ricardo Peixoto","phone":"5511991042219"}],"amostra_appointments":[{"id":"apt_demo_0682f7100d6dcbc7","status":"completed","starts_at":"2026-12-17T12:10:00-03:00"},{"id":"apt_demo_097e7756d1287d2f","status":"completed","starts_at":"2026-12-17T13:10:00-03:00"}],"amostra_users":[{"id":"usr_admin","email":"admin@pulso.clinic","name":"Dra. Helena Vilar"}],"tabelas_nps":["nps_settings","nps_surveys","nps_responses","nps_detractors","nps_detractor_events"],"nps_settings":[{"clinic_id":"cli_helena","ativo":0},{"clinic_id":"cli_odontoprime","ativo":0}]}
```

### CT88 · CP15 · Aprovado

**Requisito:** Os 57 testes da linha de base continuam em \[OK\]; as únicas falhas são as 8 de DATASUS/SUS por falta de sus.sqlite; a varredura do NPS não roda em createApp dos testes.

- **Resultado:** Aprovado
- **Resultado esperado:** Os 57 testes da linha de base continuam em \[OK\]; as únicas falhas são as 8 de DATASUS/SUS por falta de sus.sqlite; a varredura do NPS não roda em createApp dos testes.
- **Observado:** Referência: 57 \[OK\] e 8 \[FAIL\]; entrega: 207 \[OK\] e 8 \[FAIL\], as mesmas 8 de DATASUS/SUS; nenhum \[OK\] da referência falta em \[OK\] na entrega (comm -23 vazio). iniciarVarreduraNps só é chamada no bloco de execução direta de server/index.mjs (linha 276), não em createApp.

**O que foi feito**

1. Ler o resumo \[OK\]/\[FAIL\] da suite (o código de saída do npm test é 0 mesmo com falhas e não vale)
2. Conferir as 57 linhas \[OK\] da referência e listar os \[FAIL\]
3. Ler em createApp dos testes que a varredura do NPS não roda (nenhum envio de pesquisa sem a chamada explícita)

**Evidência (texto):** Texto CT88 · [textos/CT88.txt](textos/CT88.txt)

```
$ cd /tmp/ref (git archive 54512f25599871764be62deff2956544be70455b) && npm test   (referência)
Referência: 57 [OK] e 8 [FAIL]
  [FAIL] DATASUS: base sus.sqlite indexada com SIGTAP, CID-10, CBOs e 5.722 municipios IBGE: Base sus.sqlite precisa est
  [FAIL] DATASUS Diff: compara 202610 -> 202611 retornando novos, revogados, reajustes e regras: Expected values to be s
  [FAIL] DATASUS: serviço/classificação (S_PASRV) exigido pelo procedimento segura a glosa: Cannot read properties of
  [FAIL] DATASUS Validador Anti-Glosa & Simulador de Edital de Prefeitura: Busca SIGTAP deveria retornar consultas
  [FAIL] Demo por função: recepção, enfermagem e médico entram com o acesso certo; dia demo, problemas e perfil: Ex
  [FAIL] Radar SUS da clínica: preço SUS de cada serviço, código que saiu da tabela, preço que caiu, contrato × ta
  [FAIL] Fase 3 (SUS): CIAP-2 na evolução e exportação BPA-I com pendências/prontos, auditada: {"error":"Não foi p
  [FAIL] Bloco 6 (P2 Demográfico APS/SUS): endereço estruturado, raça/cor, nacionalidade, responsável legal integrad

$ npm run build && npm test na entrega 7f1eff0985ce7cf8613b0794998c722977d5ffb3 (saidas/pulso-express-1.txt)
Entrega: 207 [OK] e 8 [FAIL]
  [FAIL] DATASUS: base sus.sqlite indexada com SIGTAP, CID-10, CBOs e 5.722 municipios IBGE: Base sus.sqlite precisa est
  [FAIL] DATASUS Diff: compara 202610 -> 202611 retornando novos, revogados, reajustes e regras: Expected values to be s
  [FAIL] DATASUS: serviço/classificação (S_PASRV) exigido pelo procedimento segura a glosa: Cannot read properties of
  [FAIL] DATASUS Validador Anti-Glosa & Simulador de Edital de Prefeitura: Busca SIGTAP deveria retornar consultas
  [FAIL] Demo por função: recepção, enfermagem e médico entram com o acesso certo; dia demo, problemas e perfil: Ex
  [FAIL] Radar SUS da clínica: preço SUS de cada serviço, código que saiu da tabela, preço que caiu, contrato × ta
  [FAIL] Fase 3 (SUS): CIAP-2 na evolução e exportação BPA-I com pendências/prontos, auditada: {"error":"Não foi p
  [FAIL] Bloco 6 (P2 Demográfico APS/SUS): endereço estruturado, raça/cor, nacionalidade, responsável legal integrad

[OK] da referência que não estão em [OK] na entrega (comm -23):
(fim da lista)

$ grep -n "iniciarVarredura\|varredura\|setInterval" server/index.mjs (createApp)
60:  // Integração: o relógio injetado vale também para o gancho e a varredura do envio (nps-envio.mjs),
```

### CT89 · CP16 · Bloqueado

**Requisito:** O envio pelo gateway, a Recuperação pelo WhatsApp, as conversas e o webhook do WhatsApp se comportam como na referência, sem serem alterados pelo envio da pesquisa.

- **Resultado:** Bloqueado
- **Resultado esperado:** O envio pelo gateway, a Recuperação pelo WhatsApp, as conversas e o webhook do WhatsApp se comportam como na referência, sem serem alterados pelo envio da pesquisa.
- **Observado:** Não executado: as demos do Ambiente estão com o WhatsApp desconectado e sem gateway que registre o recebido.
- **Motivo do bloqueio:** O Ambiente não traz o gateway Evolution falso nem as conversas e webhook com mensagem de entrada que a precondição pede; sem eles, o que o gateway recebe não se observa. Decisão do PM (resposta 27373d81-093f-427b-8bc9-00cd1c0d3e97): segue bloqueado no pacote; responsável PM (Italo), conferência na homologação.

**O que foi feito**

1. Nas duas versões, enviar uma mensagem pela Recuperação (recovery-send) e gravar o que o gateway recebeu
2. Enviar uma mensagem de entrada ao webhook do WhatsApp e ler as conversas gravadas
3. Na entrega, rodar a varredura de envios do NPS e conferir que o gateway, as conversas e o webhook não mudaram de comportamento

_Sem evidência: o caso não chegou a ser observado._

## Defeitos

- **DF6** · severidade Alta · Encerrado · caso CT39: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Em Comentários recentes, a linha da nota 3 mostra 3, “Esperei muito”, Maria S. · Consulta · 10/12, 12:00 e o selo Detrator: a data aparece como 10/12, 12:00, sem o ano 2026 que o resultado esperado escreve (10/12/2026). Os filtros mostram Todos 10, Detratores 1 e Com comentário 4 (prints/CT39-todos.png, prints/CT39-detratores.png, prints/CT39-com-comentario.png). O critério admite duas leituras (registradas na execução). Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF7** · severidade Média · Encerrado · caso CT43: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): No Raio-X do Dia, o atalho Ver na Recuperação do card Satisfação do mês abre /admin/radar?aba=detratores com a aba Anti-No-Show 24h selecionada e a lista Anti-No-Show; a aba Detratores (NPS) não fica aberta (prints/CT43-ver-recuperacao.png). O atalho Abrir painel NPS abre /admin/nps. Reteste em 7f1eff0 (lote V1-L1): defeito verificado.
- **DF8** · severidade Alta · Encerrado · caso CT47: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Na Recuperação (gestão, 1280 px), o indicador Detratores sem contato aparece como quarta linha empilhada do card Dinheiro em risco agora, com 516 x 54 px em x 301 a 817, y 506 a 560; no Material M8 os quatro indicadores ficam lado a lado e o de detratores é um bloco de 137 x 74 px em x 717 a 853, y 218 a 291. Fundo #fff3ea, número 1 de 1 pacientes em #b5470c e texto conferem (prints/CT47.png, prints/material-T5.png, textos/CT47-complemento.json). O critério admite duas leituras (registradas na execução). Reteste em 7f1eff0 (lote V1-L1): defeito verificado.
- **DF10** · severidade Alta · Encerrado · caso CT78: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Com Telefone abc, a tela mostra 'Perfil salvo.' e nenhuma mensagem INVALID\_PHONE; o campo Telefone fica vazio e, depois de recarregar, o telefone salvo antes (11912345678) não aparece mais. Nome, e-mail, especialidade, registro e consultório continuam preenchidos. PUT /api/admin/me/perfil com phone 'abc' responde 200 com phone vazio (prints/CT78-invalido.png, textos/CT78.txt). Reteste em 7f1eff0 (lote V1-L1): defeito verificado.
- **DF11** · severidade Alta · Encerrado · caso CT42: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Grupos e itens de 54512f2 continuam na mesma ordem nos quatro acessos, e a gestão ganha só Satisfação (NPS) no grupo Pacientes. Mas a recepção (Rita Souza) também ganha Detratores (NPS) e Comentários NPS no grupo Pacientes (referência: Pacientes, CRM Kanban; entrega: Pacientes, CRM Kanban, Detratores (NPS), Comentários NPS) e o profissional (Dr. Rafael Nogueira) ganha Comentários NPS; a enfermagem fica igual (textos/CT42.txt; prints/CT42-ref-recepcao.png e prints/CT42-entrega-recepcao.png; prints/CT42-ref-medico.png e prints/CT42-entrega-medico.png). O critério admite duas leituras (registradas na execução). Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF13** · severidade Alta · Encerrado · caso CT59: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): A explicação do consentimento termina em 'Pacientes sem consentimento ficam de fora.'; no Material 06 termina em 'Pacientes sem consentimento ficam de fora e aparecem no relatório.' (prints/CT59-salvo-2.png, prints/material-T6.png). Reteste em 7f1eff0 (lote V1-L1): defeito verificado.
- **DF15** · severidade Alta · Encerrado · caso CT47: Na Recuperação (gestão, 1280 px), os quatro indicadores do card Dinheiro em risco agora ficam lado a lado e Detratores sem contato é o quarto, mas mede 123 x 128 px (x 694 a 816, y 246 a 373); T5-S01-L1 da Especificação escreve 137 x 74 px (x 717 a 853, y 218 a 291): a altura tem 54 px a mais. Os outros três indicadores também têm 123 x 128 px (textos/CT47-estilo-2.json; prints/CT47-indicador.png).

## Aceite do PM

- **Resultado:** Aceito com ressalvas
- **Avaliador:** Italo, PM da iniciativa
- **Data:** 2026-12-17T16:40:00
- **Observações:** Homologação antes de produção: envio real pelo WhatsApp (CA63, CT89), Raio-X com dados reais (CT82), ordem das linhas de detratores e agendamento às 10:30. DF15 não é defeito (o visual atual do Pulso prevalece sobre o Material).

- **RS1**: Pendência 1 do juiz (CT43): card +44 px e alerta +37 px, posição; seguem a grade do Raio-X atual do Pulso.
- **RS2**: Pendência 2 do juiz (CT43): ordem das linhas do chip Detratores x aba Detratores a conferir na homologação.
- **RS3**: Pendência 5 do juiz (CT59): agendamento às 10:30 não repetido na tela; conferência ao vivo na homologação.
- **RS4**: Pendência 6 do juiz (CT81): esperado exportado desatualizado; ressalva documental.
- **RS5**: CT82 e CT89 bloqueados por ambiente; conferência na homologação.
- **RS6**: CA30 e envio real do CA63 pelo WhatsApp, aceitos na rodada-1; homologação do envio real.
- **RS7**: T6-S01 em coluna, já aceito como não sendo defeito.

---

_Gerado por gera\_evidencias.py 1.2.0 a partir de resultados.json (resultados-verificacao@1). Não editar à mão: corrija o resultados.json e gere de novo._
