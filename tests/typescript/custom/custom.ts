export const add: (_: bigint) => (_: bigint) => bigint = a => b => a + b;

export function fact(n: bigint): bigint {
  return ((((fO: any) => (fS: any) => (n: bigint) => n === 0n ? fO(undefined) : fS(n - 1n))
             ((_: unknown) => ((n: bigint) => n + 1n)(0n))
             ((p: bigint) => ((a: bigint) => (b: bigint) => a * b)(n)(fact(p)))
             (n)) as bigint);
}

export function isZero(n: bigint): boolean {
  return ((((fO: any) => (fS: any) => (n: bigint) => n === 0n ? fO(undefined) : fS(n - 1n))
             ((_: unknown) => true)
             ((_: unknown) => false)
             (n)) as boolean);
}

export function xorb$(a: boolean, b: boolean): boolean {
  switch (a) {
    case true: {
      switch (b) {
        case true: return false;
        case false: return true;
      }
    }
    case false: return b;
  }
}

export function double(n: bigint): bigint {
  return add(n)(n);
}

