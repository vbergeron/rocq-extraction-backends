(* TypeScript extraction backend: records - an object type with one
   field per projection, read back with [p.field]; and a polymorphic
   record with a single field, which extraction erases to a type alias
   ([Singleton] inductive). *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Record point : Type := MkPoint { px : nat ; py : nat }.

Definition swap (p : point) : point := MkPoint (py p) (px p).

Record box (A : Type) : Type := MkBox { unbox : A }.

Arguments MkBox {A} _.
Arguments unbox {A} _.

Definition mapBox (A B : Type) (f : A -> B) (b : box A) : box B :=
  MkBox (f (unbox b)).

Recursive Extraction swap mapBox.
