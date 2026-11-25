#!/usr/bin/env bash
#
# sync-addon.sh - copia o dist/ do @sk-ui/core para dentro de um addon Sankhya.
#
# O build do Add-on Studio nao roda npm install: o addon consome um dist/
# versionado, commitado junto com o codigo dele. Este script evita que essa
# copia seja feita a mao (e, portanto, divirja).
#
#   ./tools/sync-addon.sh ~/Github/sk-tecnologia/addon/modulo-manutecao-skms-all-addon
#
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$RAIZ/packages/core/dist"

if [ $# -lt 1 ]; then
    echo "uso: $0 <caminho-do-addon>" >&2
    exit 1
fi

ADDON="$1"
DESTINO="$ADDON/vc/src/main/webapp/components/sk-ui"

if [ ! -d "$ADDON/vc/src/main/webapp/components" ]; then
    echo "erro: '$ADDON' nao parece um addon Sankhya (falta vc/src/main/webapp/components)" >&2
    exit 1
fi

if [ ! -f "$DIST/sk-ui.global.js" ]; then
    echo "erro: dist/ nao construido - rode 'npm run build' antes" >&2
    exit 1
fi

VERSAO="$(node -p "require('$RAIZ/packages/core/package.json').version")"

mkdir -p "$DESTINO"
cp "$DIST/sk-ui.global.js" "$DESTINO/"
cp "$DIST/sk-ui.css" "$DESTINO/"
echo "$VERSAO" > "$DESTINO/VERSION"

echo "sk-ui $VERSAO copiado para $DESTINO"
echo
echo "No launcher da tela:"
echo "  .include:  <link rel=\"stylesheet\" href=\"components/sk-ui/sk-ui.css\"></link>"
echo "  .body:     <script type=\"text/javascript\" src=\"components/sk-ui/sk-ui.global.js\"></script>"
