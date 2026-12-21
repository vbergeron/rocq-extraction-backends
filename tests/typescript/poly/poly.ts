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

export type MyList<a> =
  | { readonly tag: "MyNil" }
  | { readonly tag: "MyCons"; readonly _1: a; readonly _2: MyList<a> };
export function MyNil<a>(): MyList<a> { return { tag: "MyNil" }; }
export function MyCons<a>(_1: a, _2: MyList<a>): MyList<a> { return { tag: "MyCons", _1, _2 }; }

export function myLength<t1>(l: MyList<t1>): Nat {
  switch (l.tag) {
    case "MyNil": return O();
    case "MyCons": {
      const t = l._2;
      return S(myLength<t1>(t));
    }
  }
}

export function myMap<t1, t2>(f: (_: t1) => t2, l: MyList<t1>): MyList<t2> {
  switch (l.tag) {
    case "MyNil": return MyNil<t2>();
    case "MyCons": {
      const a = l._1;
      const t = l._2;
      return MyCons<t2>(f(a), myMap<t1, t2>(f, t));
    }
  }
}

export function myAppend<t1>(l1: MyList<t1>, l2: MyList<t1>): MyList<t1> {
  switch (l1.tag) {
    case "MyNil": return l2;
    case "MyCons": {
      const a = l1._1;
      const t = l1._2;
      return MyCons<t1>(a, myAppend<t1>(t, l2));
    }
  }
}

export function myFold<t1, t2>(f: (_: t2) => (_: t1) => t2, acc: t2,
  l: MyList<t1>): t2 {
  switch (l.tag) {
    case "MyNil": return acc;
    case "MyCons": {
      const a = l._1;
      const t = l._2;
      return myFold<t1, t2>(f, f(acc)(a), t);
    }
  }
}

export function myAll<t1>(f: (_: t1) => Bool, l: MyList<t1>): Bool {
  switch (l.tag) {
    case "MyNil": return True();
    case "MyCons": {
      const a = l._1;
      const t = l._2;
      const s = f(a);
      switch (s.tag) {
        case "True": return myAll<t1>(f, t);
        case "False": return False();
      }
    }
  }
}

export function compose<t1, t2, t3>(f: (_: t2) => t3, g: (_: t1) => t2,
  x: t1): t3 {
  return f(g(x));
}

export function emptyList<t1>(): MyList<t1> {
  return MyNil<t1>();
}


