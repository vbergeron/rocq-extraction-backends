export type Bool =
  | { readonly tag: "True" }
  | { readonly tag: "False" };
export function True(): Bool { return { tag: "True" }; }
export function False(): Bool { return { tag: "False" }; }

export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export type Prod<a, b> =
  | { readonly tag: "Pair"; readonly _1: a; readonly _2: b };
export function Pair<a, b>(_1: a, _2: b): Prod<a, b> { return { tag: "Pair", _1, _2 }; }

export type List<a> =
  | { readonly tag: "Nil" }
  | { readonly tag: "Cons"; readonly _1: a; readonly _2: List<a> };
export function Nil<a>(): List<a> { return { tag: "Nil" }; }
export function Cons<a>(_1: a, _2: List<a>): List<a> { return { tag: "Cons", _1, _2 }; }

export function pred2(n: Nat): Nat {
  switch (n.tag) {
    case "O": return O();
    case "S": {
      const n0 = n._1;
      switch (n0.tag) {
        case "O": return O();
        case "S": {
          const m = n0._1;
          return m;
        }
      }
    }
  }
}

export function both(p: Prod<Bool, Bool>): Bool {
  switch (p.tag) {
    case "Pair": {
      const b = p._1;
      const b0 = p._2;
      switch (b.tag) {
        case "True": return b0;
        case "False": return False();
      }
    }
  }
}

export function second<t1>(d: t1, l: List<t1>): t1 {
  switch (l.tag) {
    case "Nil": return d;
    case "Cons": {
      const l0 = l._2;
      switch (l0.tag) {
        case "Nil": return d;
        case "Cons": {
          const x = l0._1;
          return x;
        }
      }
    }
  }
}

export function firstOfPair<t1, t2>(d: t1, l: List<Prod<t1, t2>>): t1 {
  switch (l.tag) {
    case "Nil": return d;
    case "Cons": {
      const p = l._1;
      switch (p.tag) {
        case "Pair": {
          const a = p._1;
          return a;
        }
      }
    }
  }
}


