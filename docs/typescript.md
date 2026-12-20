# Plan: TypeScript extraction and its npm integration

Status: not started.

## Goal

Add TypeScript as a second target language, next to Scala, in this
repository:

1. **An extraction backend**: a Rocq plugin that makes
   `Extraction Language TypeScript.` produce TypeScript source, built the
   same way as the Scala backend.
2. **A build-tool integration**: an npm package that lets a TypeScript
   project keep `.v` files next to its `.ts` files and get them extracted
   on every build, as the Mill plugin does for Scala
   ([`build-tool-plugins.md`](build-tool-plugins.md)).

```coq
From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Fixpoint addNat (n m : nat) : nat :=
  match n with
  | 0 => m
  | S p => S (addNat p m)
  end.

Recursive Extraction addNat.
```

```ts
export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export const O: Nat = { tag: "O" };
export const S = (_1: Nat): Nat => ({ tag: "S", _1 });

export function addNat(n: Nat): (m: Nat) => Nat {
  return (m) => {
    switch (n.tag) {
      case "O": return m;
      case "S": { const p = n._1; return S(addNat(p)(m)); }
    }
  };
}
```

(Illustrative: the exact printing is decided in phase 2.)

## Part 0: the repository becomes multi-language

The repository is named after Scala. The work below does not depend on
its name, but the name will be wrong once TypeScript is in. Renaming is
done by the owner on GitHub (Settings, Rename); GitHub redirects the old
URLs, including `git` remotes and `opam pin` URLs. Suggested names:
`rocq-extraction-backends` or `rocq-extraction-langs`.

Chosen name: `rocq-extraction-backends`. The URLs below already point to
it, ahead of the rename on GitHub; they resolve once it is done.

After the rename, in the repository:

- `dune-project`: `(source (github vbergeron/<new name>))`, then
  regenerate the `.opam` files (`dune build`).
- `README.md`: the `opam pin add ... git+https://github.com/...` line and
  the title.
- `integrations/`: the Maven artifact names (`mill-rocq-extraction`,
  `rocq-extraction-build-core`) do not contain the repository name and
  stay as they are. The POM URLs (`build.mill`) and the install hint of
  the toolchain check (`Toolchain.scala`) change.

The **opam package names do not change**: `rocq-extraction-scala` keeps
its name, its findlib name (`rocq-extraction-scala.plugin`) and its
logical name (`ScalaExtraction`), so existing users are not affected.

### Layout

```
src/
  typing/        library rocq-extraction-mltyping (moved out of the Scala package)
  scala/         rocq-extraction-scala.plugin      (today's src/)
  typescript/    rocq-extraction-typescript.plugin (new)
theories/
  scala/         ScalaExtraction, ExtrScala*.v      (today's theories/)
  typescript/    TypeScriptExtraction, ExtrTs*.v    (new)
tests/
  scala/         today's tests/
  typescript/    new
integrations/
  jvm/           today's core/ and mill-plugin/ (sbt plugin later)
  npm/           new, see Part 2
docs/
```

### Packages

Three opam packages, declared in `dune-project`:

| Package | Contents | Depends on |
|---|---|---|
| `rocq-extraction-mltyping` | `Mltyping`, the language-independent type reconstruction (`src/typing`) | `rocq-runtime` |
| `rocq-extraction-scala` | Scala backend and `ScalaExtraction` theory | `rocq-extraction-mltyping` |
| `rocq-extraction-typescript` | TypeScript backend and `TypeScriptExtraction` theory | `rocq-extraction-mltyping` |

`Mltyping` is today the library `rocq-extraction-scala.typing`. It moves
to its own package because the TypeScript backend needs it too (TypeScript
is statically typed, so it has the same problem as Scala: extraction
leaves most nodes untyped). A TypeScript user should not have to install
the Scala backend to get it.

Alternative, if three opam packages are too many to maintain: one package
`rocq-extraction` holding both backends. Rejected for now: it renames the
published package, and a user of one language gets the other.

### Phase 0 steps (no behaviour change)

