# Plan: TypeScript extraction and its npm integration

Status: Phase 0 (the per-language layout and `rocq-extraction-mltyping`)
is done. Phase 1 is done: the backend, its tests, the README, and the
`ExtrTsBasic`, `ExtrTsNatBigInt` and `ExtrTsZBigInt` preludes. Phase 2 is
next.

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

export function addNat(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return m;
    case "S": { const p = n._1; return S(addNat(p, m)); }
  }
}
```

(The exact layout is settled in Phase 1; the choices it follows are in
"Translation choices" and "Decisions".)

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
  jvm/           today's Mill build: core/, mill-plugin/ (sbt plugin later)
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

`Mltyping` was the library `rocq-extraction-scala.typing`. It moved
to its own package because the TypeScript backend needs it too (TypeScript
is statically typed, so it has the same problem as Scala: extraction
leaves most nodes untyped). A TypeScript user should not have to install
the Scala backend to get it.

Alternative, if three opam packages are too many to maintain: one package
`rocq-extraction` holding both backends. Rejected for now: it renames the
published package, and a user of one language gets the other.

### Phase 0 steps (no behaviour change)

1. Move `src/*` to `src/scala/`, `theories/*` to `theories/scala/`,
   `tests/*` to `tests/scala/`, everything in `integrations/` (the whole
   Mill build) to `integrations/jvm/`. Fix the relative paths (`-Q ../../theories` in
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
(no `.d.ts`: types are in the `.ts` file).

Both plugins can be loaded in the same Rocq session. Upstream
(`plugins/extraction/common.ml` on Rocq `master`), the languages are kept
in a map from the language's name to its description:
`register_language` fails only when the same name is registered twice,
and `Extraction Language X` looks `X` up in the map when extracting. So
`Scala` and `TypeScript` coexist, and each `Extraction Language` selects
its own backend. One test loads both and extracts with each, to keep it
that way.

### Translation choices

| MiniML | TypeScript | Notes |
|---|---|---|
| Inductive type | Discriminated union on a `tag` string field (the constructor's name), plus one constructor function per constructor, nullary ones included (`O()`) | `readonly` fields `_1`, `_2`, ... as in Scala. Type parameters become generics. A nullary constructor is a function, not a constant, so that a polymorphic one (`Nil<T>()`) has its type arguments. |
| Record | Object type with named fields, no `tag`; projections as field access | |
| Singleton inductive | The type of its only field, as in Scala (`singleton_keep` test) | |
| `match` | `switch (x.tag)` with `return` in statement position (function bodies, the common case); an immediately applied arrow function `((): T => { switch ... })()` elsewhere | TypeScript has no match expression. A `switch` on the tag of a union is exhaustive for `tsc`, so no default branch is needed; a `_` branch is the `default`. A scrutinee that is not a variable is bound to a `const` first (and forced, when coinductive). Nested patterns: nested `switch`es (extraction's own). Other patterns: an `if` chain ending with a `throw`. On user-given nullary constructors (`true`, `false`): `switch (x)` on them. |
| Top-level definition | `export function` (generic: `function f<A>(...)`); a non-function value: `export const`; a polymorphic one without parameters: `export function f<A>(): T`, called `f<A>()` | A TypeScript constant cannot have type parameters. |
| Multi-argument global function | Uncurried: `function f(a: A, b: B): C`, called `f(a, b)` | See "Decisions: application". |
| `let rec` / local `fix` | Inner `function` declarations (hoisted, so mutual recursion works) | |
| Coinductive types, `lazy` | A `RocqLazy<T>` class (exported: the types refer to it) emitted in the file when used, as Scala does. `Stream<a>` is `RocqLazy<__Stream<a>>`; a constructor is delayed, `new RocqLazy(() => Scons(...))`, and forced, `s.force()`, by a match | |
| `Tdummy` / `MLdummy` | Type `undefined`; the value `const __: undefined = undefined`, emitted in the file when used | As Scala's `Unit` and `val __ : Unit = ()`. No runtime library. |
| `TCoerce` from `Mltyping` | `(e as unknown as T)`, left out when the type of `e` is already assignable to `T` | As Scala's `.asInstanceOf[T]` and its `subtype` check. |
| `Tunknown`, `Taxiom` | `unknown` | See "Decisions: unknown types". |
| `MLexn`, `MLaxiom` | `throw new Error("...")` in statement position, `(() => { throw ... })()` elsewhere | No helper. A top-level axiom throws when the module is loaded, as with OCaml extraction. |
| Modules, applied functors | Flattened into the file, as in Scala | See "Decisions: modules". |
| Unapplied functors, module types | Discarded, as in Scala | |
| `char`, `string` (`char_type`, `string_type`) | `string`, `string` | |

Identifiers: TypeScript and JavaScript reserved words (and strict-mode
ones: `let`, `yield`, `static`, `implements`, ...) go into `keywords`;
`'` is not allowed in identifiers and becomes `$` (`n'` is `n$`). No
Rocq identifier contains `$`, so this creates no clash and needs no
renaming pass, unlike the Scala backend. Type and value namespaces are
separate in TypeScript, so a type `Nat` and a constructor `Nat` do not
clash, but constructors and functions share the value namespace.

Recursion: JavaScript engines do not eliminate tail calls, and unary
`nat` recursion overflows the stack quickly. The `ExtrTsNatBigInt`
prelude below is the answer for arithmetic; general deep recursion is a
documented limitation for the first version.

### Decisions

These were the open questions of the first version of this plan.

**Application.** Global definitions and constructors are uncurried;
function *values* stay curried.

- The arity of a global is the number of leading lambdas of its body
  (`Dterm`), of each body of a `Dfix`, and the number of fields of a
  constructor. The backend records it in a table when it registers the
  structure (where the Scala backend computes `struct_info`), before
  printing. Every global printed in a file is declared in the same file
  (`modular = false`), so the table is complete.
- A definition of arity `n` is printed `function f(x1: A1, ..., xn: An): R`
  (a constant of arity 0 as `const`); a constructor `S(_1)`,
  `Pair(_1, _2)`.
- An application of a global `f` of arity `n` to `k` arguments:
  - `k = n`: `f(a1, ..., an)`;
  - `k > n`: `f(a1, ..., an)(a(n+1))...(ak)`, the result being a
    curried function value;
  - `k < n`, including `f` alone as a value: a curried wrapper,
    `(x(k+1)) => ... => (xn) => f(a1, ..., ak, x(k+1), ..., xn)`.
- Everything else is curried: lambdas, local `let`-bound functions,
  function parameters, the types of function values (`(a: A) => (b: B) => C`,
  which is the type `Mltyping` gives). A wrapper has exactly that type, so
  a global used as a value needs no cast.
- Custom constants (`Extract Constant`) have arity 0: their replacement
  string is a curried function value, e.g. `"a => b => a && b"`, as in
  the Scala preludes. Inlined custom constants (`Extract Inlined
  Constant`) are applied the same way.
- Local fixpoints (`TFix`) are printed as inner `function` declarations
  and follow the same rule as globals, with their own arities.

Why: callers in TypeScript write `addNat(a, b)`, as they expect; full
applications are the common case in extracted code, and they cost one
call instead of one closure per argument. Currying everything (as the
Scala backend does, where `def f(a)(b)` is cheap and partial application
is built in) is simpler, but in JavaScript each partial application
allocates a closure and the API is foreign to TypeScript users. The
uncurried form must not change behaviour: the runtime tests cover
partial application, over-application and globals passed as values.

**Modules.** Modules are flattened into the file, with no `namespace`
and no objects. This is what the Scala backend already does (test
`modules`), and it needs no work in the backend: for an `External`
language without modular extraction, Rocq's `Common.ref_renaming_fun`
makes every global name unique in the whole file (`f`, `f0`, `f1`), and
`pp_global` prints that name, unqualified. Namespaces are therefore not
needed; they would also be rejected by Node's type stripping and by
`erasableSyntaxOnly`. If modular extraction (one file per Rocq module)
is added later, files will import each other's names, and the arity
table will need the arities of other files.

**Unknown types.** `Tunknown` and `Taxiom` are printed `unknown`, not
`any`. This is the Scala backend's `Any`: `unknown` is TypeScript's top
type, every value is assignable to it, and `Mltyping` already records a
`TCoerce` at each use of an unknown-typed value where a precise type is
needed, which prints a cast. So `unknown` costs no more casts than the
Scala output has, and `tsc --strict` keeps checking the rest of the
code. `any` would hide errors of the backend itself.

**Tests.** Each backend has its own copies of the `.v` test files
(`tests/scala/<t>/<t>.v`, `tests/typescript/<t>/<t>.v`). All 32 of
today's tests name Scala beyond the two header lines: the leading
comment says what the test checks in Scala terms (e.g. `poly`: "since
Scala's `val` cannot itself carry a type parameter"), and some use Scala
options or preludes (`package`, `pure_functions`, `custom_nat`,
`strings`). The TypeScript copy has its own comment on what matters in
TypeScript. `gen.py` is shared: it takes the language (output suffix,
theory, checker) as arguments, and each `tests/<lang>/dune` calls it.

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

- `ExtrTsBasic.v` (done): `bool` and `sumbool` to `boolean`, `prod` to
  `readonly [A, B]` (built `([a, b] as const)`, read `p[0]`), `unit` to
  `undefined`, with `andb`, `orb`, `implb`, `xorb`, `negb`, `fst`,
  `snd`. Not `option` or `list`: `T | undefined` is not exact for
  `option (option T)`, and arrays make `cons` linear; both stay as
  extracted unions. For the tuple type, a custom type string may refer
  to its type arguments as `%1`, `%2`, ...
- `ExtrTsNatBigInt.v`, `ExtrTsZBigInt.v` (done): `nat`, `positive`,
  `N`, `Z` to the native `bigint` (`0n`, `n + 1n`), same semantics as
  the Scala ones (truncated subtraction, division by zero, `Z.div`
  rounding down). Requires `target` ES2020 or later. `ExtrTsZBigInt`
  covers the operations `Corelib` defines; the ones only `Stdlib`
  defines (`Z.abs`, `Z.succ`, ...) extract from their definitions.
  Extraction still emits the helpers the replaced operations refer to
  (`add_carry`, `div_eucl`, ...), unused: a bundler drops them. The
  tests `nat_bigint` and `z_bigint` compare a run of the extracted code
  with what Rocq computes for the same calls, `Z` on operands past
  2^64.
- `ExtrTsString.v` (later): `string` and `ascii` to `string`. They are
  defined in Stdlib, not Corelib, so this prelude would make the
  package depend on Stdlib.

### Tests

The Scala test harness, parameterized by language:

- `tests/typescript/<t>/<t>.v` with expected `<t>.ts` or `<t>.out`, the
  same three cases as for Scala, generated by the shared `gen.py` (see
  "Decisions: tests").
- `check_ts.py`, like `check_scala.py`: each extracted file is compiled
  with `tsc --noEmit --strict --target es2022` (alias `tsc`, enabled when
  `tsc` is installed).
- Start by porting the Scala tests whose `.v` files are not Scala-specific
  (`adt`, `basic`, `poly`, `mutual`, `records`, `coinductive`, `modules`,
  `patterns`, `local_fix`, `keywords`, `identifiers`, `corelib`,
  `nat_bigint`, `z_bigint`, ...), copying each `.v` file and rewriting
  its header and comment.
- Runtime tests, which Scala does not have yet: a few tests that also run
  the extracted code with Node (`node --experimental-strip-types` or
  `tsx`) and compare a printed result, to catch wrong semantics that
  type-check (e.g. partial application of uncurried globals, `bigint`
  preludes).

CI: `actions/setup-node`, `npm install -g typescript@<pinned>`, then
`dune build @tsc @node`, after the existing Scala steps in the same job
(Rocq is built once).

Done: `check_ts.py` also passes `--erasableSyntaxOnly --isolatedModules`,
so that the output stays runnable by Node's type stripping. Runtime tests
are `<t>.main.ts` scripts importing the file a test writes
(`partial_app`, `custom`). The test loading both backends lives in
`tests/both_backends/` and is run by CI against the installed packages:
as a dune test, it would belong to one package and need the other.

### Phase 1 steps

Steps 1 to 5 and 7 are done, in one pull request.

1. Skeleton: `src/typescript/`, `theories/typescript/`, empty printer
   that registers the language; a test showing `Extraction Language
   TypeScript` is accepted.
2. Types and constructors, non-recursive definitions, `match` in
   statement position; tests `adt`, `basic`, `records`.
3. Generics through `Mltyping`; casts at `TCoerce`; the arity table
   and uncurried application with its wrappers; tests `poly`, `typing`,
   `generic_calls`, `dummy_params`, and a new `partial_app` test.
4. Recursion, local fixpoints, mutual definitions, `match` in expression
   position; `mutual`, `local_fix`, `local_mutual_fix`, `patterns`.
5. Modules (flattened), coinductives, identifiers and keywords; the
   test loading both backends.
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

npm scope `@rocq-extraction` (to be claimed). The npm packages have
their own version, independent of `integrations/jvm/VERSION` (the Mill
build, moved there in Phase 0, reads it from its own workspace).
Publishing from CI on a tag, later.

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

The extraction questions are settled (see "Decisions" in Part 1). Left
open, for later:

- **Modular extraction** (`Separate Extraction`, one ES module per Rocq
  module): not supported by either backend; see "Decisions: modules"
  for what it would need.
