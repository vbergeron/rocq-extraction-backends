# Example: Rocq proofs in a pnpm and turbo workspace

- `packages/proofs`: Rocq theories (`theories/*.v`) and their
  extraction (`rocq.config.ts`); its `build` runs `rocq-extract`, which
  writes `generated/Arith.ts`, exported as `@example/proofs/Arith`.
- `apps/app`: imports `@example/proofs/Arith`; its `build` type-checks
  it, `start` runs it.
- `turbo.json`: `build` depends on the dependencies' `build` and caches
  `generated/` and `.rocq-cache/`; `rocq-toolchain.json`, the pinned Rocq
  version, invalidates every cached build when it changes. A build that
  hits the cache does not run Rocq: a machine without Rocq can build the
  app.

```sh
echo "{ \"rocq\": \"$(rocq --version | sed -n 's/.*version \([^ ]*\).*/\1/p')\" }" > rocq-toolchain.json
pnpm install
pnpm build                    # turbo run build
pnpm --filter @example/app start
```

Without turbo, `pnpm -r build` runs the same builds in dependency order.

CI builds this workspace against the extractor built in the same job;
`@rocq-extraction/extract` comes from `../extract`, as it is not
published yet.
