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

export function parity(n: Nat): Prod<Bool, Bool> {
  return Pair<Bool, Bool>(((): Bool => {
                            function ev(k: Nat): Bool {
                              switch (k.tag) {
                                case "O": return True();
                                case "S": {
                                  const p = k._1;
                                  return od(p);
                                }
                              }
                            }
                            function od(k: Nat): Bool {
                              switch (k.tag) {
                                case "O": return False();
                                case "S": {
                                  const p = k._1;
                                  return ev(p);
                                }
                              }
                            }
                            return ev(n);
                          })(),
    ((): Bool => {
      function ev(k: Nat): Bool {
        switch (k.tag) {
          case "O": return True();
          case "S": {
            const p = k._1;
            return od(p);
          }
        }
      }
      function od(k: Nat): Bool {
        switch (k.tag) {
          case "O": return False();
          case "S": {
            const p = k._1;
            return ev(p);
          }
        }
      }
      return od(n);
    })());
}

export function evenLength<t1>(): (_: List<t1>) => Bool {
  function ev(l: List<t1>): Bool {
    switch (l.tag) {
      case "Nil": return True();
      case "Cons": {
        const t = l._2;
        return od(t);
      }
    }
  }
  function od(l: List<t1>): Bool {
    switch (l.tag) {
      case "Nil": return False();
      case "Cons": {
        const t = l._2;
        return ev(t);
      }
    }
  }
  return ev;
}


