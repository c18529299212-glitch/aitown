#!/bin/bash
# The legacy desktop heartbeat used this path. Only manual probes write build/audit.
set -eu
cd "$(dirname "$0")/.."
case "${1:-}" in
  --scheduled|--test) exec python3 ../newsroom/run.py "$@" ;;
  --manual) shift ;;
  *)
    if [ "${CODEX_THREAD_ID:-}" = "${AITOWN_LEGACY_THREAD:-__disabled__}" ]; then
      exec python3 ../newsroom/run.py --scheduled "$@"
    fi ;;
esac
mkdir -p build/audit
unset GITHUB_TOKEN
../.horizon-env-1227/bin/python -I -B overseas/collect.py
node overseas/rank.mjs
