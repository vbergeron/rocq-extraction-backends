export class RocqLazy<T> {
  private thunk: (() => T) | undefined;
  private value: T | undefined;
  constructor(thunk: () => T) {
    this.thunk = thunk;
  }
  force(): T {
    if (this.thunk !== undefined) {
      this.value = this.thunk();
      this.thunk = undefined;
    }
    return this.value as T;
  }
}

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

export function add(n: Nat, m: Nat): Nat {
  switch (n.tag) {
    case "O": return m;
    case "S": {
      const p = n._1;
      return S(add(p, m));
    }
  }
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

export function addTo(n: Nat): Prod<Nat, (_: Nat) => Nat> {
  return Pair<Nat, (_: Nat) => Nat>(n,
    ((): (_: Nat) => Nat => {
      function go(k: Nat, acc: Nat): Nat {
        switch (k.tag) {
          case "O": return acc;
          case "S": {
            const p = k._1;
            return S(go(p, acc));
          }
        }
      }
      return (x: Nat) => go(n, x);
    })());
}

export const isEven: (_: Nat) => Bool =
  ((): (_: Nat) => Bool => {
    function even(k: Nat): Bool {
      switch (k.tag) {
        case "O": return True();
        case "S": {
          const p = k._1;
          return odd(p);
        }
      }
    }
    function odd(k: Nat): Bool {
      switch (k.tag) {
        case "O": return False();
        case "S": {
          const p = k._1;
          return even(p);
        }
      }
    }
    return even;
  })();

export type __Stream<a> =
  | { readonly tag: "Scons"; readonly _1: a; readonly _2: Stream<a> };
export type Stream<a> = RocqLazy<__Stream<a>>;
export function Scons<a>(_1: a, _2: Stream<a>): __Stream<a> { return { tag: "Scons", _1, _2 }; }

export function nats(k: Nat): Stream<Nat> {
  return new RocqLazy(() => Scons<Nat>(k, nats(S(k))));
}

export function repeat(n: Nat): Prod<Stream<Nat>, Nat> {
  return Pair<Stream<Nat>, Nat>(((): Stream<Nat> => {
                                  const ones: Stream<Nat> =
                                    new RocqLazy(() => Scons<Nat>(n, ones));
                                  return ones;
                                })(),
    n);
}


