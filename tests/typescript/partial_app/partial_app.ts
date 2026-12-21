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

export type List<a> =
  | { readonly tag: "Nil" }
  | { readonly tag: "Cons"; readonly _1: a; readonly _2: List<a> };
export function Nil<a>(): List<a> { return { tag: "Nil" }; }
export function Cons<a>(_1: a, _2: List<a>): List<a> { return { tag: "Cons", _1, _2 }; }

export function add(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return m;
    case "S": {
      const p = n._1;
      return S(add(p, m));
    }
  }
}

export function add3(a: Nat, b: Nat, c: Nat): Nat {
  return add(a, add(b, c));
}

export function map<t1, t2>(f: (_: t1) => t2, l: List<t1>): List<t2> {
  switch (l.tag) {
    case "Nil": return Nil<t2>();
    case "Cons": {
      const x = l._1;
      const t = l._2;
      return Cons<t2>(f(x), map<t1, t2>(f, t));
    }
  }
}

export function addTo(n: Nat, l: List<Nat>): List<Nat> {
  return map<Nat, Nat>((x: Nat) => add(n, x), l);
}

export function addAll(n: Nat, l: List<Nat>): List<Nat> {
  return map<Nat, Nat>(((p: Nat) => (x: Nat) => add3(p, n, x))(add(n, n)),
    l);
}

export function apply2(f: (_: Nat) => (_: Nat) => Nat): (_: Nat) => (_: Nat) => Nat {
  return f;
}

export function sum(a: Nat, b: Nat): Nat {
  return apply2((x: Nat) => (x0: Nat) => add(x, x0))(a)(b);
}

export function pick(b: Bool, x: Nat): Nat {
  switch (b.tag) {
    case "True": return S(x);
    case "False": return x;
  }
}

export function picked(n: Nat): Nat {
  return add(pick(True(), n), pick(False(), n));
}

