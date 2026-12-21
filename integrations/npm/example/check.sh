#!/usr/bin/env bash
# Builds this workspace as a user would, and checks the contract with task
# runners. Needs pnpm, and rocq with the TypeScript extraction on the PATH;
# builds ../extract first. Run by CI.
set -euo pipefail
cd "$(dirname "$0")"
export TURBO_TELEMETRY_DISABLED=1

expected='fact(20) = 2432902008176640000
sumUpTo(100) = 5050
divmod(17, 5) = 3, 2'
run_app() {
  out=$(pnpm --silent --filter @example/app start)
  [ "$out" = "$expected" ] || { echo "unexpected output:"; echo "$out"; exit 1; }
}
clean() { rm -rf packages/proofs/generated packages/proofs/.rocq-cache apps/app/.turbo .turbo; }

(cd ../extract && npm ci --silent && npm run --silent build)
echo "{ \"rocq\": \"$(rocq --version | sed -n 's/.*version \([^ ]*\).*/\1/p')\" }" > rocq-toolchain.json
cat rocq-toolchain.json
pnpm install --frozen-lockfile

echo "== pnpm alone: pnpm -r build"
clean
pnpm -r build
run_app
pnpm --filter @example/proofs exec rocq-extract --check

echo "== turbo, cold: runs Rocq"
clean
log=$(pnpm build); echo "$log"
grep -q "Cached:    0 cached, 2 total" <<<"$log"
run_app

echo "== turbo, warm, without rocq on the PATH: restores generated/"
rm -rf packages/proofs/generated packages/proofs/.rocq-cache
rocq_dir=$(dirname "$(command -v rocq)")
log=$(PATH=$(tr : '\n' <<<"$PATH" | grep -vxF "$rocq_dir" | paste -sd:) pnpm build); echo "$log"
grep -q "Cached:    2 cached, 2 total" <<<"$log"
run_app

echo "== turbo, after a change to the pin: rebuilds everything"
echo " " >> rocq-toolchain.json
log=$(pnpm build); echo "$log"
grep -q "Cached:    0 cached, 2 total" <<<"$log"
run_app

echo "OK"