1. Move `src/*` to `src/scala/`, `theories/*` to `theories/scala/`,
   `tests/*` to `tests/scala/`, `integrations/{core,mill-plugin,...}` to
   `integrations/jvm/`. Fix the relative paths (`-Q ../../theories` in
   `tests/gen.py`, `working-directory` in CI, links in READMEs and docs).
2. Split `rocq-extraction-mltyping` out of `rocq-extraction-scala`: new
   `public_name`, new `(package ...)` stanza, the Scala plugin's
   `libraries` updated.
3. CI is green with the same test outputs, byte for byte.

One PR, before any TypeScript code, so that the TypeScript diffs are
readable.

## Part 1: the TypeScript backend

### Where it plugs in

Same mechanism as Scala (`src/scala/g_scala_extraction.mlg`):

```ocaml
let () = Common.register_language (Table.External "TypeScript") Typescript.ts_descr
```

`ts_descr : Common.State.t Miniml.language_descr`, with
`file_suffix = ".ts"`, `modular = false` at first, `sig_suffix = None`
(no `.d.ts`: types are in the `.ts` file). To check early: both plugins
loaded in the same Rocq session, each `Extraction Language` selects its
own backend (two `External` languages registered at once is a case the
upstream API, rocq-prover/rocq#22541, may not have been tested with).

### Translation choices

| MiniML | TypeScript | Notes |
|---|---|---|
| Inductive type | Discriminated union on a `tag` string field, plus one constructor function (or constant) per constructor | `readonly` fields `_1`, `_2`, ... as in Scala. Type parameters become generics. |
| Record | Object type with named fields; projections as field access | |
| Singleton inductive | The type of its only field, as in Scala (`singleton_keep` test) | |
| `match` | `switch (x.tag)` with `return` in statement position (function bodies, the common case); an immediately applied arrow function `(() => { switch ... })()` elsewhere | TypeScript has no match expression. Exhaustiveness: a `default` branch calling a `__absurd` helper, so `tsc --strict` does not report a missing return. |
| Top-level definition | `export function` (generic: `function f<A>(...)`); a non-function value: `export const` | |
| Multi-argument function | Curried: `f(a)(b)` | Partial application is everywhere in extracted code; currying is always correct. An uncurried mode (full applications call `f(a, b)`, partial ones go through a wrapper) is a later optimization, see "Open questions". |
| `let rec` / local `fix` | Inner `function` declarations (hoisted, so mutual recursion works) | |
| Coinductive types, `lazy` | A `RocqLazy<T>` class emitted in the file when used, as Scala does | |
| `Tdummy` / `MLdummy` | `const __: any`, emitted in the file | No runtime library, as with Scala. |
| `MLmagic`, `TCoerce` from `Mltyping` | `as unknown as T` | |
| `Tunknown`, `Taxiom` | `any` | `unknown` would force casts at every use. |
| `MLexn`, `MLaxiom` | `__fail("...")` helper that throws | |
| Modules | `export namespace M { ... }` | Namespaces are not allowed with `--isolatedModules`/`erasableSyntaxOnly`; see "Open questions". |
| Unapplied functors, module types | Discarded, as in Scala | |
| `char`, `string` (`char_type`, `string_type`) | `string`, `string` | |

Identifiers: TypeScript and JavaScript reserved words (and strict-mode
ones: `let`, `yield`, `static`, `implements`, ...) go into `keywords`;
`'` is not allowed in identifiers and is renamed as the Scala backend
does for its own illegal characters. Type and value namespaces are
separate in TypeScript, so a type `Nat` and a constructor `Nat` do not
clash, but constructors and functions share the value namespace.

Recursion: JavaScript engines do not eliminate tail calls, and unary
`nat` recursion overflows the stack quickly. The `ExtrTsNatBigInt`
prelude below is the answer for arithmetic; general deep recursion is a
documented limitation for the first version.

### Options

Mirroring the Scala ones, under `Extraction TypeScript`:

- `Set Extraction TypeScript Module Kind "esm" | "commonjs"`: `export`
  syntax (default `esm`). Possibly not needed: `esm` alone may be enough,
  since TypeScript compiles it to CommonJS on demand.
- `Set Extraction TypeScript Strict`: emit `readonly` everywhere and no
  `any` where `unknown` type-checks. To decide once the output exists.

No package option: TypeScript files have no package clause, the
directory decides.

### Preludes

In `theories/typescript/`, each one exact, as the Scala ones:

- `ExtrTsBasic.v`: `bool` to `boolean`, `unit` to `void`/`undefined`,
  `prod` to `readonly [A, B]`, `sumbool` to `boolean`, with `andb`,
  `orb`, `negb`, `fst`, `snd`. Not `option` or `list`: `T | undefined`
  is not exact for `option (option T)`, and arrays make `cons` linear;
  both stay as extracted unions.
- `ExtrTsNatBigInt.v`, `ExtrTsZBigInt.v`: `nat`, `positive`, `N`, `Z` to
  the native `bigint` (`0n`, `n + 1n`), same semantics as the Scala ones
  (truncated subtraction, division by zero, `Z.div` rounding down).
  Requires `target` ES2020 or later.
- `ExtrTsString.v` (later): `string` and `ascii` to `string`.

### Tests

The Scala test harness, parameterized by language:

- `tests/typescript/<t>/<t>.v` with expected `<t>.ts` or `<t>.out`, the
  same three cases as `tests/scala/gen.py`. `gen.py` takes the language
  (file suffix, theory name, checker) as an argument, or each directory
  keeps a short copy: decide when writing it.
- `check_ts.py`, like `check_scala.py`: each extracted file is compiled
  with `tsc --noEmit --strict --target es2022` (alias `tsc`, enabled when
  `tsc` is installed).
- Start by porting the Scala tests whose `.v` files are not Scala-specific
  (`adt`, `basic`, `poly`, `mutual`, `records`, `coinductive`, `modules`,
  `patterns`, `local_fix`, `keywords`, `identifiers`, `corelib`,
  `nat_bigint`, `z_bigint`, ...). Most `.v` files can be shared and only
  the expected outputs differ.
- Runtime tests, which Scala does not have yet: a few tests that also run
  the extracted code with Node (`node --experimental-strip-types` or
  `tsx`) and compare a printed result, to catch wrong semantics that
  type-check (e.g. currying, `bigint` preludes).

CI: `actions/setup-node`, `npm install -g typescript@<pinned>`, then
`dune build @tsc`, after the existing Scala steps in the same job (Rocq
is built once).

### Phase 1 steps

1. Skeleton: `src/typescript/`, `theories/typescript/`, empty printer
   that registers the language; a test showing `Extraction Language
   TypeScript` is accepted.
2. Types and constructors, non-recursive definitions, `match` in
   statement position; tests `adt`, `basic`, `records`.
3. Generics through `Mltyping`; casts at `TCoerce`; tests `poly`,
   `typing`, `generic_calls`, `dummy_params`.
4. Recursion, local fixpoints, mutual definitions, `match` in expression
   position; `mutual`, `local_fix`, `local_mutual_fix`, `patterns`.
5. Modules, coinductives, identifiers and keywords.
6. Preludes and `corelib`, `nat_bigint`, `z_bigint`; runtime tests.
7. README section, opam package metadata.

## Part 2: the npm integration

### What it reuses, and what it cannot

The JVM `rocq-extraction-build-core` cannot be called from Node. Its
**design** is reused as is (pipeline, incremental compilation, driver,
sync, error parsing: see [`build-tool-plugins.md`](build-tool-plugins.md),
"Shared design"); its **code** is ported to TypeScript. To keep the two
in step:

- The language-neutral parts of the core's tests (the `rocq dep` output
  parser, the error parser, the driver for a given input) are turned into
  data files (`integrations/fixtures/*.json`: input, expected output)
  that both test suites read.
