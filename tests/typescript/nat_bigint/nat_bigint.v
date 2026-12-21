(* TypeScript extraction backend: [ExtrTsNatBigInt], [nat] as [bigint],
   with [ExtrTsBasic]'s [bool] as [boolean] - the custom match of
   [nat], its constructors, and every operation the two preludes
   replace. nat_bigint.main.ts runs them; nat_bigint.main.out is what
   Rocq itself computes for the same calls. *)

From TypeScriptExtraction Require Import TypeScriptExtraction ExtrTsNatBigInt.

Extraction Language TypeScript.
Set Extraction Output Directory ".".

Fixpoint fact (n : nat) : nat :=
  match n with
  | 0 => 1
  | S p => n * fact p
  end.

Definition nops (a b : nat) : list nat :=
  Nat.add a b :: Nat.sub a b :: Nat.mul a b :: Nat.div a b ::
  Nat.modulo a b :: Nat.pow a b :: Nat.max a b :: Nat.min a b ::
  Nat.gcd a b :: nil.

Definition nunops (n : nat) : list nat :=
  S n :: Nat.pred n :: Nat.double n :: Nat.square n :: Nat.div2 n :: nil.

Definition ntests (a b : nat) : list bool :=
  Nat.eqb a b :: Nat.leb a b :: Nat.ltb a b :: Nat.even a :: Nat.odd a ::
  nil.

Definition btests (a b : bool) : list bool :=
  andb a b :: orb a b :: implb a b :: xorb a b :: negb a ::
  (if a then b else negb b) :: nil.

Extraction "NatBigInt" fact nops nunops ntests btests.
