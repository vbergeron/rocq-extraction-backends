export type Prod<a, b> =
  | { readonly tag: "Pair"; readonly _1: a; readonly _2: b };
export function Pair<a, b>(_1: a, _2: b): Prod<a, b> { return { tag: "Pair", _1, _2 }; }

export type List<a> =
  | { readonly tag: "Nil" }
  | { readonly tag: "Cons"; readonly _1: a; readonly _2: List<a> };
export function Nil<a>(): List<a> { return { tag: "Nil" }; }
export function Cons<a>(_1: a, _2: List<a>): List<a> { return { tag: "Cons", _1, _2 }; }

export type Comparison =
  | { readonly tag: "Eq" }
  | { readonly tag: "Lt" }
  | { readonly tag: "Gt" };
export function Eq(): Comparison { return { tag: "Eq" }; }
export function Lt(): Comparison { return { tag: "Lt" }; }
export function Gt(): Comparison { return { tag: "Gt" }; }

export function compOpp(r: Comparison): Comparison {
  switch (r.tag) {
    case "Eq": return Eq();
    case "Lt": return Gt();
    case "Gt": return Lt();
  }
}

export const succ: (_: bigint) => bigint = p => p + 1n;

export const add: (_: bigint) => (_: bigint) => bigint = a => b => a + b;

export function add_carry(x: bigint, y: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => ((p: bigint) => p * 2n + 1n)(add_carry(p,
                                          q)))
                                          ((q: bigint) => ((p: bigint) => p * 2n)(add_carry(p,
                                          q)))
                                          ((_: unknown) => ((p: bigint) => p * 2n + 1n)(succ(p)))
                                          (y)) as bigint);
                             })
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => ((p: bigint) => p * 2n)(add_carry(p,
                                          q)))
                                          ((q: bigint) => ((p: bigint) => p * 2n + 1n)(add(p)(q)))
                                          ((_: unknown) => ((p: bigint) => p * 2n)(succ(p)))
                                          (y)) as bigint);
                             })
             ((_: unknown) => ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                  ((q: bigint) => ((p: bigint) => p * 2n + 1n)(succ(q)))
                                  ((q: bigint) => ((p: bigint) => p * 2n)(succ(q)))
                                  ((_: unknown) => ((p: bigint) => p * 2n + 1n)(1n))
                                  (y)) as bigint))
             (x)) as bigint);
}

export function pred_double(x: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => ((p: bigint) => p * 2n + 1n)(((p: bigint) => p * 2n)(p)))
             ((p: bigint) => ((p: bigint) => p * 2n + 1n)(pred_double(p)))
             ((_: unknown) => 1n)
             (x)) as bigint);
}

export function pred_N(x: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => ((p: bigint) => p)(((p: bigint) => p * 2n)(p)))
             ((p: bigint) => ((p: bigint) => p)(pred_double(p)))
             ((_: unknown) => 0n)
             (x)) as bigint);
}

export type Mask =
  | { readonly tag: "IsNul" }
  | { readonly tag: "IsPos"; readonly _1: bigint }
  | { readonly tag: "IsNeg" };
export function IsNul(): Mask { return { tag: "IsNul" }; }
export function IsPos(_1: bigint): Mask { return { tag: "IsPos", _1 }; }
export function IsNeg(): Mask { return { tag: "IsNeg" }; }

export function succ_double_mask(x: Mask): Mask {
  switch (x.tag) {
    case "IsNul": return IsPos(1n);
    case "IsPos": {
      const p = x._1;
      return IsPos(((p: bigint) => p * 2n + 1n)(p));
    }
    case "IsNeg": return IsNeg();
  }
}

export function double_mask(x: Mask): Mask {
  if (x.tag === "IsPos") {
    const p = x._1;
    return IsPos(((p: bigint) => p * 2n)(p));
  }
  const x0 = x;
  return x0;
}

