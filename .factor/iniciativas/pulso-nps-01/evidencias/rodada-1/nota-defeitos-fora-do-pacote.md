# Nota: Defeitos registrados que ficaram fora do pacote (rodada-1)

O PM decidiu em 17/12/2026 (Resposta do PM 5b30b74a-5559-4cac-84f5-ec7d66964699) que os dois registros abaixo ficam fora do pacote por serem duplicados. Nenhum dos dois foi apagado e ambos continuam na ontologia.

| Id do Defeito | Código registrado | Severidade | Caso | Execução de origem | Motivo |
|---|---|---|---|---|---|
| 4a04075f-aa47-4173-ba32-f2e1bd340694 | DF3 | média | CT30 | a9cb1f84-23ac-4793-8737-3e1db36d7a89 | Duplicado do DF3 de alta (79230106-fbc8-4e48-af72-fbd96e784540) somado ao DF5 (bbab6526-1632-4ff3-bbd1-6a47841c55d6) |
| 1256cad9-2afa-40bb-af40-4db7e4fce15b | DF4 | baixa | CT39 | fe63728b-7385-4e4c-b323-cd537e9d3dd3 | Duplicado do DF6 (08203e18-3fdb-4a1e-a38a-52f6c8e660f8) |

Os códigos DF3 e DF4 do pacote correspondem aos registros de severidade alta do CT30: 79230106-fbc8-4e48-af72-fbd96e784540 e d5b8918a-6a9a-4533-a6d8-2a44e205d03b, ambos com origem na execução 854e1d58-ab58-4e0c-b8e7-3775858ae249.

Duas evidências foram refeitas para o pacote. Os arquivos originais continuam na pasta e não foram sobrescritos.
- `gifs/H41-2.gif`: os 7 quadros de `quadros/H41/`, ajustados ao mesmo tamanho (960 x 825). O `gifs/H41.gif` original tinha um quadro só.
- `prints/material-T4-2.png`: cópia de `prints/material-T4.png` comprimida por pngquant. O original tinha 497 KB, acima do teto de 300 KB.
