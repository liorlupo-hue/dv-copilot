#!/bin/sh
# Copies the shared chat code into each Japan site (each is its own Vercel project with its own root).
cd "$(dirname "$0")/../.."
for s in kakuochi japan-car-help; do
  mkdir -p sites/$s/lib
  cp lib/ai.js tools/chat/chatcore.js sites/$s/lib/
  cp public/chat.js sites/$s/chat.js
done