export function double_pred_mask(x: bigint): Mask {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => IsPos(((p: bigint) => p * 2n)(((p: bigint) => p * 2n)(p))))
             ((p: bigint) => IsPos(((p: bigint) => p * 2n)(pred_double(p))))
             ((_: unknown) => IsNul())
             (x)) as Mask);
}

export function sub_mask(x: bigint, y: bigint): Mask {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => double_mask(sub_mask(p,
                                          q)))
                                          ((q: bigint) => succ_double_mask(sub_mask(p,
                                          q)))
                                          ((_: unknown) => IsPos(((p: bigint) => p * 2n)(p)))
                                          (y)) as Mask);
                             })
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => succ_double_mask(sub_mask_carry(p,
                                          q)))
                                          ((q: bigint) => double_mask(sub_mask(p,
                                          q)))
                                          ((_: unknown) => IsPos(pred_double(p)))
                                          (y)) as Mask);
                             })
             ((_: unknown) => ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                  ((_: unknown) => IsNeg())
                                  ((_: unknown) => IsNeg())
                                  ((_: unknown) => IsNul())
                                  (y)) as Mask))
             (x)) as Mask);
}

export function sub_mask_carry(x: bigint, y: bigint): Mask {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => succ_double_mask(sub_mask_carry(p,
                                          q)))
                                          ((q: bigint) => double_mask(sub_mask(p,
                                          q)))
                                          ((_: unknown) => IsPos(pred_double(p)))
                                          (y)) as Mask);
                             })
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => double_mask(sub_mask_carry(p,
                                          q)))
                                          ((q: bigint) => succ_double_mask(sub_mask_carry(p,
                                          q)))
                                          ((_: unknown) => double_pred_mask(p))
                                          (y)) as Mask);
                             })
             ((_: unknown) => IsNeg())
             (x)) as Mask);
}

export const sub: (_: bigint) => (_: bigint) => bigint = a => b => a > b ? a - b : 1n;

export const mul: (_: bigint) => (_: bigint) => bigint = a => b => a * b;

export function iter<t1>(f: (_: t1) => t1, x: t1, n: bigint): t1 {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((n$: bigint) => f(iter<t1>(f,
             iter<t1>(f,
             x,
             n$),
             n$)))
             ((n$: bigint) => iter<t1>(f,
             iter<t1>(f,
             x,
             n$),
             n$))
             ((_: unknown) => f(x))
             (n)) as t1);
}

export const div2: (_: bigint) => bigint = p => p === 1n ? 1n : p >> 1n;

export function div2_up(p: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p0: bigint) => succ(p0))
             ((p0: bigint) => p0)
             ((_: unknown) => 1n)
             (p)) as bigint);
}

export function compare_cont(r: Comparison, x: bigint,
  y: bigint): Comparison {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => compare_cont(r,
                                          p,
                                          q))
                                          ((q: bigint) => compare_cont(Gt(),
                                          p,
                                          q))
                                          ((_: unknown) => Gt())
                                          (y)) as Comparison);
                             })
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => compare_cont(Lt(),
                                          p,
                                          q))
                                          ((q: bigint) => compare_cont(r,
                                          p,
                                          q))
                                          ((_: unknown) => Gt())
                                          (y)) as Comparison);
                             })
             ((_: unknown) => ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                  ((_: unknown) => Lt())
                                  ((_: unknown) => Lt())
                                  ((_: unknown) => r)
                                  (y)) as Comparison))
             (x)) as Comparison);
}

export function compare(x: bigint, x0: bigint): Comparison {
  return compare_cont(Eq(), x, x0);
}

export const eqb: (_: bigint) => (_: bigint) => boolean = a => b => a === b;

export function nsucc_double(x: bigint): bigint {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => ((p: bigint) => p)(1n))
             ((p: bigint) => ((p: bigint) => p)(((p: bigint) => p * 2n + 1n)(p)))
             (x)) as bigint);
}

