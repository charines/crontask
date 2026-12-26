#!/usr/bin/env bash
# scripts/preflight.sh — roda testes, lint e build antes de qualquer
# entrega. Qualquer falha interrompe com exit code != 0.
set -euo pipefail

PROJETO="$(basename "$(pwd)")"

echo "=== Preflight: ${PROJETO} ==="

# ─── TESTES RÁPIDOS (Vitest) ─────────────────────────────────────────────
echo
echo "--- Testes rápidos ---"
if ! npm test; then
  echo "ERRO: testes rápidos falharam." >&2
  exit 1
fi
echo "Testes rápidos OK."

# ─── TESTES (Playwright E2E) ────────────────────────────────────────────
# O playwright.config.js não configura webServer — os specs
# assumem http://localhost:5173 já rodando. Por isso o preflight sobe o
# servidor, aguarda responder e sempre o derruba ao final (trap).
SERVER_PID=""
stop_server() {
  if [ -n "$SERVER_PID" ] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  SERVER_PID=""
}
trap stop_server EXIT

# run_e2e <argumentos do vite>: roda os E2E contra o servidor pedido.
run_e2e() {
  # Um servidor esquecido na porta faria os testes rodarem contra ele.
  if curl -s -o /dev/null "http://localhost:5173"; then
    echo "ERRO: a porta 5173 já está em uso. Encerre o servidor e rode de novo." >&2
    exit 1
  fi

  # Vite direto, sem npm: assim SERVER_PID é o próprio servidor e o trap o encerra.
  ./node_modules/.bin/vite "$@" --port 5173 --strictPort > /tmp/crontask-server.log 2>&1 &
  SERVER_PID=$!

  echo "Aguardando o servidor em http://localhost:5173 ..."
  for i in $(seq 1 30); do
    if curl -s -o /dev/null "http://localhost:5173"; then
      break
    fi
    if [ "$i" -eq 30 ]; then
      echo "ERRO: o servidor não respondeu a tempo. Log:" >&2
      cat /tmp/crontask-server.log >&2
      exit 1
    fi
    sleep 1
  done

  if ! npx playwright test; then
    echo "ERRO: testes falharam." >&2
    exit 1
  fi
  stop_server
}

echo
echo "--- Testes E2E (desenvolvimento) ---"
run_e2e
echo "Testes E2E OK."

# ─── LINT ────────────────────────────────────────────────────────────────
echo
echo "--- Lint ---"
if ! npm run lint; then
  echo "ERRO: lint falhou." >&2
  exit 1
fi
echo "Lint OK."

# ─── BUILD ───────────────────────────────────────────────────────────────
echo
echo "--- Build ---"
if ! npm run build; then
  echo "ERRO: build falhou." >&2
  exit 1
fi
echo "Build OK."

# ─── E2E no resultado do build, igual ao que vai para produção ───────────
echo
echo "--- Testes E2E (site gerado) ---"
BUILT_SITE=1 run_e2e preview
echo "Testes E2E no site gerado OK."

# ─── Espelhamento ────────────────────────────────────────────────────────
echo
echo "--- Sincronizando espelho ---"
./scripts/mirror.sh

echo
echo "=== Preflight concluído com sucesso: ${PROJETO} ==="
