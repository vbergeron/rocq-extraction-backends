(* TypeScript extraction backend: [Extract Inductive] and [Extract
   Constant] with TypeScript code - [bool] as [boolean], a [match] on it
   a [switch] on [true] and [false]; [nat] as [bigint], with a match
   function, its constructors applied at once; constants declared with
   their type, which types the parameters of their replacement.
   custom.main.ts runs them. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.

Extraction Language TypeScript.
Set Extraction Output Directory ".".

Extract Inductive bool => "boolean" [ "true" "false" ].
Extract Inductive nat => "bigint"
  [ "0n" "((n: bigint) => n + 1n)" ]
  "((fO: any) => (fS: any) => (n: bigint) => n === 0n ? fO(undefined) : fS(n - 1n))".

Extract Constant Nat.add => "a => b => a + b".
Extract Inlined Constant Nat.mul => "((a: bigint) => (b: bigint) => a * b)".

Fixpoint fact (n : nat) : nat :=
  match n with
  | 0 => 1
  | S p => n * fact p
  end.

Definition isZero (n : nat) : bool :=
  match n with
  | 0 => true
  | S _ => false
  end.

Definition xorb' (a b : bool) : bool :=
  match a with
  | true => if b then false else true
  | false => b
  end.

Definition double (n : nat) : nat := n + n.

Extraction "Custom" fact isZero xorb' double.
