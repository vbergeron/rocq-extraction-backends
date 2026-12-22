# Study: compiling inductive definitions to Prolog rules

Status: study only; no backend is in the repository. The results marked
"measured" come from a throwaway prototype (a 335-line plugin) run with
Rocq `master` (9d4a737, 9.4+alpha) and SWI-Prolog 9.0.4.

## Summary

- **It works, for first-order rule sets.** A constructor of an inductive
  predicate is a Horn clause: its conclusion is the head, its premises are
  the body. Typing rules, evaluation rules, orders, closures and sortedness
  translate to readable Prolog that runs in several directions.
- **It is not a fourth printer.** Extraction erases `Prop` before a backend
  sees anything, so this needs its own command reading Rocq's kernel terms.
  `Mltyping` is not involved: Prolog is untyped.
- **It covers something the other backends cannot.** They compile functions
  and drop predicates. This one compiles the predicates.
- **The result can be checked.** Prolog can return the derivation it found
  as a Rocq proof term. Prolog and the translation are then untrusted for
  positive answers, which matters because plain Prolog is *not* sound here
  (see "Where Prolog differs from Rocq").
- **Recommendation**: build it, as a separate package, for inductive
  predicates first, with derivations as a main feature and a refusal, not a
  warning, on any rule it cannot translate. Compiling functions comes
  second, only for what the rules call.

## The translation

```coq
Inductive has : list ty -> tm -> ty -> Prop :=
| T_Var g n a : nth g n a -> has g (Var n) a
| T_Lam g a b t : has (a :: g) t b -> has g (Lam a t) (TArr a b)
| T_App g a b t u : has g t (TArr a b) -> has g u a -> has g (App t u) b
...
```

Prototype output (measured):

```prolog
has(G, var(N), A) :-
    nth(G, N, A).
has(G, lam(A, T), tArr(A, B)) :-
    has(cons(A, G), T, B).
has(G, app(T, U), B) :-
    has(G, T, tArr(A, B)),
    has(G, U, A).
```

The same clauses check a type, infer one
(`has(nil, lam(tNat, succ(var(o))), T)` gives `T = tArr(tNat, tNat)`), and
enumerate terms of type `tArr(tNat, tNat)`.

