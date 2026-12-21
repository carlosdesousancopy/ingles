# Fila de lições do Tenente Albu

- O Albu grava aqui, uma vez por semana, as lições da semana (meta: 7), no formato de `fonte/modelo-licao.md`.
  Nome: número de ordem com 3 dígitos e o rótulo, por exemplo `004-bloco1-diaB.md`. A fila sai em ordem de nome.
- Nada daqui aparece no app. O app mostra só o que já foi publicado em `data/content.json`.
- Quando o Carlos toca em "Lesson done" no app e cria o aviso no GitHub ("Done: <id>"), a Ação
  `liberar-licao` publica a PRÓXIMA lição da fila no app e move o arquivo para `publicadas/`.
  Enquanto a lição atual não estiver feita, nada novo é liberado.
- `feitas.txt`: uma linha por lição que o Carlos terminou (id e data). Escrito pela Ação.
- Às 11h (Toronto), a Ação `aviso-11h` abre um aviso no GitHub dizendo qual é a lição do dia.
- Repositório público: só conteúdo de ensino. Nada de saúde, dinheiro, família ou vida pessoal.
