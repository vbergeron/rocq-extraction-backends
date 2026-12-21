import * as M from "./Custom.ts";

console.log(M.fact(20n));
console.log(M.isZero(0n), M.isZero(3n));
console.log(M.xorb$(true, true), M.xorb$(true, false), M.xorb$(false, true));
console.log(M.double(21n));
