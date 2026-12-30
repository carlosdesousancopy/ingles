# Inglês

App de inglês para o iPhone: aulas do Tenente Albu, linhas para copiar, pronúncia e revisão em um app só. Funciona sem internet depois de aberto uma vez.

- `index.html`, `app.js`, `speech.js`, `styles.css`, `sw.js`: o app
- `base.js`: guarda o progresso num repositório particular (`base-apps`) e junta os aparelhos. Sem a chave, o progresso fica só no aparelho. Nenhum registro nem chave entra neste repositório, que é público
- `data/content.json`: aulas, cartões e testes
- `audio/`: MP3 de cada aula (voz Kokoro), normal e devagar
- `pdf/`: aulas, linhas para copiar e testes
- `fonte/`: scripts que geram o conteúdo, os áudios e os PDFs
