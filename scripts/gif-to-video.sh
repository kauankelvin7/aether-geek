#!/usr/bin/env bash
# Converte um arquivo .gif pesado em loop MP4 (H.264) + WebM (VP9) + poster WebP
# para o bloco GifLoop (PROMPT Seção 9.3).
# Uso: ./scripts/gif-to-video.sh entrada.gif public/media/meu-clipe

set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Uso: $0 <entrada.gif> <prefixo-saida-sem-extensao>"
  exit 1
fi

INPUT="$1"
OUT_PREFIX="$2"

mkdir -p "$(dirname "$OUT_PREFIX")"

# MP4 leve (compatibilidade universal + Safari)
ffmpeg -y -i "$INPUT" \
  -movflags faststart -pix_fmt yuv420p \
  -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" \
  -c:v libx264 -crf 26 -preset slow -an \
  "${OUT_PREFIX}.mp4"

# WebM VP9 (menor peso em Chrome/Firefox)
ffmpeg -y -i "$INPUT" \
  -c:v libvpx-vp9 -b:v 0 -crf 34 -an \
  "${OUT_PREFIX}.webm"

# Poster estático do primeiro quadro (WebP para fallback e reduced-motion)
ffmpeg -y -i "$INPUT" -vframes 1 -q:v 80 "${OUT_PREFIX}-poster.webp"

echo "Gerado:"
echo "  ${OUT_PREFIX}.mp4"
echo "  ${OUT_PREFIX}.webm"
echo "  ${OUT_PREFIX}-poster.webp"
