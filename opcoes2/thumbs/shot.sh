#!/bin/bash
# shot.sh <NN> : prints do topo (1366x1500 e 390x1100) + rolagem lateral em 320/360/390/768/1280. Um Chrome por vez (flock).
cd "$(dirname "$0")"
flock /tmp/claude-1000/s/245256645189/scratchpad/chrome.lock node thumbs.cjs .. . "$1" && flock /tmp/claude-1000/s/245256645189/scratchpad/chrome.lock node checa.cjs ../op$(printf %02d $((10#$1)))-*.html
