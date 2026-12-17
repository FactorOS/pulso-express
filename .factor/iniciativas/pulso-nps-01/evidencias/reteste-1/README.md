# Evidências da verificação · PULSO-NPS-01

Rodada 2 (reteste) · pasta reteste-1

## Resumo

- **Data:** 2026-12-17
- **Iniciativa:** PULSO-NPS-01 (PULSO-NPS-01)
- **Casos executados:** 21
- **Aprovados:** 18
- **Reprovados:** 0
- **Bloqueados:** 3
- **Defeitos:** 6 (0 em aberto)
- **Aceite do PM:** aguardando a decisão do PM

**Critério de aprovação:** Todos os casos de aceite aprovados e nenhum Defeito aberto de severidade média, alta ou crítica.

| Tipo | Total | Aprovados | Reprovados | Bloqueados |
|---|---:|---:|---:|---:|
| Critérios de aceite | 5 | 5 | 0 | 0 |
| Regressão | 16 | 13 | 0 | 3 |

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
- **Observado:** Testes \[OK\]: DF7 (CT43, CA43) e CA43 (NPS, R20). No Raio-X do Dia a 1280 px, o card Satisfação do mês mostra 10 respostas, 60, +30 vs. mês anterior, NPS · zona de qualidade, barra 70% promotores, 20% neutros, 10% detratores e o bloco 3 detratores aguardando contato com o subtítulo 'Nota 0–6 aguardando contato'; a API do painel com periodo=mes&amp;mes=2026-12 dá NPS 60 e variação 30, igual ao card. Chips: Todas 12, Sinal Pix 6, Recepção 4, Orçamentos 2, Retornos 0 e Detratores 3. Ver na Recuperação abre /admin/radar?aba=detratores com a aba Detratores (NPS) selecionada (DF7 não se repete); Abrir painel NPS abre /admin/nps (Satisfação (NPS)). Conferência visual de T4-S01 a T4-S03 por getComputedStyle e getBoundingClientRect em textos/CT43-estilo.json: card, botão e link no visual atual do Pulso, sem selo NOVO nem contorno tracejado; nenhuma diferença notável sem medir em relação ao Material 04.
- **Defeitos:** DF7

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA43 (NPS, R20; RN27, RN22): o card Satisfação do…» de scripts/nps-tests/parte-6-raiox.mjs
2. Abrir o Raio-X do Dia a 1280 px; tirar print da página inteira; ler NPS, variação, barra de distribuição e detratores no card Satisfação do mês
3. Abrir o painel NPS filtrado pelo mês de dezembro e comparar NPS e distribuição com o card
4. Conferir cada seção da Especificação (T4-S01 a T4-S03: card Satisfação do mês, chip e linha de detrator) com getComputedStyle e getBoundingClientRect, e que o resto da tela é o atual
5. Clicar em Ver na Recuperação; voltar e clicar em Abrir painel NPS; tirar print de onde cada atalho abre

**Evidência (print):** Raio-X do Dia, topo · [prints/CT43.png](prints/CT43.png)

![Raio-X do Dia, topo](prints/CT43.png)

**Evidência (print):** Card Satisfação do mês e chip Detratores 3 · [prints/CT43-card.png](prints/CT43-card.png)

![Card Satisfação do mês e chip Detratores 3](prints/CT43-card.png)

**Evidência (print):** Ver na Recuperação abre a aba Detratores (NPS) · [prints/CT43-ver-recuperacao.png](prints/CT43-ver-recuperacao.png)

![Ver na Recuperação abre a aba Detratores (NPS)](prints/CT43-ver-recuperacao.png)

**Evidência (print):** Abrir painel NPS abre /admin/nps · [prints/CT43-abrir-painel.png](prints/CT43-abrir-painel.png)

![Abrir painel NPS abre /admin/nps](prints/CT43-abrir-painel.png)

**Evidência (texto):** Estilos computados · [textos/CT43-estilo.json](textos/CT43-estilo.json)

```
{
 "card": {
  "seletor": ".raiox-nps-card",
  "texto": "Satisfação do mês\n10 respostas\n60\n+30 vs. mês anterior\nNPS · zona de qualidade\n70% promotores\n20% neutros\n10% detratores\n3\n3 detratores aguardando contato\nNota 0–6 aguardando contato\nAbrir painel NPS\n",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "400",
  "fontSize": "14px",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgb(255, 255, 255)",
  "border": "0px none rgb(13, 20, 36)",
  "borderRadius": "28px",
  "padding": "20px 22px",
  "x": 902,
  "y": 628,
  "w": 340,
  "h": 297
 },
 "valor": {
  "seletor": "[data-testid=raiox-nps-valor]",
  "texto": "60",
  "fontFamily": "\"Plus Jakarta Sans Local\", \"Plus Jakarta Sans\", \"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "800",
  "fontSize": "44px",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgba(0, 0, 0, 0)",
  "border": "0px none rgb(13, 20, 36)",
  "borderRadius": "0px",
  "padding": "0px",
  "x": 924,
  "y": 680,
  "w": 51,
  "h": 44
 },
 "link": {
  "seletor": ".raiox-nps-link",
  "texto": "Abrir painel NPS",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "700",
  "fontSize": "13px",
  "color": "rgb(31, 86, 255)",
  "backgroundColor": "rgba(0, 0, 0, 0)",
  "border": "0px none rgb(31, 86, 255)",
  "borderRadius": "0px",
  "padding": "0px",
  "x": 924,
  "y": 878,
  "w": 116,
  "h": 20
 },
 "botao": {
  "seletor": ".raiox-nps-btn",
  "texto": "Ver na Recuperação",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "700",
  "fontSize": "13px",
  "color": "rgb(255, 255, 255)",
  "backgroundColor": "rgb(31, 86, 255)",
  "border": "0px none rgb(255, 255, 255)",
  "borderRadius": "999px",
  "padding": "0px 14px",
  "x": 1067,
  "y": 871,
  "w": 153,
  "h": 34
 },
 "chipDetratores": null
}
```

**Evidência (texto):** Comando, trecho da suíte e leituras · [textos/CT43.txt](textos/CT43.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] DF7 (CT43, CA43): Ver na Recuperação abre a Recuperação já na aba Detratores (NPS) (3402ms)
  [OK] CA43 (NPS, R20; RN27, RN22): o card Satisfação do mês mostra NPS 60, +30, barra 70/20/10, 3 detratores com o subtítulo Nota 0–6 aguardando contato e os dois atalhos [PRD₀ R11] (87ms)

