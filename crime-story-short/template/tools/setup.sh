#!/usr/bin/env bash
# One-time setup of the free toolchain (no paid services, no API keys). Verified on Linux, python 3.13, node 22.
set -euo pipefail
VENV="${CRIME_SHORT_VENV:-$HOME/.venvs/crime-short}"
command -v uv >/dev/null || pip install uv
uv venv -q "$VENV" && . "$VENV/bin/activate" && uv pip install -q piper-tts numpy scipy
mkdir -p "$HOME/.cache/piper" && cd "$HOME/.cache/piper"
# CC0 Russian male voice (see model card on huggingface.co/rhasspy/piper-voices: ru_RU/denis, dataset licence CC0)
for ext in onnx onnx.json; do [ -f ru_RU-denis-medium.$ext ] || curl -sL -o ru_RU-denis-medium.$ext "https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU/denis/medium/ru_RU-denis-medium.$ext"; done
echo "OK. venv: $VENV   voice: $HOME/.cache/piper/ru_RU-denis-medium.onnx"
echo "Needs: node>=20, ffmpeg, google-chrome (use --browser-executable), network access to pypi.org, registry.npmjs.org, huggingface.co"
