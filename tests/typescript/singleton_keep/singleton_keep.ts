export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export type Sig<a> =
  | { readonly tag: "Exist"; readonly _1: a };
export function Exist<a>(_1: a): Sig<a> { return { tag: "Exist", _1 }; }

export type Box<a> =
  | { readonly tag: "MkBox"; readonly _1: a };
export function MkBox<a>(_1: a): Box<a> { return { tag: "MkBox", _1 }; }

export function unbox<t1>(b: Box<t1>): t1 {
  switch (b.tag) {
    case "MkBox": {
      const a = b._1;
      return a;
    }
  }
}

export function mapBox<t1, t2>(f: (_: t1) => t2, b: Box<t1>): Box<t2> {
  return MkBox<t2>(f(unbox<t1>(b)));
}

export function sigEx(n: Nat): Sig<Nat> {
  return Exist<Nat>(n);
}

export function sigVal(n: Nat): Nat {
  const s = sigEx(n);
  switch (s.tag) {
    case "Exist": {
      const a = s._1;
      return a;
    }
  }
}


