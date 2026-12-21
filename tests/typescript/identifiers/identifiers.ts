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

export function lam(l: List<Nat>): List<Nat> {
  return mapNat((w_: Nat) => S(w_), mapNat((v$: Nat) => v$, l));
}

export function under(x_: Nat): Nat {
  const y_: Nat = S(x_);
  switch (y_.tag) {
    case "O": return O();
    case "S": {
      const z_ = y_._1;
      return add(z_, y_);
    }
  }
}

export function localFix(n_: Nat): Nat {
  function go_(k_: Nat, acc$: Nat): Nat {
    switch (k_.tag) {
      case "O": return acc$;
      case "S": {
        const p_ = k_._1;
        return go_(p_, S(acc$));
      }
    }
  }
  return go_(n_, O());
}

export function both(x_: Nat, x$: Nat): Nat {
  return add(add(x$, x_), x$);
}

export function shadow(n: Nat): Nat {
  const n$: Nat = S(n);
  return add(n$, n);
}

export function plus(n: Nat): Nat {
  return n;
}

export function plus$(n: Nat): Nat {
  return S(n);
}

export function usePlus(n: Nat): Nat {
  return plus(plus$(n));
}