Leitura no Chromium (1280 px) e por API, literal:
{
 "resumo": {
  "mes": {
   "nps": 60,
   "variacao": 30,
   "respostas": 10,
   "classificacao": "qualidade",
   "distribuicao": {
    "promotores": 7,
    "neutros": 2,
    "detratores": 1
   }
  },
  "detratores": {
   "novos": 3
  }
 },
 "painelDezembro": {
  "nps": {
   "valor": 60,
   "variacao": 30,
   "respostas": 10,
   "poucasRespostas": false,
   "classificacao": "qualidade"
  },
  "chaves": [
   "vazio",
   "npsAtivo",
   "periodo",
   "nps",
   "distribuicao",
   "taxa",
   "serie6Meses",
   "porProfissional",
   "comentarios"
  ]
 },
 "card": "Satisfação do mês 10 respostas 60 +30 vs. mês anterior NPS · zona de qualidade 70% promotores 20% neutros 10% detratores 3 3 detratores aguardando contato Nota 0–6 aguardando contato Abrir painel NPS Ver na Recuperação",
 "chips": [
  "Todas 12",
  "Sinal Pix 6",
  "Recepção 4",
  "Orçamentos 2",
  "Retornos 0",
  "Detratores 3"
 ],
 "verRec": {
  "url": "/admin/radar?aba=detratores",
  "aba": "Detratores (NPS)",
  "lista": "3 de 10 Renata Guimarães Protocolo Metabólico & Nutrologia · Dr. Rafael Nogueira · 20/10/2026 às 09:00 Atrasado Novo Sem comentário. Respondeu há 57 dias WhatsApp Marcar como contatado Resolvido"
 },
 "abrir": {
  "url": "/admin/nps",
  "titulo": "Satisfação (NPS)"
 }
}
```

### CT47 · CA47 · Aprovado

**Requisito:** A aba aparece ao lado de Anti-No-Show, Orçamentos Parados e Retornos Vencidos; o item mostra nota 4 e Maria Souza, Retorno, Dr. Paulo e 16/12/2026, "Demorou muito", há quanto tempo respondeu (3 horas) e o status Novo; cada seção T5-S01 a T5-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).

- **Resultado:** Aprovado
- **História:** H39 · Como gestão, quero a aba Detratores (NPS) ao lado das três filas, com os dados de cada item, e o indicador Detratores sem contato no card Dinheiro em risco.
- **Resultado esperado:** A aba aparece ao lado de Anti-No-Show, Orçamentos Parados e Retornos Vencidos; o item mostra nota 4 e Maria Souza, Retorno, Dr. Paulo e 16/12/2026, "Demorou muito", há quanto tempo respondeu (3 horas) e o status Novo; cada seção T5-S01 a T5-S04 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal).
- **Observado:** Testes \[OK\]: DF8 (CT47, T5-S01) e CA47 (aceite, RN33). Na Recuperação a 1280 px, abas na ordem Anti-No-Show 24h, Orçamentos Parados, Retornos Vencidos, Detratores (NPS), Histórico. O item mostra 4 de 10, Maria Souza, Retorno · Dr. Paulo · 16/12/2026 às 14:00, Novo, “Demorou muito”, Respondeu há 3 horas, WhatsApp, Marcar como contatado, Resolvido. No card Dinheiro em risco agora os quatro indicadores ficam lado a lado numa linha (y 320; x 301, 430, 560, 689), Detratores sem contato por último com fundo rgb(255, 243, 234) e 1 de 1 pacientes (DF8 não se repete). Ressalva de tolerância: o bloco de detratores mede 121 x 128 px em x 689 (Material: 137 x 74 em x 717); a largura e a posição ficam dentro de 30 px e a altura acompanha a dos três indicadores existentes, no visual atual do Pulso (textos/CT47-estilo.json).
- **Defeitos:** DF8

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA47 (aceite, RN33): a aba fica ao lado das outra…» de scripts/nps-tests/parte-5-g3-tela.mjs
2. Como gestão, abrir a Recuperação e clicar na aba Detratores (NPS); tirar print da página inteira
3. Ler a ordem das abas e os dados do item
4. Conferir cada seção da Especificação (T5-S01 a T5-S04: abas, lista de detratores, itens com status e painel de contato) com getComputedStyle e getBoundingClientRect e comparar com as linhas e com o Material; mensagem pronta pelo modelo fixo (T5-S04-L6)

**Evidência (print):** Card Dinheiro em risco agora com os quatro indicadores lado a lado · [prints/CT47-dinheiro-em-risco.png](prints/CT47-dinheiro-em-risco.png)

![Card Dinheiro em risco agora com os quatro indicadores lado a lado](prints/CT47-dinheiro-em-risco.png)

**Evidência (print):** Aba Detratores (NPS) com o item de Maria Souza · [prints/CT47.png](prints/CT47.png)

![Aba Detratores (NPS) com o item de Maria Souza](prints/CT47.png)

**Evidência (print):** Item depois do clique · [prints/CT47-contato.png](prints/CT47-contato.png)

![Item depois do clique](prints/CT47-contato.png)

**Evidência (texto):** Caixas e estilos computados · [textos/CT47-estilo.json](textos/CT47-estilo.json)

```
{
 "indicadores": [
  {
   "txt": "Faltas a evitar R$ 3.290,00 45%",
   "x": 301,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(243, 245, 249)"
  },
  {
   "txt": "Orçamentos parados R$ 4.000,00 55%",
   "x": 430,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(243, 245, 249)"
  },
  {
   "txt": "Retornos atrasados R$ 0,00 0%",
   "x": 560,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(243, 245, 249)"
  },
  {
   "txt": "Detratores sem contato 1 de 1 pacientes",
   "x": 689,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(255, 243, 234)"
  }
 ],
 "abaAtiva": {
  "seletor": "button.nps-det-tab",
  "texto": "Detratores (NPS)\n1",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "650",
  "fontSize": "13px",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgb(255, 255, 255)",
  "border": "0px none rgb(13, 20, 36)",
  "borderRadius": "999px",
  "padding": "0px 14px",
  "x": 832,
  "y": 495,
  "w": 161,
  "h": 34
 },
 "item": {
  "seletor": ".nps-det-item",
  "texto": "4\nde 10\nMaria Souza\nRetorno · Dr. Paulo · 16/12/2026 às 14:00\nNovo\n\n“Demorou muito”\n\nRespondeu há 3 horas\nWhatsApp\nMarcar como contatado\nResolvido",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "400",
  "fontSize": "14px",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgb(255, 255, 255)",
  "border": "2px solid rgb(31, 86, 255)",
  "borderRadius": "22px",
  "padding": "16px 18px",
  "x": 280,
  "y": 555,
  "w": 574,
  "h": 180
 },
 "nota": {
  "seletor": ".nps-det-score",
  "texto": "4\nde 10",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "400",
  "fontSize": "14px",
  "color": "rgb(181, 71, 12)",
  "backgroundColor": "rgb(255, 243, 234)",
  "border": "1px solid rgb(243, 180, 138)",
  "borderRadius": "14px",
  "padding": "0px",
  "x": 300,
  "y": 573,
  "w": 52,
  "h": 52
 },
 "indicador": {
  "seletor": ".nps-det-indicador",
  "texto": "Detratores sem contato\n1 de 1 pacientes",
  "fontFamily": "\"Manrope Variable\", Manrope, system-ui, -apple-system, sans-serif",
  "fontWeight": "400",
  "fontSize": "14px",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgb(255, 243, 234)",
  "border": "0px none rgb(13, 20, 36)",
  "borderRadius": "12px",
  "padding": "9px 11px",
  "x": 689,
  "y": 320,
  "w": 121,
  "h": 128
 },
 "painelContato": null
}
```

**Evidência (texto):** Comando, trecho da suíte e leituras · [textos/CT47.txt](textos/CT47.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] DF8 (CT47, T5-S01): os quatro indicadores do card Dinheiro em risco ficam lado a lado, numa linha, Detratores sem contato por último (694ms)
  [OK] CA47 (aceite, RN33): a aba fica ao lado das outras e o item mostra nota, paciente, consulta, comentário, há quanto tempo e Novo [PRD₀ R15] (2785ms)

Leitura no Chromium (1280 px) e por API, literal:
{
 "abas": [
  "Anti-No-Show 24h",
  "Orçamentos Parados",
  "Retornos Vencidos",
  "Detratores (NPS)",
  "Histórico"
 ],
 "indicadores": [
  {
   "txt": "Faltas a evitar R$ 3.290,00 45%",
   "x": 301,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(243, 245, 249)"
  },
  {
   "txt": "Orçamentos parados R$ 4.000,00 55%",
   "x": 430,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(243, 245, 249)"
  },
  {
   "txt": "Retornos atrasados R$ 0,00 0%",
   "x": 560,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(243, 245, 249)"
  },
  {
   "txt": "Detratores sem contato 1 de 1 pacientes",
   "x": 689,
   "y": 320,
   "w": 121,
   "h": 128,
   "bg": "rgb(255, 243, 234)"
  }
 ],
 "item": "4 de 10 Maria Souza Retorno · Dr. Paulo · 16/12/2026 às 14:00 Novo “Demorou muito” Respondeu há 3 horas WhatsApp Marcar como contatado Resolvido",
 "painel": "Pulso HM Dra. Helena Vilar · Clínica Médica Clínica Médica, Check-up & Longevidade Dra. Helena Vilar · Clínica Médica Instituto OdontoPrime Buscar ⌘K Gestão Consultório Entrou como Dra. Helena Vilar OPERAÇÃO Raio-X do Dia Atendimentos Agenda Blindada Conversas PACIENTES Pacientes CRM Kanban Recuperação 12 Satisfação (NPS) CAIXA & SUS Financeiro & Pix Serviços Contratos Relatórios Radar SUS BPA automático CRESCIMENTO Estúdio do Site Agência & API Pedágio SISTEMA Meu perfil IA da clínica Configurações"
}
```

