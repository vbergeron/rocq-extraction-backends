export type Bool =
  | { readonly tag: "True" }
  | { readonly tag: "False" };
export function True(): Bool { return { tag: "True" }; }
export function False(): Bool { return { tag: "False" }; }

export function negb(b: Bool): Bool {
  switch (b.tag) {
    case "True": return False();
    case "False": return True();
  }
}

export type Option<a> =
  | { readonly tag: "Some"; readonly _1: a }
  | { readonly tag: "None" };
export function Some<a>(_1: a): Option<a> { return { tag: "Some", _1 }; }
export function None<a>(): Option<a> { return { tag: "None" }; }

export function option_map<t1, t2>(f: (_: t1) => t2,
  o: Option<t1>): Option<t2> {
  switch (o.tag) {
    case "Some": {
      const a = o._1;
      return Some<t2>(f(a));
    }
    case "None": return None<t2>();
  }
}

export type Prod<a, b> =
  | { readonly tag: "Pair"; readonly _1: a; readonly _2: b };
export function Pair<a, b>(_1: a, _2: b): Prod<a, b> { return { tag: "Pair", _1, _2 }; }

export function fst<t1, t2>(p: Prod<t1, t2>): t1 {
  switch (p.tag) {
    case "Pair": {
      const x = p._1;
      return x;
    }
  }
}

export type List<a> =
  | { readonly tag: "Nil" }
  | { readonly tag: "Cons"; readonly _1: a; readonly _2: List<a> };
export function Nil<a>(): List<a> { return { tag: "Nil" }; }
export function Cons<a>(_1: a, _2: List<a>): List<a> { return { tag: "Cons", _1, _2 }; }

export function app<t1>(l: List<t1>, m: List<t1>): List<t1> {
  switch (l.tag) {
    case "Nil": return m;
    case "Cons": {
      const a = l._1;
      const l1 = l._2;
      return Cons<t1>(a, app<t1>(l1, m));
    }
  }
}

export function map<t1, t2>(f: (_: t1) => t2, l: List<t1>): List<t2> {
  switch (l.tag) {
    case "Nil": return Nil<t2>();
    case "Cons": {
      const a = l._1;
      const l0 = l._2;
      return Cons<t2>(f(a), map<t1, t2>(f, l0));
    }
  }
}

export function negFst(p: Prod<Bool, Bool>): Bool {
  return negb(fst<Bool, Bool>(p));
}

export function nestedFst<t1, t2>(p: Prod<t1, t2>, q: Prod<t2, t1>): t1 {
  return fst<t1, t2>(fst<Prod<t1, t2>, Prod<t2, t1>>(Pair<Prod<t1, t2>, Prod<t2, t1>>(p,
    q)));
}

export function appMap(l: List<Bool>): List<Bool> {
  return app<Bool>(map<Bool, Bool>(negb, l), l);
}

export function noneMap<t1>(f: (_: t1) => t1): Option<t1> {
  return option_map<t1, t1>(f, None<t1>());
}