export function ndouble(n: bigint): bigint {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => 0n)
             ((p: bigint) => ((p: bigint) => p)(((p: bigint) => p * 2n)(p)))
             (n)) as bigint);
}

export const lor: (_: bigint) => (_: bigint) => bigint = a => b => a | b;

export const land: (_: bigint) => (_: bigint) => bigint = a => b => a & b;

export function ldiff(p: bigint, q: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p0: bigint) => {
                                return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                           ((q0: bigint) => ndouble(ldiff(p0,
                                           q0)))
                                           ((q0: bigint) => nsucc_double(ldiff(p0,
                                           q0)))
                                           ((_: unknown) => ((p: bigint) => p)(((p: bigint) => p * 2n)(p0)))
                                           (q)) as bigint);
                              })
             ((p0: bigint) => {
                                return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                           ((q0: bigint) => ndouble(ldiff(p0,
                                           q0)))
                                           ((q0: bigint) => ndouble(ldiff(p0,
                                           q0)))
                                           ((_: unknown) => ((p: bigint) => p)(p))
                                           (q)) as bigint);
                              })
             ((_: unknown) => ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                  ((_: unknown) => 0n)
                                  ((_: unknown) => ((p: bigint) => p)(1n))
                                  ((_: unknown) => 0n)
                                  (q)) as bigint))
             (p)) as bigint);
}

export const lxor: (_: bigint) => (_: bigint) => bigint = a => b => a ^ b;

export const succ_double: (_: bigint) => bigint = n => n * 2n + 1n;

export const double: (_: bigint) => bigint = n => n * 2n;

export function succ_pos(n: bigint): bigint {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => 1n)
             ((p: bigint) => succ(p))
             (n)) as bigint);
}

export const sub0: (_: bigint) => (_: bigint) => bigint = a => b => a > b ? a - b : 0n;

export function compare0(n: bigint, m: bigint): Comparison {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
                                  ((_: unknown) => Eq())
                                  ((_: unknown) => Lt())
                                  (m)) as Comparison))
             ((n$: bigint) => {
                                return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
                                           ((_: unknown) => Gt())
                                           ((m$: bigint) => compare(n$,
                                           m$))
                                           (m)) as Comparison);
                              })
             (n)) as Comparison);
}

export const leb: (_: bigint) => (_: bigint) => boolean = a => b => a <= b;

export function pos_div_eucl(a: bigint, b: bigint): Prod<bigint, bigint> {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((a$: bigint) => {
                                const s = pos_div_eucl(a$, b);
                                switch (s.tag) {
                                  case "Pair": {
                                    const q = s._1;
                                    const r = s._2;
                                    const r$: bigint = succ_double(r);
                                    const s0 = leb(b)(r$);
                                    switch (s0) {
                                      case true: return Pair<bigint, bigint>(succ_double(q),
                                                   sub0(r$)(b));
                                      case false: return Pair<bigint, bigint>(double(q),
                                                    r$);
                                    }
                                  }
                                }
                              })
             ((a$: bigint) => {
                                const s = pos_div_eucl(a$, b);
                                switch (s.tag) {
                                  case "Pair": {
                                    const q = s._1;
                                    const r = s._2;
                                    const r$: bigint = double(r);
                                    const s0 = leb(b)(r$);
                                    switch (s0) {
                                      case true: return Pair<bigint, bigint>(succ_double(q),
                                                   sub0(r$)(b));
                                      case false: return Pair<bigint, bigint>(double(q),
                                                    r$);
                                    }
                                  }
                                }
                              })
             ((_: unknown) => ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
                                  ((_: unknown) => Pair<bigint, bigint>(0n,
                                  ((p: bigint) => p)(1n)))
                                  ((p: bigint) => {
                                                    return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                                               ((_: unknown) => Pair<bigint, bigint>(0n,
                                                               ((p: bigint) => p)(1n)))
                                                               ((_: unknown) => Pair<bigint, bigint>(0n,
                                                               ((p: bigint) => p)(1n)))
                                                               ((_: unknown) => Pair<bigint, bigint>(((p: bigint) => p)(1n),
                                                               0n))
                                                               (p)) as Prod<bigint, bigint>);
                                                  })
                                  (b)) as Prod<bigint, bigint>))
             (a)) as Prod<bigint, bigint>);
}

