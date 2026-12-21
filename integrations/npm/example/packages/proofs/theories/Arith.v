(* nat is extracted to bigint (ExtrTsNatBigInt), pairs to tuples
   (ExtrTsBasic). *)
Fixpoint fact (n : nat) : nat :=
  match n with
  | 0 => 1
  | S p => n * fact p
  end.

Fixpoint sumUpTo (n : nat) : nat :=
  match n with
  | 0 => 0
  | S p => n + sumUpTo p
  end.

Definition divmod (a b : nat) : nat * nat := (Nat.div a b, Nat.modulo a b).
