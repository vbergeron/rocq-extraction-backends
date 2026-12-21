import * as M from "./Custom.ts";

console.log(M.fact(20n));
console.log(M.isZero(0n), M.isZero(3n));
console.log(M.xorb$(true, true), M.xorb$(true, false), M.xorb$(false, true));
console.log(M.double(21n));
console.log(M.getOr(5n, 0n), M.getOr(undefined, 7n));
console.log(M.applyOpt((n: bigint) => n * 2n, 4n), M.applyOpt(undefined, 4n));