- The driver generator takes the language as a parameter in both: the
  theory to `Require` (`ScalaExtraction`/`TypeScriptExtraction`), the
  prelude names, the options. In the JVM core this is a small refactor
  of `Driver.scala` and `Validation.scala`, which are Scala-specific
  today (package names, `ExtrScala*` preludes).

### Packages

Under `integrations/npm/`, an npm workspace:

- `@rocq-extraction/core`: the port of the core. Node built-ins only, no
  dependencies. Runs `rocq dep` and `rocq c`, keeps hashes in
  `<cacheDir>/state`, writes the generated files and syncs them.
- `@rocq-extraction/cli`: `rocq-extract` (one build) and
  `rocq-extract --watch`, reading `rocq.config.ts` (or `.json`). Usable
  in any toolchain through `package.json` scripts (`"prebuild":
  "rocq-extract"`), and in CI.
- `@rocq-extraction/vite`: a Vite plugin calling the core in
  `buildStart`, watching the `.v` files in dev mode (re-extract, then
  Vite reloads the modules that import the changed `.ts` files), and
  reporting Rocq errors through Vite's error overlay.

Other bundlers (esbuild, webpack, Rollup) later, if asked for; the CLI
covers them meanwhile.

### Configuration

```ts
// rocq.config.ts
import { defineConfig, prelude } from "@rocq-extraction/core";

export default defineConfig({
  roots: [{ dir: "rocq", logicalName: "App" }],
  outDir: "src/generated/rocq",          // gitignored
  preludes: [prelude.basic, prelude.natBigInt],
  extractions: [
    { name: "Arith", module: "App.Arith", definitions: ["addNat"] },
  ],
  scripts: [],                           // user-written extraction .v files
  rocq: { binary: "rocq", commandPrefix: [], env: {}, flags: [] },
});
```

