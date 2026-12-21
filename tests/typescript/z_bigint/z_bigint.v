(* TypeScript extraction backend: [ExtrTsZBigInt], [positive], [N] and
   [Z] as [bigint] - the custom matches of all three, their
   constructors, and every operation the prelude replaces.
   z_bigint.main.ts runs them on signed operands; z_bigint.main.out is
   what Rocq itself computes for the same calls (see the end of this
   file). *)

From Corelib Require Import BinNums.PosDef BinNums.NatDef BinNums.IntDef.
From TypeScriptExtraction Require Import TypeScriptExtraction ExtrTsZBigInt.

Extraction Language TypeScript.
Set Extraction Output Directory ".".

Definition zclass (z : Z) : Z :=
  match z with
  | Z0 => Zpos (xO xH)
  | Zpos _ => Zpos xH
  | Zneg _ => Zneg xH
  end.

(* The number of binary digits. *)
Fixpoint psize (p : positive) : positive :=
  match p with
  | xI q => Pos.succ (psize q)
  | xO q => Pos.succ (psize q)
  | xH => xH
  end.

Definition nclass (n : N) : N :=
  match n with
  | N0 => Npos xH
  | Npos _ => N0
  end.

(* Every binary operation of the prelude on [Z], in one list. *)
Definition zops (a b : Z) : list Z :=
  Z.add a b :: Z.sub a b :: Z.mul a b :: Z.div a b :: Z.modulo a b ::
  Z.quot a b :: Z.rem a b :: Z.max a b :: Z.min a b ::
  Z.shiftl a b :: Z.shiftr a b :: Z.pow a b ::
  Z.lor a b :: Z.land a b :: Z.lxor a b :: nil.

Definition zunops (z : Z) : list Z :=
  Z.opp z :: Z.double z :: Z.succ_double z :: Z.pred_double z ::
  Z.div2 z :: nil.

Definition ztests (a b : Z) : list bool :=
  Z.eqb a b :: Z.leb a b :: Z.ltb a b :: Z.even a :: nil.

Definition pops (a b : positive) : list positive :=
  Pos.add a b :: Pos.sub a b :: Pos.mul a b :: Pos.succ a ::
  Pos.div2 a :: Pos.lor a b :: nil.

Definition nops (a b : N) : list N :=
  N.sub a b :: N.double a :: N.succ_double a ::
  N.lor a b :: N.land a b :: N.lxor a b :: Pos.land (xI (xI xH)) (xO (xI xH)) ::
  nil.

Definition nlebs (a b : N) : bool := N.leb a b.

Extraction "ZBigInt" zclass psize nclass zops zunops ztests pops nops nlebs.
