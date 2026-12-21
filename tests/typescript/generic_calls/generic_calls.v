(* TypeScript extraction backend: calls to a generic definition other
   than the caller itself, with its type arguments made explicit from
   the caller's own types. *)

From Corelib Require Import ListDef.
From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Definition negFst (p : bool * bool) : bool := negb (fst p).

Definition nestedFst (A B : Type) (p : A * B) (q : B * A) : A := fst (fst (p, q)).

Definition appMap (l : list bool) : list bool := app (map negb l) l.

Definition noneMap (A : Type) (f : A -> A) : option A := option_map f None.

Recursive Extraction negFst nestedFst appMap noneMap.
