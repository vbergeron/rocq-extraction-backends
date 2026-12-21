export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export type Prod<a, b> =
  | { readonly tag: "Pair"; readonly _1: a; readonly _2: b };
export function Pair<a, b>(_1: a, _2: b): Prod<a, b> { return { tag: "Pair", _1, _2 }; }

export function f(n: Nat): Nat {
  return S(n);
}

export function g(n: Nat): Nat {
  return f(f(n));
}

export function f0(n: Nat): Nat {
  return g(f(n));
}

export type T = Nat;

export const zero: T = O();

export const f1: Prod<T, T> = Pair<T, T>(zero, zero);


