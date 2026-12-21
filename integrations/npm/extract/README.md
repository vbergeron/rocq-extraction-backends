# @rocq-extraction/extract

Rocq to TypeScript extraction as a build step: compiles a package's `.v`
files and writes the extracted `.ts` files. The npm counterpart of the
Mill plugin in `integrations/jvm`, ported from its core. Not published
yet; the plan is in [`docs/typescript.md`](../../../docs/typescript.md),
Part 2.

It needs Rocq with the TypeScript extraction on the `PATH`
(`opam install rocq-extraction-typescript`).

```ts
import { defineConfig, extract } from "@rocq-extraction/extract";

const config = defineConfig({
  theories: { dir: "theories", logicalName: "Acme.Proofs" },
  outDir: "generated",                 // default
  preludes: ["basic", "natBigInt"],    // ExtrTs* preludes; default ["basic"]
  extractions: [
    { name: "Arith", module: "Acme.Proofs.Arith", definitions: ["addNat"] },
  ],
});

const result = await extract(config, { cwd: "packages/proofs" });
// result.files: generated/Arith.ts; result.changed, result.deleted,
// result.warnings. Throws a RocqError, with problems by file and line,
// for anything to fix.
```

What a build does:

- checks the configuration, then that `rocq` loads the TypeScript
  extraction;
- compiles the theories into `.rocq-cache/` (nothing is written next to
  the `.v` files), recompiling only the files that changed or that
  require a changed one;
- runs the extractions and writes `outDir/<name>.ts`, only the files
  whose content changed; files of an earlier run that are not produced
  any more are deleted, other files of `outDir` never are.

The same inputs give the same bytes, whatever the directory.

## Development

```sh
npm ci
npm run typecheck
npm run build      # dist/
npm test           # node --test; the tests running rocq are skipped
                   # without it, unless ROCQ_INTEGRATION=required
```