```ts
// vite.config.ts
import rocq from "@rocq-extraction/vite";
export default { plugins: [rocq()] };    // reads rocq.config.ts
```

The generated files are real files on disk, in the source tree
(`src/generated/rocq/Arith.ts`), not Vite virtual modules: `tsc`, the
editor and tests (Vitest, Jest) must see them without the bundler.
Imported as `import { addNat } from "./generated/rocq/Arith"`.

### Toolchain check

As in the JVM core: `rocq --version`, then compile a one-line file that
requires `TypeScriptExtraction`; on failure, explain
`opam install rocq-extraction-typescript`.

### Tests and CI

- Unit tests (Vitest or `node --test`) for the core, including the
  shared fixtures.
- An integration test: a small Vite project under
  `integrations/npm/examples/`, built against the extractor built
  earlier in the CI job (`ROCQ_INTEGRATION=required`, as for Mill),
  then `tsc --noEmit` and a run of the extracted function.

### Publishing

npm scope `@rocq-extraction` (to be claimed), versions read from
`integrations/VERSION` like the JVM artifacts. Publishing from CI on a
tag, later.

### Phase 2 steps

1. Fixtures extracted from the JVM core tests; JVM driver
   parameterized by language.
2. `@rocq-extraction/core` and the CLI, tested on the fixtures and the
   example project.
3. The Vite plugin, with watch and error overlay.

## Order of work

1. Phase 0 (restructure, `rocq-extraction-mltyping`), one PR.
2. Repository rename by the owner, then the URL updates of Part 0.
3. Phase 1 (backend), several PRs following its steps. Usable on its own.
4. Phase 2 (npm), once the backend extracts `adt`/`basic`/`poly`
   correctly, since its integration test needs real output.

## Open questions

- **Currying.** Curried output is simple and always correct, but slow
  and unidiomatic for callers (`addNat(a)(b)`). An uncurried mode needs
  arity information at every call site; extraction knows the arity of
  global definitions, so full applications of globals can be uncurried
  and the rest go through a curried wrapper. Worth doing once the curried
  version works, maybe as the default.
- **Namespaces.** `namespace` is fine for `tsc` but rejected by
  `erasableSyntaxOnly` and Node's type stripping. Alternatives: flatten
  modules with `M$f` names, or one file per module (`modular = true`,
  `Separate Extraction`), which suits ES modules well. Decide when doing
  the `modules` test.
- **`any` vs `unknown`.** Starting with `any`; measure how many casts
  `unknown` would need.
- **Shared `.v` test files** between `tests/scala` and
  `tests/typescript`: a symlink, a copy, or one directory with
  `<t>.scala` and `<t>.ts` side by side. The last one is the least
  duplication but mixes the two backends' outputs in one place.
