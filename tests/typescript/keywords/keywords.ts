export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export function val(n: Nat): Nat {
  return n;
}

export function type0(x: Nat): Nat {
  return val(x);
}

export function toString(this0: Nat): Nat {
  return S(this0);
}

export function given<t1>(yield0: t1): t1 {
  return yield0;
}

export type Class =
  | { readonly tag: "Trait" }
  | { readonly tag: "Object0" };
export function Trait(): Class { return { tag: "Trait" }; }
export function Object0(): Class { return { tag: "Object0" }; }

export function equals(c: Class): Class {
  switch (c.tag) {
    case "Trait": return Object0();
    case "Object0": return Trait();
  }
}

export type Lazy<var0> =
  | { readonly tag: "Thunk" }
  | { readonly tag: "Forced"; readonly _1: var0 };
export function Thunk<var0>(): Lazy<var0> { return { tag: "Thunk" }; }
export function Forced<var0>(_1: var0): Lazy<var0> { return { tag: "Forced", _1 }; }

export function force<t1>(default0: t1, l: Lazy<t1>): t1 {
  switch (l.tag) {
    case "Thunk": return default0;
    case "Forced": {
      const while0 = l._1;
      return while0;
    }
  }
}