export const lor0: (_: bigint) => (_: bigint) => bigint = a => b => a | b;

export const land0: (_: bigint) => (_: bigint) => bigint = a => b => a & b;

export function ldiff0(n: bigint, m: bigint): bigint {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => 0n)
             ((p: bigint) => {
                               return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
                                          ((_: unknown) => n)
                                          ((q: bigint) => ldiff(p,
                                          q))
                                          (m)) as bigint);
                             })
             (n)) as bigint);
}

export const lxor0: (_: bigint) => (_: bigint) => bigint = a => b => a ^ b;

export const double0: (_: bigint) => bigint = z => z * 2n;

export const succ_double0: (_: bigint) => bigint = z => z * 2n + 1n;

export const pred_double0: (_: bigint) => bigint = z => z * 2n - 1n;

export function pos_sub(x: bigint, y: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => double0(pos_sub(p,
                                          q)))
                                          ((q: bigint) => succ_double0(pos_sub(p,
                                          q)))
                                          ((_: unknown) => ((p: bigint) => p)(((p: bigint) => p * 2n)(p)))
                                          (y)) as bigint);
                             })
             ((p: bigint) => {
                               return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                          ((q: bigint) => pred_double0(pos_sub(p,
                                          q)))
                                          ((q: bigint) => double0(pos_sub(p,
                                          q)))
                                          ((_: unknown) => ((p: bigint) => p)(pred_double(p)))
                                          (y)) as bigint);
                             })
             ((_: unknown) => ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
                                  ((q: bigint) => ((p: bigint) => -p)(((p: bigint) => p * 2n)(q)))
                                  ((q: bigint) => ((p: bigint) => -p)(pred_double(q)))
                                  ((_: unknown) => 0n)
                                  (y)) as bigint))
             (x)) as bigint);
}

export const add0: (_: bigint) => (_: bigint) => bigint = a => b => a + b;

export const opp: (_: bigint) => bigint = a => -a;

export const sub1: (_: bigint) => (_: bigint) => bigint = a => b => a - b;

export const mul0: (_: bigint) => (_: bigint) => bigint = a => b => a * b;

export function pow_pos(z: bigint): (_: bigint) => bigint {
  return ((p: (_: bigint) => bigint, p0: bigint) => (x: bigint) => iter<bigint>(p,
    p0, x))(mul0(z), ((p: bigint) => p)(1n));
}

export const pow: (_: bigint) => (_: bigint) => bigint = a => b => b < 0n ? 0n : a ** b;

export function compare1(x: bigint, y: bigint): Comparison {
  return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
             ((_: unknown) => ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                  ((_: unknown) => Eq())
                                  ((_: unknown) => Lt())
                                  ((_: unknown) => Gt())
                                  (y)) as Comparison))
             ((x$: bigint) => {
                                return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                           ((_: unknown) => Gt())
                                           ((y$: bigint) => compare(x$,
                                           y$))
                                           ((_: unknown) => Gt())
                                           (y)) as Comparison);
                              })
             ((x$: bigint) => {
                                return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                           ((_: unknown) => Lt())
                                           ((_: unknown) => Lt())
                                           ((y$: bigint) => compOpp(compare(x$,
                                           y$)))
                                           (y)) as Comparison);
                              })
             (x)) as Comparison);
}

export const leb0: (_: bigint) => (_: bigint) => boolean = a => b => a <= b;