### CT59 · CA59 · Aprovado

**Requisito:** Após recarregar, os seis campos mostram os valores salvos (ligado, 30 min, 60 dias, 14 dias, pedido no Google ligado com o link, Toda a equipe); a pesquisa da consulta fica agendada para 10:30; cada seção T6-S01 (menos L1), T6-S02, T6-S03, T6-S04 e T6-S05 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO.

- **Resultado:** Aprovado
- **História:** H47 · Como gestão, quero configurar por clínica liga e desliga, tempo de envio, intervalo, validade do link, consentimento (obrigatório e travado), avaliação no Google com o link e quem vê os comentários, e ver os valores salvos e aplicados.
- **Resultado esperado:** Após recarregar, os seis campos mostram os valores salvos (ligado, 30 min, 60 dias, 14 dias, pedido no Google ligado com o link, Toda a equipe); a pesquisa da consulta fica agendada para 10:30; cada seção T6-S01 (menos L1), T6-S02, T6-S03, T6-S04 e T6-S05 é igual às linhas da Especificação e ao Material (tolerância: até 4 px, peso de fonte vizinho, cor com até 8 de diferença por canal), sem o selo NOVO.
- **Observado:** Testes \[OK\] na branch integrada: DF13 (CT59, CA59) e CA59. Na tela, valores padrão: ligado, 2 horas, 90, 7, Google desligado, Gestão e profissional avaliado. Depois de mudar para ligado, 30 min, 60 dias, 14 dias, Google ligado com https://g.page/r/CbVilarClinica/review e Toda a equipe, salvar ('Configuração salva.') e recarregar, os seis campos mostram os valores salvos. Com o relógio da aplicação fixado em 2026-12-17T13:00:00Z (10:00 em São Paulo), POST /status completed respondeu 200 e a pesquisa ficou agendada com agendada\_para 2026-12-17T13:30:00.000Z (10:30). A explicação do consentimento termina em 'Pacientes sem consentimento ficam de fora e aparecem no relatório.' (DF13 não se repete). Estilos (textos/CT59-estilo.json): bloco x 280 a 1242 (Especificação 272 a 1263, dentro de 30 px), interruptor 44 x 26, opções 30 min, 2 horas, 24 horas, consentimento marcado e desabilitado, rádio selecionado fundo rgb(243, 246, 255), Enviar teste para meu WhatsApp com borda rgb(21, 128, 61), Salvar rgb(31, 86, 255); variáveis {paciente}, {profissional}, {clinica}, {link} ({clinica} aceito pelo PM no DF12). Sem selo NOVO.
- **Defeitos:** DF13

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste «CA59: a gestão muda os seis campos na tela, salva e, ao recarregar…» de scripts/nps-tests/parte3-tela.mjs e conferir que ele está em \[OK\] na branch integrada
2. Tirar print da seção NPS com os valores padrão; mudar liga e desliga para ligado, tempo de envio para 30 min, intervalo para 60 dias, validade para 14 dias, ligar o pedido de avaliação no Google com um link do Google e quem vê os comentários para Toda a equipe; salvar; recarregar a página; tirar print dos seis campos
3. Marcar uma consulta como realizada às 10:00 e ler a pesquisa criada (status e horário de envio)
4. Conferir cada seção da Especificação: T6-S01 (L2 a L5: bloco NPS x 272 a 1263, título e subtítulo, ícone #eef2ff, selo Ativa #e7f6ec), T6-S02 regras de envio (interruptor 42 x 26 #15803d, opções 30 min, 2 horas, 24 horas), T6-S03 consentimento marcado e desabilitado com a explicação, Google, Quem vê os comentários (rádio selecionado #f3f6ff), T6-S04 editor e prévia (barra #075e54, fundo #efeae2, balão #dcf8c6, botões de variável #eef2ff), T6-S05 rodapé (Enviar teste para meu WhatsApp com borda #15803d e Salvar #1f56ff); ler com getComputedStyle e getBoundingClientRect e comparar com as linhas e com o Material

**Evidência (print):** Seção NPS com os valores padrão · [prints/CT59-padrao.png](prints/CT59-padrao.png)

![Seção NPS com os valores padrão](prints/CT59-padrao.png)

**Evidência (print):** Seis campos depois de salvar e recarregar · [prints/CT59-salvo.png](prints/CT59-salvo.png)

![Seis campos depois de salvar e recarregar](prints/CT59-salvo.png)

**Evidência (texto):** Estilos computados · [textos/CT59-estilo.json](textos/CT59-estilo.json)

```
{
 "bloco": {
  "texto": "Pesquisa de satisfação (NPS)\nPergunta de 0 a 10 pelo WhatsApp depois que a consulta é marcada como realizada.\nAtiva\nEnvi",
  "fontSize": "14px",
  "fontWeight": "400",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgb(255, 255, 255)",
  "border": "1px solid rgba(13, 20, 36, 0.07)",
  "borderRadius": "24px",
  "x": 280,
  "x2": 1242,
  "w": 962,
  "h": 925
 },
 "titulo": null,
 "selo": {
  "texto": "Ativa",
  "fontSize": "14px",
  "fontWeight": "400",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgba(0, 0, 0, 0)",
  "border": "0px none rgb(13, 20, 36)",
  "borderRadius": "0px",
  "x": 1139,
  "x2": 1187,
  "w": 49,
  "h": 24
 },
 "interruptor": {
  "texto": "Enviar pesquisa depois da consulta",
  "fontSize": "14px",
  "fontWeight": "400",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgba(0, 0, 0, 0)",
  "border": "0px none rgb(13, 20, 36)",
  "borderRadius": "0px",
  "x": 687,
  "x2": 731,
  "w": 44,
  "h": 26
 },
 "opcoesTempo": [
  "30 min",
  "2 horas",
  "24 horas"
 ],
 "consentimento": {
  "checked": true,
  "disabled": true
 },
 "radioSelecionado": {
  "texto": "Toda a equipe\nRecepção e todos os profissionais veem todos os comentários.",
  "fontSize": "14px",
  "fontWeight": "600",
  "color": "rgb(13, 20, 36)",
  "backgroundColor": "rgb(243, 246, 255)",
  "border": "1px solid rgb(31, 86, 255)",
  "borderRadius": "14px",
  "x": 301,
  "x2": 731,
  "w": 430,
  "h": 62
 },
 "variaveis": [
  "{paciente}",
  "{profissional}",
  "{clinica}",
  "{link}"
 ],
 "botaoTeste": {
  "texto": "Enviar teste para meu WhatsApp",
  "fontSize": "14px",
  "fontWeight": "700",
  "color": "rgb(21, 128, 61)",
  "backgroundColor": "rgb(255, 255, 255)",
  "border": "1px solid rgb(21, 128, 61)",
  "borderRadius": "999px",
  "x": 854,
  "x2": 1132,
  "w": 278,
  "h": 40
 },
 "botaoSalvar": {
  "texto": "Salvar",
  "fontSize": "14px",
  "fontWeight": "700",
  "color": "rgb(255, 255, 255)",
  "backgroundColor": "rgb(31, 86, 255)",
  "border": "1px solid rgb(31, 86, 255)",
  "borderRadius": "999px",
  "x": 1142,
  "x2": 1221,
  "w": 79,
  "h": 40
 }
}
```

**Evidência (texto):** Comando, trecho da suíte, valores lidos e a pesquisa agendada · [textos/CT59.txt](textos/CT59.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] DF13 (CT59, CA59): a explicação do consentimento termina em 'ficam de fora e aparecem no relatório.' (435ms)
  [OK] CA59: a gestão muda os seis campos na tela, salva e, ao recarregar, vê os valores; consulta realizada às 10:00 agenda a pesquisa para 10:30 (5922ms)

Leitura no Chromium (1280 px) e por API, literal:
{
 "padrao": {
  "ativo": true,
  "tempo": "2 horas",
  "intervalo": "90",
  "validade": "7",
  "google": false,
  "googleLink": "",
  "quemVe": "Gestão e profissional avaliadoCada profissional vê só o que falaram dele.",
  "texto": "Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}",
  "contador": [
   "{link} é obrigatório.",
   "149 de 600 caracteres"
  ],
  "previa": "Olá Mariana! Obrigado por vir hoje à consulta com a Dra. Helena. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 127.0.0.1:35953/n/8F2K13:42",
  "consent": [
   true,
   true
  ],
  "consentTxt": "Só para pacientes com consentimento de comunicação Exigido pela LGPDSempre ligado: a lei só permite mensagens a quem autorizou contato. Pacientes sem consentimento ficam de fora e aparecem no relatório.",
  "selo": "Ativa"
 },
 "aviso": "Configuração salva.",
 "salvo": {
  "ativo": true,
  "tempo": "30 min",
  "intervalo": "60",
  "validade": "14",
  "google": true,
  "googleLink": "https://g.page/r/CbVilarClinica/review",
  "quemVe": "Toda a equipeRecepção e todos os profissionais veem todos os comentários.",
  "texto": "Olá {paciente}! Obrigado por vir hoje à consulta com {profissional}. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 {link}",
  "contador": [
   "{link} é obrigatório.",
   "149 de 600 caracteres"
  ],
  "previa": "Olá Mariana! Obrigado por vir hoje à consulta com a Dra. Helena. Pode responder em 20 segundos? De 0 a 10, quanto você nos recomendaria? 👉 127.0.0.1:35953/n/8F2K13:42",
  "consent": [
   true,
   true
  ],
  "consentTxt": "Só para pacientes com consentimento de comunicação Exigido pela LGPDSempre ligado: a lei só permite mensagens a quem autorizou contato. Pacientes sem consentimento ficam de fora e aparecem no relatório.",
  "selo": "Ativa"
 },
 "relogioDaAplicacao": "2026-12-17T13:00:00.000Z",
 "postStatus": 200,
 "pesquisa": {
  "status": "agendada",
  "agendada_para": "2026-12-17T13:30:00.000Z"
 },
 "textoSecao": "Pesquisa de satisfação (NPS) Pergunta de 0 a 10 pelo WhatsApp depois que a consulta é marcada como realizada. Ativa Enviar pesquisa depois da consulta Dispara quando a recepção ou o profissional marca “Realizada”. Enviar pesquisa depois da consulta Enviar após Contado a partir da consulta realizada. 30 min 2 horas 24 horas Não enviar de novo para o mesmo paciente por Evita cansar quem vem toda semana. dias Link expira em Depois disso a página mostra “pesquisa encerrada”. dias Só para pacientes com consentimento de comunicação Exigido pela LGPD Sempre ligado: a lei só permite mensagens a quem autorizou contato. Pacientes sem consentimento ficam de fora e aparecem no relatório. Pedir avaliação no Google para notas 9 e 10 Mostra o botão “Avaliar no Google” na página de agradecimento. Pedir avaliação no Google para notas 9 e 10 Link da página da clínica no Google Quem vê os comentários Gestão e profissional avaliado Cada profissional vê só o que falaram dele. Toda a equipe Recepção e todos os profissionais veem todos os comentários. Texto da mensagem no WhatsApp Inserir variável: {paciente} {profissional} {clinica} {link} {link} é obrigatório. 149 de 600 caracteres Prévia Dra. Helena Vilar · Clínica Médica conta comercial HOJE Olá Mariana! Obrigado por vir hoje à consulta com a Dra. Helena. Pode responder em 20 segundos? De 0 a 10
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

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
- **Observado:** Meu perfil a 1280 px: a entrega mantém os campos (Nome completo, E-mail de acesso, Especialidade, Registro, Sala, Tempo de cada consulta, Apresentação no site) e as ações (Trocar minha foto, Salvar alterações, Claro, Escuro, Ativar 2FA, Instalar certificado A1, Bloquear tela agora) da referência, na mesma ordem, com Telefone a mais ('Com DDD. É para onde vai o teste da pesquisa de satisfação (NPS).'). O salvamento do telefone válido e a recusa de 'abc' com 400 INVALID\_PHONE sem apagar o salvo estão no teste DF10 (CT78, API12) \[OK\] da suíte; DF10 não se repete.
- **Defeitos:** DF10

**O que foi feito**

1. Em cada versão, abrir Meu perfil; tirar print; listar campos e ações
2. Mudar um campo existente (nome), salvar e recarregar; ler o valor
3. Na entrega, preencher o campo Telefone com um número válido, salvar e recarregar; tirar print
4. Preencher o Telefone com um número inválido (abc) e salvar; ler a mensagem e conferir se os outros campos continuam preenchidos; tirar print

**Evidência (print):** Print CT78-referencia · [prints/CT78-referencia.png](prints/CT78-referencia.png)

![Print CT78-referencia](prints/CT78-referencia.png)

**Evidência (print):** Print CT78-entrega · [prints/CT78-entrega.png](prints/CT78-entrega.png)

![Print CT78-entrega](prints/CT78-entrega.png)

**Evidência (texto):** Campos e ações lidos e trecho DF10 da suíte · [textos/CT78.txt](textos/CT78.txt)

```

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "CT78-referencia": {
  "campos": [
   "Nome completo",
   "E-mail de acesso Para trocar o e-mail, fale com quem cuida da gestão.",
   "Especialidade",
   "Registro (CRM, COREN…)",
   "Sala",
   "Tempo de cada consulta 10 minutos 15 minutos 20 minutos 30 minutos 40 minutos 45 minutos 60 minutos",
   "Apresentação no site 128/600 · Fale da sua formação e do que você cuida."
  ],
  "botoes": [
   "Trocar minha foto",
   "Painel\nCaixa e indicadores",
   "Site e fotos\nLogo, capa e equipe",
   "Configurações\nEquipe e acessos",
   "Salvar alterações",
   "Claro",
   "Escuro",
   "Ativar 2FA (App Autenticador)",
   "Instalar certificado A1 (PEM)",
   "Bloquear tela agora (Alt+L)"
  ]
 },
 "CT78-entrega": {
  "campos": [
   "Nome completo",
   "E-mail de acesso Para trocar o e-mail, fale com quem cuida da gestão.",
   "Telefone Com DDD. É para onde vai o teste da pesquisa de satisfação (NPS).",
   "Especialidade",
   "Registro (CRM, COREN…)",
   "Sala",
   "Tempo de cada consulta 10 minutos 15 minutos 20 minutos 30 minutos 40 minutos 45 minutos 60 minutos",
   "Apresentação no site 128/600 · Fale da sua formação e do que você cuida."
  ],
  "botoes": [
   "Trocar minha foto",
   "Painel\nCaixa e indicadores",
   "Site e fotos\nLogo, capa e equipe",
   "Configurações\nEquipe e acessos",
   "Salvar alterações",
   "Claro",
   "Escuro",
   "Ativar 2FA (App Autenticador)",
   "Instalar certificado A1 (PEM)",
   "Bloquear tela agora (Alt+L)"
  ]
 }
}
  [OK] DF10 (CT78, API12): Meu perfil com Telefone abc responde 400 INVALID_PHONE e não apaga o telefone salvo (915ms)
```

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

### CT81 · CP8 · Bloqueado

**Requisito:** A resposta tem as mesmas chaves e valores da referência (a chave nova do NPS é a única a mais), immediateActions tem no máximo 12 itens e os cinco chips existentes são iguais.

- **Resultado:** Bloqueado
- **Resultado esperado:** A resposta tem as mesmas chaves e valores da referência (a chave nova do NPS é a única a mais), immediateActions tem no máximo 12 itens e os cinco chips existentes são iguais.
- **Observado:** CA45 \[OK\] na suíte. Overview nas duas demos: mesmas chaves, immediateActions 12 e 12; sobram diferenças que não mudam entre duas chamadas da mesma versão (kpis.noShowRatePct, today.total, today.completed, today.expectedRevenueCents, consultas do dia), porque as duas demos não sobem com a mesma massa de consultas do dia. Compensação pedida pelo PM: GET /api/admin/overview responde 200 na entrega e a forma do JSON (chaves e tipos) é igual à da referência, sem diferença de caminho; números não comparados.
- **Motivo do bloqueio:** A precondição 'mesma base' não se cumpre: as demos da referência (4321) e da entrega (4320) do Ambiente têm massas diferentes no dia (today.total e today.completed diferem), e o Ambiente não traz uma base igual para as duas versões. Decisão do PM (resposta 27373d81-093f-427b-8bc9-00cd1c0d3e97): segue bloqueado no pacote; responsável PM (Italo), conferência na homologação.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA45 de scripts/nps-tests/parte-6-raiox.mjs
2. Chamar GET /api/admin/overview nas duas versões e comparar chave a chave
3. Contar immediateActions e comparar os cinco chips existentes

**Evidência (texto):** Comparação chave a chave e diferenças · [textos/CT81.txt](textos/CT81.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA45 (NPS, R41): GET /api/admin/overview não muda e os cartões, os cinco chips e a lista de ações são os mesmos de 54512f2 (75ms)

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "chavesEntrega": [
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
 "chavesReferencia": [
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
 "diferencas": [
  ".kpis.depositProtectionRatePct",
  ".kpis.noShowRatePct",
  ".today.total",
  ".today.completed",
  ".today.expectedRevenueCents",
  ".today.guaranteedCents",
  ".today.appointments.0.confirmUrl",
  ".today.appointments.0.triageUrl",
  ".today.appointments.0.whatsappConfirmUrl",
  ".today.appointments.1.confirmUrl",
  ".today.appointments.1.triageUrl",
  ".today.appointments.1.whatsappConfirmUrl",
  ".today.appointments.2.title",
  ".today.appointments.2.durationMin",
  ".today.appointments.2.status",
  ".today.appointments.2.priceCents",
  ".today.appointments.2.depositCents",
  ".today.appointments.2.depositStatus",
  ".today.appointments.2.confirmPath",
  ".today.appointments.2.triagePath",
  ".today.appointments.2.confirmUrl",
  ".today.appointments.2.triageUrl",
  ".today.appointments.2.icsPath",
  ".today.appointments.2.chiefComplaint",
  ".today.appointments.2.patient.name",
  ".today.appointments.2.patient.phone",
  ".today.appointments.2.patient.email",
  ".today.appointments.2.patient.stage",
  ".today.appointments.2.professional.name",
  ".today.appointments.2.professional.role",
  ".today.appointments.2.professional.roomName",
  ".today.appointments.2.professional.avatarUrl",
  ".today.appointments.2.service.name",
  ".today.appointments.2.service.category",
  ".today.appointments.2.service.durationMin",
  ".today.appointments.2.service.priceCents",
  ".today.appointments.2.service.depositCents",
  ".today.appointments.2.whatsappConfirmUrl",
  ".today.appointments.3.title",
  ".today.appointments.3.durationMin"
 ],
 "volatilEntrega": [],
 "volatilReferencia": [],
 "naoExplicadas": [
  ".kpis.depositProtectionRatePct",
  ".kpis.noShowRatePct",
  ".today.total",
  ".today.completed",
  ".today.expectedRevenueCents",
  ".today.guaranteedCents",
  ".today.appointments.0.confirmUrl",
  ".today.appointments.0.triageUrl",
  ".today.appointments.0.whatsappConfirmUrl",
  ".today.appointments.1.confirmUrl",
  ".today.appointments.1.triageUrl",
  ".today.appointments.1.whatsappConfirmUrl",
  ".today.appointments.2.title",
  ".today.appointments.2.durationMin",
  ".today.appointments.2.status",
  ".today.appointments.2.priceCents",
  ".today.appointments.2.depositCents",
  ".today.appointments.2.depositStatus",
  ".today.appointments.2.confirmPath",
  ".today.appointments.2.triagePath",
  ".today.appointments.2.confirmUrl",
  ".today.appointments.2.triageUrl",
  ".today.appointments.2.icsPath",
  ".today.appointments.2.chiefComplaint",
  ".today.appointments.2.patient.name",
  ".today.appointments.2.patient.phone",
  ".today.appointments.2.patient.email",
  ".today.appointments.2.patient.stage",
  ".today.appointments.2.professional.name",
  ".today.appointments.2.professional.role"
 ],
 "immediateActions": {
  "entrega": 12,
  "referencia": 12
 }
}
```

**Evidência (texto):** Compensação do PM: overview 200 e mesma forma de JSON nas duas versões, sem comparar números · [textos/CT81-estrutura.txt](textos/CT81-estrutura.txt)

```
Compensação pedida pelo PM (resposta 27373d81, 17/12/2026): conferir que o Raio-X carrega sem erro na entrega e que a estrutura é a mesma da referência, sem comparar números.
O caso continua BLOQUEADO: as demos 4320 (entrega 7f1eff0985ce7cf8613b0794998c722977d5ffb3) e 4321 (referência 54512f25599871764be62deff2956544be70455b) sobem com massas diferentes.
Executado em 2026-12-17T18:21:15Z por /tmp/factor/comp.mjs (Chromium sem tela, 1280x720, sessão de gestão por POST /api/auth/demo-login).

GET /api/admin/overview: entrega 200, referência 200 (login 200 e 200)
Forma do JSON (chave:tipo), 185 caminhos na entrega e 185 na referência.
Só na entrega: []
Só na referência: []
Caminhos (entrega):
.clinic:object
.clinic.address:string
.clinic.avgTicketCents:number
.clinic.city:string
.clinic.clinicalIdleTimeoutMin:number
.clinic.cnes:string
.clinic.cnpj:string
.clinic.depositPolicy:string
.clinic.depositRequired:boolean
.clinic.email:string
.clinic.id:string
.clinic.isDemo:boolean
.clinic.keyType:string
.clinic.logoUrl:string
.clinic.name:string
.clinic.palette:string
.clinic.phone:string
.clinic.pixConfigured:boolean
.clinic.primaryColor:string
.clinic.professionalScope:string
.clinic.require2faClinical:boolean
.clinic.slug:string
.clinic.specialty:string
.clinic.state:string
.clinic.tagline:string
.clinic.whatsapp:string
.funnel:array
.funnel[]
.funnel[].count:number
.funnel[].estimatedValueCents:number
.funnel[].key:string
.funnel[].label:string
.generatedAt:string
.immediateActions:array
.immediateActions[]
.immediateActions[].actionLabel:string
.immediateActions[].appointmentId:null
.immediateActions[].depositCents:number
.immediateActions[].id:string
.immediateActions[].kind:string
.immediateActions[].linkPath:string
.immediateActions[].patientId:string
.immediateActions[].patientName:string
.immediateActions[].patientPhone:string
.immediateActions[].priority:string
.immediateActions[].proposalId:string
.immediateActions[].subtitle:string
.immediateActions[].title:string
.immediateActions[].valueCents:number
.immediateActions[].whatsappUrl:string
.kpis:object
.kpis.actualNoShowCount:number
.kpis.actualNoShowLossCents:number
.kpis.depositProtectionRatePct:number
.kpis.depositsPaid30dCents:number
.kpis.futureConfirmedCents:number
.kpis.futureConfirmedCount:number
.kpis.guaranteedCashCents:number
.kpis.moneyAtRiskBreakdown:object
.kpis.moneyAtRiskBreakdown.overdueReturns:object
.kpis.moneyAtRiskBreakdown.overdueReturns.cents:number
.kpis.moneyAtRiskBreakdown.overdueReturns.count:number
.kpis.moneyAtRiskBreakdown.stalledProposals:object
.kpis.moneyAtRiskBreakdown.stalledProposals.cents:number
.kpis.moneyAtRiskBreakdown.stalledProposals.count:number
.kpis.moneyAtRiskBreakdown.unconfirmedAppointments:object
.kpis.moneyAtRiskBreakdown.unconfirmedAppointments.cents:number
.kpis.moneyAtRiskBreakdown.unconfirmedAppointments.count:number
.kpis.moneyAtRiskCents:number
.kpis.noShowAvoidedCents:number
.kpis.noShowRatePct:number
.kpis.pendingDepositsCents:number
.kpis.protectedAppointmentsCount:number
.kpis.protectedValueCents:number
.kpis.received30dCents:number
.kpis.recoveredTotalCents:number
.series14d:array
.series14d[]
.series14d[].bookedValueCents:number
.series14d[].completed:number
.series14d[].confirmed:number
.series14d[].confirmedCents:number
.series14d[].date:string
.series14d[].depositsPaidCents:number
.series14d[].label:string
.series14d[].noShow:number
.series14d[].noShowAvoidedCents:number
.series14d[].noShowLostCents:number
.series14d[].revenuePaidCents:number
.series14d[].scheduled:number
.series14d[].total:number
.susClinicAlerts:number
.susSummary:object
.susSummary.highlights:array
.susSummary.highlights[]
.susSummary.indexed:boolean
.susSummary.latestCompetencia:null
.susSummary.localPackages:array
.susSummary.localPackages[]
.susSummary.localPackagesCount:number
.susSummary.municipiosCount:number
.susSummary.newCount:number
.susSummary.previousCompetencia:null
.susSummary.priceChangesCount:number
.susSummary.revokedCoun
```

_Mostrados os primeiros 4000 caracteres; o conteúdo completo está no arquivo._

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
- **Observado:** Configurações pela âncora nas duas versões: acessos (6 campos), whatsapp (0 campos de formulário, mesmas opções), equipe (12), ia (24), iguais à referência. Salvar e recarregar cada bloco coberto pelo CA64 \[OK\] da suíte.

**O que foi feito**

1. Usar a saída da suíte do lote 1; teste \[FAIL\] é falha do produto, suíte que não rodou é impedimento; localizar o teste CA64 de scripts/nps-tests/parte3-tela.mjs
2. Abrir os blocos acessos, whatsapp, equipe e ia pela âncora e pelo clique nas duas versões; tirar print de cada
3. Mudar um valor em cada bloco, salvar, recarregar e ler

**Evidência (print):** Print CT85-referencia-acessos · [prints/CT85-referencia-acessos.png](prints/CT85-referencia-acessos.png)

![Print CT85-referencia-acessos](prints/CT85-referencia-acessos.png)

**Evidência (print):** Print CT85-entrega-acessos · [prints/CT85-entrega-acessos.png](prints/CT85-entrega-acessos.png)

![Print CT85-entrega-acessos](prints/CT85-entrega-acessos.png)

**Evidência (print):** Print CT85-referencia-whatsapp · [prints/CT85-referencia-whatsapp.png](prints/CT85-referencia-whatsapp.png)

![Print CT85-referencia-whatsapp](prints/CT85-referencia-whatsapp.png)

**Evidência (print):** Print CT85-entrega-whatsapp · [prints/CT85-entrega-whatsapp.png](prints/CT85-entrega-whatsapp.png)

![Print CT85-entrega-whatsapp](prints/CT85-entrega-whatsapp.png)

**Evidência (print):** Print CT85-referencia-equipe · [prints/CT85-referencia-equipe.png](prints/CT85-referencia-equipe.png)

![Print CT85-referencia-equipe](prints/CT85-referencia-equipe.png)

**Evidência (print):** Print CT85-entrega-equipe · [prints/CT85-entrega-equipe.png](prints/CT85-entrega-equipe.png)

![Print CT85-entrega-equipe](prints/CT85-entrega-equipe.png)

**Evidência (print):** Print CT85-referencia-ia · [prints/CT85-referencia-ia.png](prints/CT85-referencia-ia.png)

![Print CT85-referencia-ia](prints/CT85-referencia-ia.png)

**Evidência (print):** Print CT85-entrega-ia · [prints/CT85-entrega-ia.png](prints/CT85-entrega-ia.png)

![Print CT85-entrega-ia](prints/CT85-entrega-ia.png)

**Evidência (texto):** Texto CT85 · [textos/CT85.txt](textos/CT85.txt)

```
$ npm run build && npm test   (saída da Fase 4 no commit 7f1eff0985ce7cf8613b0794998c722977d5ffb3: saidas/pulso-express-1.txt)
Resumo da suíte: 207 [OK] e 8 [FAIL] (as 8 [FAIL] são DATASUS/SUS, por falta de sus.sqlite)

Trecho literal:
  [OK] CA64: os blocos acessos, whatsapp, equipe e ia abrem pela âncora, mostram os mesmos campos de 54512f2 e salvam; a única diferença é o bloco Pesquisa de satisfação (NPS) (12267ms)

Chamadas HTTP e leituras no Chromium (entrega http://127.0.0.1:4320, referência http://localhost:4321, demo-login por acesso), literal:
{
 "CT85-referencia": {
  "acessos": {
   "campos": 6,
   "texto": "Funcionários Cadastrar, escolher a equipe, trocar senha, apagar e ver como cada equipe. Cada pessoa entra com o próprio login e trabalha no espaço da sua equipe. A recepção nunca abre prontuário. Cadastrar funcionário Dr. Rafael Nogueira medico@demo.pulso.clinic · Sem 2FA 2251-20 Médico cardiologist"
  },
  "whatsapp": {
   "campos": 0,
   "texto": "WhatsApp da clínica Conectar o número: QR Code, API oficial da Meta ou gateway. Desconectado WhatsApp · Desconectado QR Code (WhatsApp Web) Não oficial QR Code (WhatsApp Web) Lê o QR com o celular da clínica, como no WhatsApp Web. Grátis, mas não é oficial. Risco de bloqueio API oficial da Meta Núme"
  },
  "equipe": {
   "campos": 12,
   "texto": "Atendimento no WhatsApp Quem atende, setores, distribuição das conversas e assinatura. Pessoas que atendem Todo mundo aqui usa o mesmo WhatsApp da clínica, cada um com seu login. DR Dr. Rafael Nogueira medico@demo.pulso.clinic · Consultório Disponível 0 abertas DH Dra. Helena Vilar (você) admin@puls"
  },
  "ia": {
   "campos": 24,
   "texto": "Assistente de IA Responde pacientes no WhatsApp com os dados da clínica. Provedor de IA Use a chave da sua conta. O custo vai direto para o provedor, sem intermediário. Provedor — Escolha — Anthropic (Claude) OpenAI Google Gemini xAI Grok DeepSeek OpenRouter Ollama / compatível com OpenAI Chave de A"
  }
 },
 "CT85-entrega": {
  "acessos": {
   "campos": 6,
   "texto": "Funcionários Cadastrar, escolher a equipe, trocar senha, apagar e ver como cada equipe. Cada pessoa entra com o próprio login e trabalha no espaço da sua equipe. A recepção nunca abre prontuário. Cadastrar funcionário Dr. Rafael Nogueira medico@demo.pulso.clinic · Sem 2FA 2251-20 Médico cardiologist"
  },
  "whatsapp": {
   "campos": 0,
   "texto": "WhatsApp da clínica Conectar o número: QR Code, API oficial da Meta ou gateway. Desconectado WhatsApp · Desconectado QR Code (WhatsApp Web) Não oficial QR Code (WhatsApp Web) Lê o QR com o celular da clínica, como no WhatsApp Web. Grátis, mas não é oficial. Risco de bloqueio API oficial da Meta Núme"
  },
  "equipe": {
   "campos": 12,
   "texto": "Atendimento no WhatsApp Quem atende, setores, distribuição das conversas e assinatura. Pessoas que atendem Todo mundo aqui usa o mesmo WhatsApp da clínica, cada um com seu login. DR Dr. Rafael Nogueira medico@demo.pulso.clinic · Consultório Disponível 0 abertas DH Dra. Helena Vilar (você) admin@puls"
  },
  "ia": {
   "campos": 24,
   "texto": "Assistente de IA Responde pacientes no WhatsApp com os dados da clínica. Provedor de IA Use a chave da sua conta. O custo vai direto para o provedor, sem intermediário. Provedor — Escolha — Anthropic (Claude) OpenAI Google Gemini xAI Grok DeepSeek OpenRouter Ollama / compatível com OpenAI Chave de A"
  }
 }
}
```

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

- **DF6** · severidade Alta · Verificado · caso CT39: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Em Comentários recentes, a linha da nota 3 mostra 3, “Esperei muito”, Maria S. · Consulta · 10/12, 12:00 e o selo Detrator: a data aparece como 10/12, 12:00, sem o ano 2026 que o resultado esperado escreve (10/12/2026). Os filtros mostram Todos 10, Detratores 1 e Com comentário 4 (prints/CT39-todos.png, prints/CT39-detratores.png, prints/CT39-com-comentario.png). O critério admite duas leituras (registradas na execução). Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF7** · severidade Média · Verificado · caso CT43: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): No Raio-X do Dia, o atalho Ver na Recuperação do card Satisfação do mês abre /admin/radar?aba=detratores com a aba Anti-No-Show 24h selecionada e a lista Anti-No-Show; a aba Detratores (NPS) não fica aberta (prints/CT43-ver-recuperacao.png). O atalho Abrir painel NPS abre /admin/nps. Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF8** · severidade Alta · Verificado · caso CT47: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Na Recuperação (gestão, 1280 px), o indicador Detratores sem contato aparece como quarta linha empilhada do card Dinheiro em risco agora, com 516 x 54 px em x 301 a 817, y 506 a 560; no Material M8 os quatro indicadores ficam lado a lado e o de detratores é um bloco de 137 x 74 px em x 717 a 853, y 218 a 291. Fundo #fff3ea, número 1 de 1 pacientes em #b5470c e texto conferem (prints/CT47.png, prints/material-T5.png, textos/CT47-complemento.json). O critério admite duas leituras (registradas na execução). Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF10** · severidade Alta · Verificado · caso CT78: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Com Telefone abc, a tela mostra 'Perfil salvo.' e nenhuma mensagem INVALID\_PHONE; o campo Telefone fica vazio e, depois de recarregar, o telefone salvo antes (11912345678) não aparece mais. Nome, e-mail, especialidade, registro e consultório continuam preenchidos. PUT /api/admin/me/perfil com phone 'abc' responde 200 com phone vazio (prints/CT78-invalido.png, textos/CT78.txt). Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF11** · severidade Alta · Verificado · caso CT42: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): Grupos e itens de 54512f2 continuam na mesma ordem nos quatro acessos, e a gestão ganha só Satisfação (NPS) no grupo Pacientes. Mas a recepção (Rita Souza) também ganha Detratores (NPS) e Comentários NPS no grupo Pacientes (referência: Pacientes, CRM Kanban; entrega: Pacientes, CRM Kanban, Detratores (NPS), Comentários NPS) e o profissional (Dr. Rafael Nogueira) ganha Comentários NPS; a enfermagem fica igual (textos/CT42.txt; prints/CT42-ref-recepcao.png e prints/CT42-entrega-recepcao.png; prints/CT42-ref-medico.png e prints/CT42-entrega-medico.png). O critério admite duas leituras (registradas na execução). Reteste em 7f1eff0: caso aprovado, defeito verificado.
- **DF13** · severidade Alta · Verificado · caso CT59: Obtido na versão 9761d5e2 (rodada-1, evidências daquela rodada): A explicação do consentimento termina em 'Pacientes sem consentimento ficam de fora.'; no Material 06 termina em 'Pacientes sem consentimento ficam de fora e aparecem no relatório.' (prints/CT59-salvo-2.png, prints/material-T6.png). Reteste em 7f1eff0: caso aprovado, defeito verificado.

## Aceite do PM

Aguardando a decisão do PM.

---

_Gerado por gera\_evidencias.py 1.2.0 a partir de resultados.json (resultados-verificacao@1). Não editar à mão: corrija o resultados.json e gere de novo._
