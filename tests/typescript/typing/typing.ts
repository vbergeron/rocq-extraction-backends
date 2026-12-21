File "./typing.v", line 91, characters 0-112:
Warning: The following axiom must be realized in the extracted code:
 ax.
 [extraction-axiom-to-realize,extraction,default]
const __: undefined = undefined;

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

export type Sig<a> = a;
// singleton inductive, whose constructor was exist

export function add(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return m;
    case "S": {
      const p = n._1;
      return S(add(p, m));
    }
  }
}

export function letPoly(n: Nat): Prod<Nat, Bool> {
  const id = <t1>(x: t1) => x;
  return Pair<Nat, Bool>(id<Nat>(n), id<Bool>(True()));
}

export function sumTo(n: Nat): Nat {
  function go(k: Nat, acc: Nat): Nat {
    switch (k.tag) {
      case "O": return acc;
      case "S": {
        const p = k._1;
        return go(p, add(k, acc));
      }
    }
  }
  return go(n, O());
}

export function dep(b: Bool): unknown {
  switch (b.tag) {
    case "True": return O();
    case "False": return True();
  }
}

export const useDep: Nat = (dep(True()) as Nat);

export function applyPoly(f: (_: undefined) => (_: unknown) => unknown): Prod<Nat, Bool> {
  return Pair<Nat, Bool>((f(__)(O()) as Nat), (f(__)(True()) as Bool));
}

export const usePoly: Prod<Nat, Bool> =
  applyPoly((_: undefined) => (x: unknown) => x);

export function mapNat(f: (_: Nat) => Nat, l: List<Nat>): List<Nat> {
  switch (l.tag) {
    case "Nil": return Nil<Nat>();
    case "Cons": {
      const a = l._1;
      const t = l._2;
      return Cons<Nat>(f(a), mapNat(f, t));
    }
  }
}

export function succAll(l: List<Nat>): List<Nat> {
  return mapNat((x: Nat) => S(x), l);
}

export function addAll(n: Nat, l: List<Nat>): List<Nat> {
  return mapNat((x: Nat) => add(n, x), l);
}

export function caseFun(b: Bool, n: Nat): Nat {
  switch (b.tag) {
    case "True": return S(n);
    case "False": return n;
  }
}

export function predSafe(n: Nat): Nat {
  switch (n.tag) {
    case "O": return O();
    case "S": {
      const p = n._1;
      return p;
    }
  }
}

export const usePred: Nat = predSafe(S(O()));

export const ax: (_: Nat) => Nat =
  (() => { throw new Error("AXIOM TO BE REALIZED (typing.ax)"); })();

export const useAx: Nat = ax(O());

export function sigEx(n: Nat): Nat {
  return n;
}

export function sigVal(x: Nat): Nat {
  return sigEx(x);
}

export type Pair0<a, b> = { readonly pfst: a; readonly psnd: b };
export function MkPair<a, b>(pfst: a, psnd: b): Pair0<a, b> { return { pfst, psnd }; }

export function swapPair<t1, t2>(p: Pair0<t1, t2>): Pair0<t2, t1> {
  return MkPair<t2, t1>(p.psnd, p.pfst);
}

export function primes(n$: Nat): Nat {
  const m$: Nat = S(n$);
  return add(m$, m$);
}