export const ltb: (_: bigint) => (_: bigint) => boolean = a => b => a < b;

export const eqb0: (_: bigint) => (_: bigint) => boolean = a => b => a === b;

export const max: (_: bigint) => (_: bigint) => bigint = a => b => a > b ? a : b;

export const min: (_: bigint) => (_: bigint) => bigint = a => b => a < b ? a : b;

export function of_N(n: bigint): bigint {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => 0n)
             ((p: bigint) => ((p: bigint) => p)(p))
             (n)) as bigint);
}

export function pos_div_eucl0(a: bigint, b: bigint): Prod<bigint, bigint> {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((a$: bigint) => {
                                const s = pos_div_eucl0(a$, b);
                                switch (s.tag) {
                                  case "Pair": {
                                    const q = s._1;
                                    const r = s._2;
                                    const r$: bigint =
                                      add0(mul0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(r))(((p: bigint) => p)(1n));
                                    const s0 = ltb(r$)(b);
                                    switch (s0) {
                                      case true: return Pair<bigint, bigint>(mul0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(q),
                                                   r$);
                                      case false: return Pair<bigint, bigint>(add0(mul0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(q))(((p: bigint) => p)(1n)),
                                                    sub1(r$)(b));
                                    }
                                  }
                                }
                              })
             ((a$: bigint) => {
                                const s = pos_div_eucl0(a$, b);
                                switch (s.tag) {
                                  case "Pair": {
                                    const q = s._1;
                                    const r = s._2;
                                    const r$: bigint =
                                      mul0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(r);
                                    const s0 = ltb(r$)(b);
                                    switch (s0) {
                                      case true: return Pair<bigint, bigint>(mul0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(q),
                                                   r$);
                                      case false: return Pair<bigint, bigint>(add0(mul0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(q))(((p: bigint) => p)(1n)),
                                                    sub1(r$)(b));
                                    }
                                  }
                                }
                              })
             ((_: unknown) => ((): Prod<bigint, bigint> => {
                                const s =
                                  leb0(((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))(b);
                                switch (s) {
                                  case true: return Pair<bigint, bigint>(0n,
                                               ((p: bigint) => p)(1n));
                                  case false: return Pair<bigint, bigint>(((p: bigint) => p)(1n),
                                                0n);
                                }
                              })())
             (a)) as Prod<bigint, bigint>);
}

export function div_eucl(a: bigint, b: bigint): Prod<bigint, bigint> {
  return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
             ((_: unknown) => Pair<bigint, bigint>(0n,
             0n))
             ((a$: bigint) => {
                                return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                           ((_: unknown) => Pair<bigint, bigint>(0n,
                                           a))
                                           ((_: unknown) => pos_div_eucl0(a$,
                                           b))
                                           ((b$: bigint) => {
                                                              const s =
                                                                pos_div_eucl0(a$,
                                                                ((p: bigint) => p)(b$));
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return ((
                                                                    ((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                                                    ((_: unknown) => Pair<bigint, bigint>(opp(q),
                                                                    0n))
                                                                    ((_: unknown) => Pair<bigint, bigint>(opp(add0(q)(((p: bigint) => p)(1n))),
                                                                    add0(b)(r)))
                                                                    ((_: unknown) => Pair<bigint, bigint>(opp(add0(q)(((p: bigint) => p)(1n))),
                                                                    add0(b)(r)))
                                                                    (r)) as Prod<bigint, bigint>);
                                                                }
                                                              }
                                                            })
                                           (b)) as Prod<bigint, bigint>);
                              })
             ((a$: bigint) => {
                                return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                           ((_: unknown) => Pair<bigint, bigint>(0n,
                                           a))
                                           ((_: unknown) => {
                                                              const s =
                                                                pos_div_eucl0(a$,
                                                                b);
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return ((
                                                                    ((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                                                    ((_: unknown) => Pair<bigint, bigint>(opp(q),
                                                                    0n))
                                                                    ((_: unknown) => Pair<bigint, bigint>(opp(add0(q)(((p: bigint) => p)(1n))),
                                                                    sub1(b)(r)))
                                                                    ((_: unknown) => Pair<bigint, bigint>(opp(add0(q)(((p: bigint) => p)(1n))),
                                                                    sub1(b)(r)))
                                                                    (r)) as Prod<bigint, bigint>);
                                                                }
                                                              }
                                                            })
                                           ((b$: bigint) => {
                                                              const s =
                                                                pos_div_eucl0(a$,
                                                                ((p: bigint) => p)(b$));
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return Pair<bigint, bigint>(q,
                                                                    opp(r));
                                                                }
                                                              }
                                                            })
                                           (b)) as Prod<bigint, bigint>);
                              })
             (a)) as Prod<bigint, bigint>);
}

