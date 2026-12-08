#!/bin/bash
# shot.sh <NN> : prints do topo (computador 1366x1500 e celular 390x1100) + checagem de rolagem lateral em 320/360/390/768.
# Um Chrome por vez (flock), por causa da RAM do notebook.
cd "$(dirname "$0")"
flock /tmp/claude-1000/s/245256645189/scratchpad/chrome.lock node thumbs.cjs .. . "$1" && flock /tmp/claude-1000/s/245256645189/scratchpad/chrome.lock node checa.cjs ../op$(printf %02d $((10#$1)))-*.html
