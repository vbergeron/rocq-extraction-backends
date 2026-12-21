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

export type Tree<a> =
  | { readonly tag: "Leaf" }
  | { readonly tag: "Node"; readonly _1: Tree<a>; readonly _2: a; readonly _3: Tree<a> };
export function Leaf<a>(): Tree<a> { return { tag: "Leaf" }; }
export function Node<a>(_1: Tree<a>, _2: a, _3: Tree<a>): Tree<a> { return { tag: "Node", _1, _2, _3 }; }

export function treeSum(t: Tree<Nat>): Nat {
  switch (t.tag) {
    case "Leaf": return O();
    case "Node": {
      const l = t._1;
      const x = t._2;
      const r = t._3;
      return addNat(treeSum(l), addNat(x, treeSum(r)));
    }
  }
}

export function treeMap<t1, t2>(f: (_: t1) => t2, t: Tree<t1>): Tree<t2> {
  switch (t.tag) {
    case "Leaf": return Leaf<t2>();
    case "Node": {
      const l = t._1;
      const x = t._2;
      const r = t._3;
      return Node<t2>(treeMap<t1, t2>(f, l), f(x), treeMap<t1, t2>(f, r));
    }
  }
}

export type MyOption<a> =
  | { readonly tag: "MyNone" }
  | { readonly tag: "MySome"; readonly _1: a };
export function MyNone<a>(): MyOption<a> { return { tag: "MyNone" }; }
export function MySome<a>(_1: a): MyOption<a> { return { tag: "MySome", _1 }; }

export function optionMap<t1, t2>(f: (_: t1) => t2,
  o: MyOption<t1>): MyOption<t2> {
  switch (o.tag) {
    case "MyNone": return MyNone<t2>();
    case "MySome": {
      const a = o._1;
      return MySome<t2>(f(a));
    }
  }
}


