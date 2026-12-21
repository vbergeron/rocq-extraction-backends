(* TypeScript extraction backend: a [match] with a default branch
   ([_]), the [default] of a [switch]. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.

Inductive color := Red | Green | Blue | Black.

Definition isRed (c : color) : bool :=
  match c with
  | Red => true
  | _ => false
  end.

Definition next (c : color) : color :=
  match c with
  | Red => Green
  | Green => Blue
  | _ => Red
  end.

Recursive Extraction isRed next.
