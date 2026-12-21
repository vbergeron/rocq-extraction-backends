(* TypeScript extraction backend: names with an apostrophe, which a
   TypeScript identifier cannot contain: it becomes a dollar sign ([x']
   is [x$]), which no Rocq name contains, so no name clashes with
   another. As definitions, lambda parameters, [let] and [match]
   binders, and a local fixpoint and its parameters. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Fixpoint mapNat (f : nat -> nat) (l : list nat) : list nat :=
  match l with
  | nil => nil
  | cons a t => cons (f a) (mapNat f t)
  end.

Definition lam (l : list nat) : list nat := mapNat (fun w_ => S w_) (mapNat (fun v' => v') l).

Definition under (x_ : nat) : nat :=
  let y_ := S x_ in
  match y_ with
  | 0 => 0
  | S z_ => z_ + y_
  end.

Definition localFix (n_ : nat) : nat :=
  let fix go_ (k_ acc' : nat) : nat :=
    match k_ with
    | 0 => acc'
    | S p_ => go_ p_ (S acc')
    end
  in go_ n_ 0.

(* [x_] and [x'] in the same scope. *)
Definition both (x_ x' : nat) : nat := x' + x_ + x'.

(* [n'] next to [n]. *)
Definition shadow (n : nat) : nat := let n' := S n in n' + n.

(* Global names: [plus'] next to [plus]. *)
Definition plus (n : nat) : nat := n.

Definition plus' (n : nat) : nat := S n.

Definition usePlus (n : nat) : nat := plus (plus' n).

Recursive Extraction lam under localFix both shadow usePlus.
