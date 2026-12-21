(** Extraction of [nat] to TypeScript's arbitrary-precision [bigint],
    the TypeScript analogue of [ExtrOcamlNatBigInt]: [Require] it next
    to [TypeScriptExtraction] to opt in. Each operation below is
    replaced by its [bigint] counterpart, with the exact same result as
    the Rocq function on every input (truncated subtraction, division
    by zero giving 0, ...). Re-exports [ExtrTsBasic], since the
    comparisons return a [boolean]. *)

From TypeScriptExtraction Require Import TypeScriptExtraction.
From TypeScriptExtraction Require Export ExtrTsBasic.

Extract Inductive nat => "bigint"
  [ "0n" "((n: bigint) => n + 1n)" ]
  "((fO: any) => (fS: any) => (n: bigint) => n === 0n ? fO(undefined) : fS(n - 1n))".

Extract Constant Nat.succ => "n => n + 1n".
Extract Constant Nat.pred => "n => n > 0n ? n - 1n : 0n".
Extract Constant Nat.add => "a => b => a + b".
Extract Constant Nat.mul => "a => b => a * b".
Extract Constant Nat.sub => "a => b => a > b ? a - b : 0n".
Extract Constant Nat.double => "n => n * 2n".
Extract Constant Nat.square => "n => n * n".
Extract Constant Nat.pow => "a => b => a ** b".
Extract Constant Nat.eqb => "a => b => a === b".
Extract Constant Nat.leb => "a => b => a <= b".
Extract Constant Nat.ltb => "a => b => a < b".
Extract Constant Nat.max => "a => b => a > b ? a : b".
Extract Constant Nat.min => "a => b => a < b ? a : b".
Extract Constant Nat.even => "n => (n & 1n) === 0n".
Extract Constant Nat.odd => "n => (n & 1n) === 1n".
Extract Constant Nat.div => "a => b => b === 0n ? 0n : a / b".
Extract Constant Nat.modulo => "a => b => b === 0n ? a : a % b".
Extract Constant Nat.div2 => "n => n >> 1n".
Extract Constant Nat.gcd => "a => b => { while (b !== 0n) { const r = a % b; a = b; b = r; } return a; }".
