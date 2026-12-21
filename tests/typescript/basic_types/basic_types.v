(* TypeScript extraction backend: [ExtrTsBasic], mapping [bool], [prod]
   and [unit] to [boolean], tuples and [undefined], with [list],
   [option] and [sum] left as extracted unions. basic_types.main.ts
   runs the functions. *)

From TypeScriptExtraction Require Import TypeScriptExtraction ExtrTsBasic.

Extraction Language TypeScript.
Set Extraction Output Directory ".".

Definition swap (A B : Type) (p : A * B) : B * A :=
  match p with
  | (a, b) => (b, a)
  end.

Definition swapFst (A B : Type) (p : A * B) : B := fst (swap A B p).

(* Nested pairs, and a pair in a list. *)
Definition assoc (A B C : Type) (p : (A * B) * C) : A * (B * C) :=
  let '((a, b), c) := p in (a, (b, c)).

Fixpoint zip (A B : Type) (l : list A) (m : list B) : list (A * B) :=
  match l, m with
  | cons a l', cons b m' => cons (a, b) (zip A B l' m')
  | _, _ => nil
  end.

Fixpoint unzip (A B : Type) (l : list (A * B)) : list A * list B :=
  match l with
  | nil => (nil, nil)
  | cons (a, b) l' => let (la, lb) := unzip A B l' in (cons a la, cons b lb)
  end.

Definition both (p : bool * bool) : bool := andb (fst p) (snd p).

Definition ttv : unit := tt.

Definition onUnit (u : unit) : bool := match u with tt => true end.

Definition pairOfUnit (u : unit) : unit * bool := (u, onUnit u).

Extraction "BasicTypes" swap swapFst assoc zip unzip both ttv onUnit pairOfUnit.
