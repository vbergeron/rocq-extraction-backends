export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export function addNat(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return m;
    case "S": {
      const p = n._1;
      return S(addNat(p, m));
    }
  }
}

export function mulNat(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return O();
    case "S": {
      const p = n._1;
      return addNat(m, mulNat(p, m));
    }
  }
}


