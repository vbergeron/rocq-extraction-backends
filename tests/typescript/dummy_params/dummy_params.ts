const __: undefined = undefined;

export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export function ignoreFirst(__x1: Nat, m: Nat): Nat {
  return m;
}

export const useIgnore: Nat = ignoreFirst(O(), S(O()));

export function constFun(__x1: Nat): Nat {
  return O();
}

export function withProof(n: Nat): Nat {
  return n;
}

export const useProof: Nat = withProof(O());

export function withType(n: Nat): Nat {
  return n;
}

export const useType: Nat = withType(O());

export function applyProof(f: (_: Nat) => (_: undefined) => Nat): Nat {
  return f(O())(__);
}

export const useApplyProof: Nat =
  applyProof((x: Nat) => (_: undefined) => withProof(x));


