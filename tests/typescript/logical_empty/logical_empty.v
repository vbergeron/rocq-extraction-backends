(* TypeScript extraction backend: a logical inductive (in [Prop]),
   printed as a comment, and an empty inductive, printed as [never],
   with a function eliminating it. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Inductive even : nat -> Prop :=
  | even0 : even 0
  | evenSS : forall n, even n -> even (S (S n)).

Inductive void : Set := .

Definition absurd (A : Type) (v : void) : A := match v with end.

Definition fromVoid (v : void) : nat := absurd nat v.

Recursive Extraction even void fromVoid.
