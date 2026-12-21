(* TypeScript extraction backend: a global function takes all its
   parameters at once ([add(a, b)]); applied to fewer arguments, or used
   as a value, it is wrapped into a curried function, its arguments
   bound once when they are not variables ([addAll]); applied to more,
   the extra ones are passed to its result, a curried function
   ([pick]). partial_app.main.ts runs them. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.
Set Extraction Output Directory ".".

Fixpoint add (n m : nat) : nat :=
  match n with
  | 0 => m
  | S p => S (add p m)
  end.

Definition add3 (a b c : nat) : nat := add a (add b c).

Fixpoint map {A B} (f : A -> B) (l : list A) : list B :=
  match l with
  | nil => nil
  | cons x t => cons (f x) (map f t)
  end.

(* Partial applications, to a variable and to a call. *)
Definition addTo (n : nat) (l : list nat) : list nat := map (add n) l.
Definition addAll (n : nat) (l : list nat) : list nat := map (add3 (add n n) n) l.

(* A global used as a value. *)
Definition apply2 (f : nat -> nat -> nat) (a b : nat) : nat := f a b.
Definition sum (a b : nat) : nat := apply2 add a b.

(* A function of one parameter whose result is a function: called with
   two arguments. *)
Definition pick (b : bool) : nat -> nat := if b then S else (fun n => n).
Definition picked (n : nat) : nat := add (pick true n) (pick false n).

Extraction "PartialApp" addTo addAll sum picked.