| Rocq | Prolog |
|---|---|
| Constructor of a predicate | One clause |
| Quantified data variable | Logic variable |
| Types, proofs used as arguments | Erased |
| Premise `P a b`, `P` inductive | Goal `p(A, B)` |
| Premise on a predicate variable (`R x y` in a closure `clos R`) | `call(R, X, Y)`; `clos succ_of x y` is `clos(succ_of, X, Y)` |
| `=`, `/\`, `\/`, `True`, `False` | `=`, `,`, `;`, `true`, `fail` |
| `exists x, P x` | A fresh variable in the body |
| Defined propositions (`n < m`) | Unfolded: `le(s(N), M)` |
| `~ P` | `\+ p(...)`, with restrictions, see below |
| Function call in a rule (`n + 1`, `leb x y = true`) | A goal with one more argument: `add(N, s(o), R)`, `leb(X, Y, true)` |
| Inductive type (`nat`, `list A`) | A "type predicate": `t_nat(o). t_nat(s(X)) :- t_nat(X).` Indexed types (`vec A n`) work the same way |
| `forall` or `->` inside a premise (`Acc`) | Not a Horn clause: refused |
| `fun` as an argument | Refused at first |
| Coinductive predicate | Refused: Prolog computes least fixpoints only |

### Coverage (measured)

The prototype was run on every inductive predicate of Corelib and of the
233 Stdlib modules that could be compiled and loaded. (Those depending on
`lia` were left out, so `Lists`, `Sorting` and `ZArith` are missing.)

| | Translated | Total |
|---|---|---|
| Predicates, all constructors | 87 | 121 |
| Constructors | 144 | 178 |

30 of the 34 failures are a `forall` or `->` in a premise, and the other 4
are premises of another unsupported form. Nearly all 34 are records of
properties (`Equivalence`, `PreOrder`, `StrictOrder`, `Lub`), which nobody
would run; `Acc` and `noetherian` are the exceptions. "Translated" means
clauses were produced, not that each was run.

## Where Prolog differs from Rocq

This is the real work. Every row was reproduced with the prototype.

| Problem | Example | Remedy |
|---|---|---|
| **Wrong yes: no occurs check** | `n = S n` succeeds. The typing rules above accept the self-application `Lam A (App (Var 0) (Var 0))` | `:- set_prolog_flag(occurs_check, true)` in every file. Both then fail |
| **Wrong yes: untyped variables** | `refl(foo, foo)` holds; a rule quantifying over an empty type fires | Add type goals (`t_nat(N)`) to the body. Both then fail |
| **Wrong yes: negation and missing rules** | If a rule of `p` is dropped as unsupported, `\+ p(...)` succeeds wrongly | Refuse the whole predicate when one rule is refused |
| **Wrong no: negation on unbound variables** | `\+ even(N)` fails, although 1 is not even | Allow `~` on ground arguments only, checked when run |
| **Loops: left recursion** | `reach x y -> reach y z -> reach x z` never ends on a 3-node cycle | `:- table reach/2.` gives the 3 answers |
| **Loops: goal order** | `half 1 m`, defined by `n = m + m`, tries every `m`; `len(L, 2)` gives its answer, then loops when asked for another | Modes, see below; bounded search otherwise |

A loop is only incompleteness. The first three rows are unsoundness, so
their remedies should be on by default. Type goals have a cost: they
re-traverse terms at every step, and enumerate values when a variable is
unbound. They can be dropped where the premises already imply the type, or
when derivations are requested, since Rocq then checks the types.

### Modes

A mode says which arguments are inputs. It decides the order of the goals:
in `half`, `add(M, M, R)` can only run first if `M` is known. Rocq's premise
order is written for people, so no fixed order is right for all uses. The
prototype keeps the order of premises and puts the function calls of the
conclusion last, which was enough for most examples. A backend could accept
a declared mode (`Prolog Mode len + -.`), reorder the goals for it, and
report an error when no order works.

## Derivations

With one more argument, each clause also builds the constructor
application that proves its head (shown here without the data arguments):

```prolog
even(o, even_O).
even(s(s(N)), even_SS(N, Prf)) :- even(N, Prf).
```

Measured: 208 answers printed as `Check (proof : statement).`, 200 of them
typing derivations of enumerated lambda terms, were all accepted by Rocq,
and a wrong derivation was rejected. Two lessons:

- Data arguments must be in the proof term. With `_` in their place, Rocq
  cannot infer `x` and `y` in `eq_refl : leb x y = true`.
- With tabling, a cycle has infinitely many derivations.
  `:- table reach(_, _, -).` keeps the first one per answer, and works.

Function calls need no evidence: `eq_refl` makes Rocq recompute them.
Negation yields no proof, so a predicate using `~` has no derivations.

This makes several uses safe without trusting Prolog: proof search
from Rocq (send a goal, get a term back), and testing a specification by
enumerating its examples.

## Functions

Rules call functions, so some must be compiled too. MiniML is the right
source here: types and proofs are already erased. A `match` on an argument
becomes one clause per branch:

```prolog
add(o, M, M).
add(s(P), M, s(R)) :- add(P, M, R).
```

Measured: `add`, `mul`, `leb`, `div` (through `divmod`) and nested or
wildcard patterns work, and `add(A, B, 2)` enumerates the three sums.
Polymorphic list functions (`app`, `map`, `rev`) and those with a local
`fix` or `fun` do not work in the prototype. They need MiniML simplification
and lambda lifting, which are known techniques but real work.

Unary `nat` is slow. Mapping it to Prolog integers loses the ability to run
backwards unless arithmetic goes through CLP(FD). That is a later prelude
(`ExtrPrologNat`), not a default.

## Fit in this repository

- **Command.** `Extraction Language Prolog.` cannot work: for `even`, the
  extraction plugin itself prints only `(* even : logical inductive *)`, and
  a `language_descr` receives a structure already stripped of propositions.
  So: `Prolog Extraction "file" even has.`, following the predicates and
  functions they use.
- **Package.** `rocq-extraction-prolog`, in `src/prolog/`,
  `theories/prolog/`, `tests/prolog/`, with no dependency on
  `rocq-extraction-mltyping`.
- **API.** It uses `Extract_env.mono_environment` for functions and the
  kernel and pretyping API (`Inductiveops`, `Reductionops`, `Retyping`) for
  predicates. The latter changes between Rocq versions more than the
  extraction API does: a maintenance cost the other backends do not have.
- **Tests.** Same harness, `<t>.v` and `<t>.pl`. A `@swipl` alias runs
  queries, and derivations are sent back to `rocq c`. That checks the
  translation itself, which is stronger than what the other backends test.
- **Names.** Predicates must avoid SWI-Prolog's built-ins (`plus/3`,
  `succ/2`). A table from Prolog names back to Rocq names is needed for
  derivations.

## Hallmark, the MetaRocq prototype

[Hallmark](https://github.com/vbergeron/hallmark) already does part of this
through MetaRocq's `TemplateMonad`. Measured with Rocq 9.1.1 and MetaRocq
1.4.1, on its `Fantasy` example (16 inductives, 121 clauses):

| | Time |
|---|---|
| Hallmark, whole run | 12.4 s |
| of which `MetaRocq Run` | 11.2 s |
| of which loading MetaRocq | 1.2 to 1.5 s |
| Hallmark, elimination schemes not quoted, lists forced | 3.3 s |
| Kernel-term prototype, whole run (Rocq `master`) | 0.13 s |

- The time goes to **quoting**, not to translating: the pure translation
  and printing take about 0.1 s. Of the 48 constants quoted, 44 are
  schemes (`hero_rect`, `hero_ind`, ...) that yield no clause. Skipping
  them gives the same output.
- What remains is the cost of the approach: loading MetaRocq, and turning
  each definition into a quoted term. A plugin reads the kernel's terms
  where they are, and has neither cost.
- The last row is not the same feature set: the prototype here has no
  trusted predicates, integers or `why`.

MetaRocq's advantage is that the translation is itself a Rocq function, so
it could be proved correct. Hallmark does not have that proof yet, and
checking each derivation gives a guarantee without it.

Worth taking from Hallmark:

- **Trusted predicates.** `Definition level (h : hero) (n : nat) : Prop :=
  True.` is a predicate whose facts live on the Prolog side. The prototype
  here unfolds it and drops the premise, which is wrong for this use: such
  names must stay goals, declared `dynamic`. `Parameter` would be a better
  marker than `True`: a derivation using it would then show its assumption.
- **Arithmetic** on `nat` through CLP(FD) (`65 #=< Age`), proved with `lia`.
  It avoids both unary numbers and the loops on `le`.
