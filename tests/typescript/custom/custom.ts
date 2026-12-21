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

export function getOr(o: bigint | undefined, d: bigint): bigint {
  return ((((fS: any) => (fN: any) => (o: any) => o === undefined ? fN(undefined) : fS(o))
             ((n: bigint) => n)
             ((_: unknown) => d)
             (o)) as bigint);
}

export function applyOpt(f: ((_: bigint) => bigint) | undefined,
  n: bigint): bigint | undefined {
  return ((((fS: any) => (fN: any) => (o: any) => o === undefined ? fN(undefined) : fS(o))
             ((g: (_: bigint) => bigint) => ((x: any) => x)(g(n)))
             ((_: unknown) => undefined)
             (f)) as bigint | undefined);
}

