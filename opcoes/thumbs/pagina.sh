#!/bin/bash
# pagina.sh <arquivo.html> <saida-prefixo> : página INTEIRA em 1366 e 390 (para conferir as partes de baixo). Um Chrome por vez.
flock /tmp/claude-1000/s/245256645189/scratchpad/chrome.lock node /home/kennedy/site-beatriz-gomes/opcoes/thumbs/pagina.cjs "$1" "$2"
