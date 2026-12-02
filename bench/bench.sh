#!/usr/bin/env bash
# Runs the GPU bench on this machine. Downloads one Python file next to this script and runs it; nothing is uploaded.
set -euo pipefail
command -v nvidia-smi >/dev/null || { echo "No NVIDIA GPU found (nvidia-smi is missing)."; exit 1; }
command -v python3 >/dev/null || { echo "python3 is needed."; exit 1; }
BASE="${BENCH_BASE:-https://voltragpu.com/bench}"
DIR="$(mktemp -d)"; trap 'rm -rf "$DIR"' EXIT
curl -fsSL "$BASE/bench.py" -o "$DIR/bench.py"
python3 "$DIR/bench.py"
