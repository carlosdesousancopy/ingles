# Como uma lição nova do Tenente entra no app

1. O Tenente Albu salva a lição em `protocolo/ingles/aulas/` no projeto Green Beret Protocol, no formato de `modelo-licao.md`. Ele só manda lição nova às 11h se o Carlos terminou a anterior.
2. A rotina (pouco depois das 11h) procura um arquivo de lição novo nessa pasta.
3. Se houver, copia o arquivo para cá e roda: `bash fonte/publicar.sh caminho/da/licao.md`
   - `JA_EXISTE <id>`: a lição já está no app, nada a fazer.
   - `NOVA_AULA <id>`: áudio, PDFs e conteúdo gerados.
4. Faz commit e push para `main`. O GitHub Pages atualiza o site em um ou dois minutos.
5. No celular, o app abre direto na aula nova.

O Carlos avisa o Tenente que terminou com o botão "Concluí a aula: avisar o Tenente" na tela Hoje.
