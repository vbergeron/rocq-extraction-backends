(* TypeScript extraction backend: the basic, monomorphic case -
   self-recursive functions, declared with all their parameters at once
   and called [f(a, b)]. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Fixpoint addNat (n m : nat) : nat :=
  match n with
  | 0 => m
  | S p => S (addNat p m)
  end.

Fixpoint mulNat (n m : nat) : nat :=
  match n with
  | 0 => 0
  | S p => addNat m (mulNat p m)
  end.

Recursive Extraction addNat mulNat.