export const div: (_: bigint) => (_: bigint) => bigint = a => b => { if (b === 0n) return 0n; const q = a / b; return a % b !== 0n && (a < 0n) !== (b < 0n) ? q - 1n : q; };

export const modulo: (_: bigint) => (_: bigint) => bigint = a => b => { if (b === 0n) return a; const r = a % b; return r !== 0n && (r < 0n) !== (b < 0n) ? r + b : r; };

export function quotrem(a: bigint, b: bigint): Prod<bigint, bigint> {
  return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
             ((_: unknown) => Pair<bigint, bigint>(0n,
             0n))
             ((a0: bigint) => {
                                return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                           ((_: unknown) => Pair<bigint, bigint>(0n,
                                           a))
                                           ((b0: bigint) => {
                                                              const s =
                                                                pos_div_eucl(a0,
                                                                ((p: bigint) => p)(b0));
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return Pair<bigint, bigint>(of_N(q),
                                                                    of_N(r));
                                                                }
                                                              }
                                                            })
                                           ((b0: bigint) => {
                                                              const s =
                                                                pos_div_eucl(a0,
                                                                ((p: bigint) => p)(b0));
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return Pair<bigint, bigint>(opp(of_N(q)),
                                                                    of_N(r));
                                                                }
                                                              }
                                                            })
                                           (b)) as Prod<bigint, bigint>);
                              })
             ((a0: bigint) => {
                                return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
                                           ((_: unknown) => Pair<bigint, bigint>(0n,
                                           a))
                                           ((b0: bigint) => {
                                                              const s =
                                                                pos_div_eucl(a0,
                                                                ((p: bigint) => p)(b0));
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return Pair<bigint, bigint>(opp(of_N(q)),
                                                                    opp(of_N(r)));
                                                                }
                                                              }
                                                            })
                                           ((b0: bigint) => {
                                                              const s =
                                                                pos_div_eucl(a0,
                                                                ((p: bigint) => p)(b0));
                                                              switch (s.tag) {
                                                                case "Pair": {
                                                                  const q = s._1;
                                                                  const r = s._2;
                                                                  return Pair<bigint, bigint>(of_N(q),
                                                                    opp(of_N(r)));
                                                                }
                                                              }
                                                            })
                                           (b)) as Prod<bigint, bigint>);
                              })
             (a)) as Prod<bigint, bigint>);
}

export const quot: (_: bigint) => (_: bigint) => bigint = a => b => b === 0n ? 0n : a / b;

export const rem: (_: bigint) => (_: bigint) => bigint = a => b => b === 0n ? a : a % b;

export const even: (_: bigint) => boolean = z => (z & 1n) === 0n;

export const div0: (_: bigint) => bigint = z => z >> 1n;

export const shiftl: (_: bigint) => (_: bigint) => bigint = a => n => n >= 0n ? a << n : a >> -n;

export const shiftr: (_: bigint) => (_: bigint) => bigint = a => n => n >= 0n ? a >> n : a << -n;

export const lor1: (_: bigint) => (_: bigint) => bigint = a => b => a | b;

