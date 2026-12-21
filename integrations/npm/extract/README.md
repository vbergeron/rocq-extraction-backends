# @rocq-extraction/extract

Rocq to TypeScript extraction as a build step: compiles a package's `.v`
files and writes the extracted `.ts` files. The npm counterpart of the
Mill plugin in `integrations/jvm`, ported from its core. Not published
yet; the plan is in [`docs/typescript.md`](../../../docs/typescript.md),
Part 2.

It needs Node 22.6 or later (22.18 for a `.ts` configuration) and Rocq
with the TypeScript extraction on the `PATH`
(`opam install rocq-extraction-typescript`).

## The command

In the package holding the theories, a `rocq.config.ts` (or `.mts`,
`.js`, `.mjs`, `.json`), and `rocq-extract` in its scripts:

```ts
// rocq.config.ts
import { defineConfig } from "@rocq-extraction/extract";

export default defineConfig({
  theories: { dir: "theories", logicalName: "Acme.Proofs" },
  outDir: "generated",                 // default
  preludes: ["basic", "natBigInt"],    // ExtrTs* preludes; default ["basic"]
  extractions: [
    { name: "Arith", module: "Acme.Proofs.Arith", definitions: ["addNat"] },
  ],
});
```

```json
"scripts": {
  "build": "rocq-extract",
  "dev": "rocq-extract --watch"
}
```

| Option | |
|---|---|
| `-w`, `--watch` | build again whenever a `.v` file changes |
| `--check` | fail, listing them, if the files of `outDir` are not what a build would write; writes nothing there. For repositories that commit the generated files |
| `--json` | the outcome as JSON on stdout: `ok`, `files`, `changed`, `deleted`, `problems` (or `outdated` with `--check`) |
| `--print-config` | the build's inputs and outputs, as JSON, to configure a task runner |
| `-C`, `--cwd`, `-c`, `--config`, `-q`, `--quiet` | |

Rocq's errors and warnings are printed as `file:line:col: error: …`,
on the `.v` files; the exit code is 1 for errors, 2 for bad usage. A
`.ts` configuration needs Node 22.18 or later.

## The toolchain pin

A `rocq-toolchain.json` in the package or a parent directory, usually
the repository root, pins the Rocq version:

```json
{ "rocq": "9.4+alpha" }
```

A build with another `rocq --version` fails. With a task runner that
hashes the file, a change of toolchain invalidates every cached build,
and two machines never share outputs of different Rocq versions.

## Task runners

`rocq-extract` is a plain command: same inputs, same bytes, whatever the
directory; it reads the `.v` files and the configuration of its package
and writes `outDir` and `cacheDir` there. For turbo:

```json
{
  "globalDependencies": ["rocq-toolchain.json"],
  "globalPassThroughEnv": ["OCAMLPATH", "ROCQPATH", "ROCQLIB", "OPAM_SWITCH_PREFIX"],
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["generated/**", ".rocq-cache/**"] }
  }
}
```

turbo hides the environment from tasks unless told otherwise: without
`globalPassThroughEnv`, `rocq` does not find its libraries. A cache hit
restores `generated/` without running Rocq, so machines that do not work
on the proofs need no Rocq at all. [`../example`](../example) is a pnpm
workspace set up this way, built in CI.

## The library

```ts
import { check, extract, watch } from "@rocq-extraction/extract";
import config from "./rocq.config.ts";

const result = await extract(config, { cwd: "packages/proofs" });
// result.files: generated/Arith.ts; result.changed, result.deleted,
// result.warnings. Throws a RocqError, with problems by file and line,
// for anything to fix.
const outdated = await check(config);        // [{ file, kind }]
const watcher = watch(config, (outcome) => { /* { result } or { error } */ });
```

What a build does:

- checks the configuration, then that `rocq` loads the TypeScript
  extraction and has the pinned version, if any;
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
npm test           # node --test, the command included; the tests running
                   # rocq are skipped without it, unless ROCQ_INTEGRATION=required
```
