(** Extraction of [positive], [N] and [Z] to TypeScript's
    arbitrary-precision [bigint], the TypeScript analogue of
    [ExtrOcamlZBigInt]: [Require] it next to [TypeScriptExtraction] to
    opt in. Each operation below is replaced by its [bigint]
    counterpart, with the exact same result as the Rocq function on
    every input: [Z.div]/[Z.modulo] round towards minus infinity
    (unlike [bigint]'s own [/] and [%], which give [Z.quot] and
    [Z.rem]), a division by zero gives 0 and leaves the dividend as
    remainder, [Pos.sub] stops at 1 and [N.sub] at 0. Covers the
    operations [Corelib] defines; those only [Stdlib] defines
    ([Z.abs], [Z.succ], ...) extract from their Rocq definitions. Re-exports
    [ExtrTsBasic], since the comparisons return a [boolean]. *)

From Corelib Require Import BinNums.PosDef BinNums.NatDef BinNums.IntDef.
From TypeScriptExtraction Require Import TypeScriptExtraction.
From TypeScriptExtraction Require Export ExtrTsBasic.

(** Constructors in declaration order: [xI], [xO], [xH]; [N0], [Npos];
    [Z0], [Zpos], [Zneg]. *)

Extract Inductive positive => "bigint"
  [ "((p: bigint) => p * 2n + 1n)" "((p: bigint) => p * 2n)" "1n" ]
  "((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))".

Extract Inductive N => "bigint"
  [ "0n" "((p: bigint) => p)" ]
  "((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))".

Extract Inductive Z => "bigint"
  [ "0n" "((p: bigint) => p)" "((p: bigint) => -p)" ]
  "((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))".

Extract Constant Pos.succ => "p => p + 1n".
Extract Constant Pos.add => "a => b => a + b".
Extract Constant Pos.sub => "a => b => a > b ? a - b : 1n".
Extract Constant Pos.mul => "a => b => a * b".
Extract Constant Pos.div2 => "p => p === 1n ? 1n : p >> 1n".
Extract Constant Pos.eqb => "a => b => a === b".
Extract Constant Pos.leb => "a => b => a <= b".
Extract Constant Pos.lor => "a => b => a | b".
Extract Constant Pos.land => "a => b => a & b".
Extract Constant Pos.lxor => "a => b => a ^ b".

Extract Constant N.double => "n => n * 2n".
Extract Constant N.succ_double => "n => n * 2n + 1n".
Extract Constant N.sub => "a => b => a > b ? a - b : 0n".
Extract Constant N.leb => "a => b => a <= b".
Extract Constant N.lor => "a => b => a | b".
Extract Constant N.land => "a => b => a & b".
Extract Constant N.lxor => "a => b => a ^ b".

Extract Constant Z.double => "z => z * 2n".
Extract Constant Z.succ_double => "z => z * 2n + 1n".
Extract Constant Z.pred_double => "z => z * 2n - 1n".
Extract Constant Z.add => "a => b => a + b".
Extract Constant Z.opp => "a => -a".
Extract Constant Z.sub => "a => b => a - b".
Extract Constant Z.mul => "a => b => a * b".
Extract Constant Z.pow => "a => b => b < 0n ? 0n : a ** b".
Extract Constant Z.eqb => "a => b => a === b".
Extract Constant Z.leb => "a => b => a <= b".
Extract Constant Z.ltb => "a => b => a < b".
Extract Constant Z.max => "a => b => a > b ? a : b".
Extract Constant Z.min => "a => b => a < b ? a : b".
Extract Constant Z.even => "z => (z & 1n) === 0n".
Extract Constant Z.div2 => "z => z >> 1n".
Extract Constant Z.div =>
  "a => b => { if (b === 0n) return 0n; const q = a / b; return a % b !== 0n && (a < 0n) !== (b < 0n) ? q - 1n : q; }".
Extract Constant Z.modulo =>
  "a => b => { if (b === 0n) return a; const r = a % b; return r !== 0n && (r < 0n) !== (b < 0n) ? r + b : r; }".
Extract Constant Z.quot => "a => b => b === 0n ? 0n : a / b".
Extract Constant Z.rem => "a => b => b === 0n ? a : a % b".
Extract Constant Z.shiftl => "a => n => n >= 0n ? a << n : a >> -n".
Extract Constant Z.shiftr => "a => n => n >= 0n ? a >> n : a << -n".

(** [bigint]'s bitwise operators work on the infinite two's complement
    representation, as [Z]'s do. *)
Extract Constant Z.lor => "a => b => a | b".
Extract Constant Z.land => "a => b => a & b".
Extract Constant Z.lxor => "a => b => a ^ b".
