#!/bin/bash
# Coloca uma lição nova do Tenente no app. Uso: bash fonte/publicar.sh caminho/da/licao.md
# Gera áudio (Kokoro), conteúdo e PDFs. Não envia nada ao GitHub: o commit e o push são feitos depois.
set -euo pipefail
cd "$(dirname "$0")"
pip install -q -r requirements.txt >/dev/null 2>&1 || true
ID=$(python3 importar_aula.py "$1")
case "$ID" in JA_EXISTE*) echo "$ID"; exit 0;; esac
python3 build_audio.py "$ID"
python3 build_content.py
python3 build_pdf.py
echo "NOVA_AULA $ID"
