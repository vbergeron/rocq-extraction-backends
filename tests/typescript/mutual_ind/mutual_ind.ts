export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export function add(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return m;
    case "S": {
      const p = n._1;
      return S(add(p, m));
    }
  }
}

export type Tree<a> =
  | { readonly tag: "Node"; readonly _1: a; readonly _2: Forest<a> };
export function Node<a>(_1: a, _2: Forest<a>): Tree<a> { return { tag: "Node", _1, _2 }; }

export type Forest<a> =
  | { readonly tag: "Empty" }
  | { readonly tag: "Grove"; readonly _1: Tree<a>; readonly _2: Forest<a> };
export function Empty<a>(): Forest<a> { return { tag: "Empty" }; }
export function Grove<a>(_1: Tree<a>, _2: Forest<a>): Forest<a> { return { tag: "Grove", _1, _2 }; }

export function tsize<t1>(t: Tree<t1>): Nat {
  switch (t.tag) {
    case "Node": {
      const f = t._2;
      return S(fsize<t1>(f));
    }
  }
}

export function fsize<t1>(f: Forest<t1>): Nat {
  switch (f.tag) {
    case "Empty": return O();
    case "Grove": {
      const t = f._1;
      const f$ = f._2;
      return add(tsize<t1>(t), fsize<t1>(f$));
    }
  }
}

export function tmap<t1, t2>(g: (_: t1) => t2, t: Tree<t1>): Tree<t2> {
  switch (t.tag) {
    case "Node": {
      const a = t._1;
      const f = t._2;
      return Node<t2>(g(a), fmap<t1, t2>(g, f));
    }
  }
}

export function fmap<t1, t2>(g: (_: t1) => t2, f: Forest<t1>): Forest<t2> {
  switch (f.tag) {
    case "Empty": return Empty<t2>();
    case "Grove": {
      const t = f._1;
      const f$ = f._2;
      return Grove<t2>(tmap<t1, t2>(g, t), fmap<t1, t2>(g, f$));
    }
  }
}


