export const andb: (_: boolean) => (_: boolean) => boolean = a => b => a && b;

export function fst<t1, t2>(): (_: readonly [t1, t2]) => t1 { return p => p[0]; }

export function snd<t1, t2>(): (_: readonly [t1, t2]) => t2 { return p => p[1]; }

export type List<a> =
  | { readonly tag: "Nil" }
  | { readonly tag: "Cons"; readonly _1: a; readonly _2: List<a> };
export function Nil<a>(): List<a> { return { tag: "Nil" }; }
export function Cons<a>(_1: a, _2: List<a>): List<a> { return { tag: "Cons", _1, _2 }; }

export function swap<t1, t2>(p: readonly [t1, t2]): readonly [t2, t1] {
  const a = p[0];
  const b = p[1];
  return ([b, a] as const);
}

export function swapFst<t1, t2>(p: readonly [t1, t2]): t2 {
  return fst<t2, t1>()(swap<t1, t2>(p));
}

export function assoc<t1, t2, t3>(p: readonly [(readonly [t1, t2]), t3]): readonly [t1, (readonly [t2, t3])] {
  const p0 = p[0];
  const c = p[1];
  const a = p0[0];
  const b = p0[1];
  return ([a, ([b, c] as const)] as const);
}

export function zip<t1, t2>(l: List<t1>,
  m: List<t2>): List<readonly [t1, t2]> {
  switch (l.tag) {
    case "Nil": return Nil<readonly [t1, t2]>();
    case "Cons": {
      const a = l._1;
      const l$ = l._2;
      switch (m.tag) {
        case "Nil": return Nil<readonly [t1, t2]>();
        case "Cons": {
          const b = m._1;
          const m$ = m._2;
          return Cons<readonly [t1, t2]>(([a, b] as const), zip<t1, t2>(l$,
            m$));
        }
      }
    }
  }
}

export function unzip<t1, t2>(l: List<readonly [t1, t2]>): readonly [List<t1>, List<t2>] {
  switch (l.tag) {
    case "Nil": return ([Nil<t1>(), Nil<t2>()] as const);
    case "Cons": {
      const p = l._1;
      const l$ = l._2;
      const a = p[0];
      const b = p[1];
      const s = unzip<t1, t2>(l$);
      const la = s[0];
      const lb = s[1];
      return ([Cons<t1>(a, la), Cons<t2>(b, lb)] as const);
    }
  }
}

export function both(p: readonly [boolean, boolean]): boolean {
  return andb(fst<boolean, boolean>()(p))(snd<boolean, boolean>()(p));
}

export const ttv: undefined = undefined;

export function onUnit(__x1: undefined): boolean {
  return true;
}

export function pairOfUnit(u: undefined): readonly [undefined, boolean] {
  return ([u, onUnit(u)] as const);
}