- **`why` and `why-not`**: proof trees and explanations of failures, by a
  meta-interpreter over the generated clauses. The clauses then need no
  extra argument.
- **`Fixpoint`s returning `Prop`**, one clause per branch.

## Alternatives

- **[RelationExtraction](https://github.com/picnic/RelationExtraction)**
  (Delahaye, Dubois, Tollitte): compiles a predicate *with a mode* to an
  OCaml function. `Miniml`'s tuple patterns were added for it. Faster and
  deterministic, but one direction at a time.
- **[Computing Correctly with Inductive Relations](https://pldi22.sigplan.org/details/pldi-2022-pldi/40/Computing-Correctly-with-Inductive-Relations)**
  (PLDI 2022, on QuickChick): derives computations inside Rocq, with proofs
  of soundness and completeness. The better choice when the goal is only to
  test or decide a predicate within Rocq.
- **[rocq-elpi](https://rocq-prover.org/p/rocq-elpi)**: embeds λProlog,
  whose clauses allow `forall` and `->` in goals: the premises refused here.
  Not tried. A natural second target, as the front half of the translation
  would be shared.

What Prolog adds is one readable program for all directions, runnable
outside Rocq, with tabling and constraints available.

## Proposed phases

1. **Predicates.** The table above without functions or negation; occurs
   check and type goals by default; whole-predicate refusal with the name of
   the rule and the reason; `Set Extraction Prolog Tabling`; tests run with
   `swipl` in CI.
2. **Derivations.** The extra argument, the printing back to Rocq, and
   round-trip tests.
3. **Functions** called by rules, with lambda lifting; ground negation.
4. **Modes**, then preludes for lists (`[H|T]`) and integers.

Phases 1 and 2 are useful alone. The prototype already covers the core of
both, and Hallmark's `why.pl` could be reused, so the main effort is naming, errors, tests and API care, not
discovery. Phase 3 is the first with real design work left.

## Open questions

1. **What is it for?** Running specifications outside Rocq favours phases 1
   and 3. Proof search for Rocq favours phase 2 and a tactic. This study
   assumes the first, with derivations as the safety net.
2. **Which Prolog?** SWI-Prolog is assumed. Tabling and the occurs check
   flag are not in standard Prolog.
3. **Is refusing `forall` premises acceptable?** If not, λProlog should be
   the target from the start.
