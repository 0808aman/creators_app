#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TOOLS_DIR="$ROOT_DIR/tools"
GRAPHIFY_DIR="$TOOLS_DIR/graphify"

mkdir -p "$TOOLS_DIR"
cd "$TOOLS_DIR"

if [ -d "$GRAPHIFY_DIR" ]; then
  echo "tools/graphify already exists. Pulling latest..."
  cd "$GRAPHIFY_DIR"
  git pull --ff-only || true
else
  git clone https://github.com/safishamsi/graphify.git graphify
  cd "$GRAPHIFY_DIR"
fi

# Create a venv and install editable package if possible
if command -v python3 >/dev/null 2>&1; then
  python3 -m venv .venv || true
  # shellcheck disable=SC1091
  source .venv/bin/activate
  pip install --upgrade pip setuptools || true
  if [ -f "pyproject.toml" ] || [ -f "setup.py" ]; then
    pip install -e . || true
  else
    pip install graphifyy || true
  fi
  deactivate || true
else
  echo "python3 not found. Please install Python 3.10+ and run the following commands:" >&2
  echo "  git clone https://github.com/safishamsi/graphify.git tools/graphify" >&2
  echo "  cd tools/graphify" >&2
  echo "  python3 -m venv .venv" >&2
  echo "  source .venv/bin/activate" >&2
  echo "  pip install -e . || pip install graphifyy" >&2
fi

echo "graphify is ready in tools/graphify. To run:"
echo "  cd tools/graphify"
echo "  source .venv/bin/activate"
echo "  graphify ."