export const land1: (_: bigint) => (_: bigint) => bigint = a => b => a & b;

export const lxor1: (_: bigint) => (_: bigint) => bigint = a => b => a ^ b;

export function zclass(z: bigint): bigint {
  return ((((f0: any) => (fp: any) => (fn: any) => (z: bigint) => z === 0n ? f0(undefined) : z > 0n ? fp(z) : fn(-z))
             ((_: unknown) => ((p: bigint) => p)(((p: bigint) => p * 2n)(1n)))
             ((_: unknown) => ((p: bigint) => p)(1n))
             ((_: unknown) => ((p: bigint) => -p)(1n))
             (z)) as bigint);
}

export function psize(p: bigint): bigint {
  return ((((fI: any) => (fO: any) => (fH: any) => (p: bigint) => p === 1n ? fH(undefined) : (p & 1n) === 1n ? fI(p >> 1n) : fO(p >> 1n))
             ((q: bigint) => succ(psize(q)))
             ((q: bigint) => succ(psize(q)))
             ((_: unknown) => 1n)
             (p)) as bigint);
}

export function nclass(n: bigint): bigint {
  return ((((f0: any) => (fp: any) => (n: bigint) => n === 0n ? f0(undefined) : fp(n))
             ((_: unknown) => ((p: bigint) => p)(1n))
             ((_: unknown) => 0n)
             (n)) as bigint);
}

export function zops(a: bigint, b: bigint): List<bigint> {
  return Cons<bigint>(add0(a)(b), Cons<bigint>(sub1(a)(b),
    Cons<bigint>(mul0(a)(b), Cons<bigint>(div(a)(b),
    Cons<bigint>(modulo(a)(b), Cons<bigint>(quot(a)(b),
    Cons<bigint>(rem(a)(b), Cons<bigint>(max(a)(b), Cons<bigint>(min(a)(b),
    Cons<bigint>(shiftl(a)(b), Cons<bigint>(shiftr(a)(b),
    Cons<bigint>(pow(a)(b), Cons<bigint>(lor1(a)(b),
    Cons<bigint>(land1(a)(b), Cons<bigint>(lxor1(a)(b),
    Nil<bigint>())))))))))))))));
}

export function zunops(z: bigint): List<bigint> {
  return Cons<bigint>(opp(z), Cons<bigint>(double0(z),
    Cons<bigint>(succ_double0(z), Cons<bigint>(pred_double0(z),
    Cons<bigint>(div0(z), Nil<bigint>())))));
}

export function ztests(a: bigint, b: bigint): List<boolean> {
  return Cons<boolean>(eqb0(a)(b), Cons<boolean>(leb0(a)(b),
    Cons<boolean>(ltb(a)(b), Cons<boolean>(even(a), Nil<boolean>()))));
}

export function pops(a: bigint, b: bigint): List<bigint> {
  return Cons<bigint>(add(a)(b), Cons<bigint>(sub(a)(b),
    Cons<bigint>(mul(a)(b), Cons<bigint>(succ(a), Cons<bigint>(div2(a),
    Cons<bigint>(lor(a)(b), Nil<bigint>()))))));
}

export function nops(a: bigint, b: bigint): List<bigint> {
  return Cons<bigint>(sub0(a)(b), Cons<bigint>(double(a),
    Cons<bigint>(succ_double(a), Cons<bigint>(lor0(a)(b),
    Cons<bigint>(land0(a)(b), Cons<bigint>(lxor0(a)(b),
    Cons<bigint>(land(((p: bigint) => p * 2n + 1n)(((p: bigint) => p * 2n + 1n)(1n)))(((p: bigint) => p * 2n)(((p: bigint) => p * 2n + 1n)(1n))),
    Nil<bigint>())))))));
}

export function nlebs(x: bigint, x0: bigint): boolean {
  return leb(x)(x0);
}

