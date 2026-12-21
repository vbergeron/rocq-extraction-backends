export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

/* even : logical inductive
   with constructors : even0 evenSS */

export type Void = never;
// empty inductive

export function absurd<t1>(__x1: Void): t1 {
  throw new Error("absurd case");
}

export function fromVoid(x: Void): Nat {
  return absurd<Nat>(x);
}


