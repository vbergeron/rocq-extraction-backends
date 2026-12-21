export type Nat =
  | { readonly tag: "O" }
  | { readonly tag: "S"; readonly _1: Nat };
export function O(): Nat { return { tag: "O" }; }
export function S(_1: Nat): Nat { return { tag: "S", _1 }; }

export type Point = { readonly px: Nat; readonly py: Nat };
export function MkPoint(px: Nat, py: Nat): Point { return { px, py }; }

export function swap(p: Point): Point {
  return MkPoint(p.py, p.px);
}

export type Box<a> = a;
// singleton inductive, whose constructor was MkBox

export function mapBox<t1, t2>(f: (_: t1) => t2): (_: t1) => t2 {
  return f;
}


