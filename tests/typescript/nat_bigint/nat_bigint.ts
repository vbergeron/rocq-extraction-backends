export const andb: (_: boolean) => (_: boolean) => boolean = a => b => a && b;

export const orb: (_: boolean) => (_: boolean) => boolean = a => b => a || b;

export const implb: (_: boolean) => (_: boolean) => boolean = a => b => !a || b;

export const xorb: (_: boolean) => (_: boolean) => boolean = a => b => a !== b;

export const negb: (_: boolean) => boolean = b => !b;

export type List<a> =
  | { readonly tag: "Nil" }
  | { readonly tag: "Cons"; readonly _1: a; readonly _2: List<a> };
export function Nil<a>(): List<a> { return { tag: "Nil" }; }
export function Cons<a>(_1: a, _2: List<a>): List<a> { return { tag: "Cons", _1, _2 }; }

export const pred: (_: bigint) => bigint = n => n > 0n ? n - 1n : 0n;

export const add: (_: bigint) => (_: bigint) => bigint = a => b => a + b;

export const double: (_: bigint) => bigint = n => n * 2n;

export const mul: (_: bigint) => (_: bigint) => bigint = a => b => a * b;

export const sub: (_: bigint) => (_: bigint) => bigint = a => b => a > b ? a - b : 0n;

export const eqb: (_: bigint) => (_: bigint) => boolean = a => b => a === b;

export const leb: (_: bigint) => (_: bigint) => boolean = a => b => a <= b;

export const ltb: (_: bigint) => (_: bigint) => boolean = a => b => a < b;

export const max: (_: bigint) => (_: bigint) => bigint = a => b => a > b ? a : b;

export const min: (_: bigint) => (_: bigint) => bigint = a => b => a < b ? a : b;

export const even: (_: bigint) => boolean = n => (n & 1n) === 0n;

export const odd: (_: bigint) => boolean = n => (n & 1n) === 1n;

export const pow: (_: bigint) => (_: bigint) => bigint = a => b => a ** b;

export const div: (_: bigint) => (_: bigint) => bigint = a => b => b === 0n ? 0n : a / b;

export const modulo: (_: bigint) => (_: bigint) => bigint = a => b => b === 0n ? a : a % b;

export const gcd: (_: bigint) => (_: bigint) => bigint = a => b => { while (b !== 0n) { const r = a % b; a = b; b = r; } return a; };

export const square: (_: bigint) => bigint = n => n * n;

export const div2: (_: bigint) => bigint = n => n >> 1n;

export function fact(n: bigint): bigint {
  return ((((fO: any) => (fS: any) => (n: bigint) => n === 0n ? fO(undefined) : fS(n - 1n))
             ((_: unknown) => ((n: bigint) => n + 1n)(0n))
             ((p: bigint) => mul(n)(fact(p)))
             (n)) as bigint);
}

export function nops(a: bigint, b: bigint): List<bigint> {
  return Cons<bigint>(add(a)(b), Cons<bigint>(sub(a)(b),
    Cons<bigint>(mul(a)(b), Cons<bigint>(div(a)(b),
    Cons<bigint>(modulo(a)(b), Cons<bigint>(pow(a)(b),
    Cons<bigint>(max(a)(b), Cons<bigint>(min(a)(b), Cons<bigint>(gcd(a)(b),
    Nil<bigint>())))))))));
}

export function nunops(n: bigint): List<bigint> {
  return Cons<bigint>(((n: bigint) => n + 1n)(n), Cons<bigint>(pred(n),
    Cons<bigint>(double(n), Cons<bigint>(square(n), Cons<bigint>(div2(n),
    Nil<bigint>())))));
}

export function ntests(a: bigint, b: bigint): List<boolean> {
  return Cons<boolean>(eqb(a)(b), Cons<boolean>(leb(a)(b),
    Cons<boolean>(ltb(a)(b), Cons<boolean>(even(a), Cons<boolean>(odd(a),
    Nil<boolean>())))));
}

export function btests(a: boolean, b: boolean): List<boolean> {
  return Cons<boolean>(andb(a)(b), Cons<boolean>(orb(a)(b),
    Cons<boolean>(implb(a)(b), Cons<boolean>(xorb(a)(b),
    Cons<boolean>(negb(a),
    Cons<boolean>(((): boolean => {
                    switch (a) {
                      case true: return b;
                      case false: return negb(b);
                    }
                  })(),
    Nil<boolean>()))))));
}

