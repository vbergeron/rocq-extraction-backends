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

export type MyList<a> =
  | { readonly tag: "MyNil" }
  | { readonly tag: "MyCons"; readonly _1: a; readonly _2: MyList<a> };
export function MyNil<a>(): MyList<a> { return { tag: "MyNil" }; }
export function MyCons<a>(_1: a, _2: MyList<a>): MyList<a> { return { tag: "MyCons", _1, _2 }; }

export type __Stream<a> =
  | { readonly tag: "Scons"; readonly _1: a; readonly _2: Stream<a> };
export type Stream<a> = RocqLazy<__Stream<a>>;
export function Scons<a>(_1: a, _2: Stream<a>): __Stream<a> { return { tag: "Scons", _1, _2 }; }

export function const_stream(n: Nat): Stream<Nat> {
  return new RocqLazy(() => Scons<Nat>(n, const_stream(n)));
}

export function mapStream<t1, t2>(f: (_: t1) => t2,
  s: Stream<t1>): Stream<t2> {
  const s0 = s.force();
  switch (s0.tag) {
    case "Scons": {
      const a = s0._1;
      const t = s0._2;
      return new RocqLazy(() => Scons<t2>(f(a), mapStream<t1, t2>(f, t)));
    }
  }
}

export function take(n: Nat, s: Stream<Nat>): List<Nat> {
  switch (n.tag) {
    case "O": return Nil<Nat>();
    case "S": {
      const p = n._1;
      const s0 = s.force();
      switch (s0.tag) {
        case "Scons": {
          const h = s0._1;
          const t = s0._2;
          return Cons<Nat>(h, take(p, t));
        }
      }
    }
  }
}

export function takeList<t1>(n: Nat, s: Stream<t1>): MyList<t1> {
  switch (n.tag) {
    case "O": return MyNil<t1>();
    case "S": {
      const p = n._1;
      const s0 = s.force();
      switch (s0.tag) {
        case "Scons": {
          const a = s0._1;
          const t = s0._2;
          return MyCons<t1>(a, takeList<t1>(p, t));
        }
      }
    }
  }
}


