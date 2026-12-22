import { divmod, fact, sumUpTo } from "@example/proofs/Arith";

console.log(`fact(20) = ${fact(20n)}`);
console.log(`sumUpTo(100) = ${sumUpTo(100n)}`);
const [q, r] = divmod(17n, 5n);
console.log(`divmod(17, 5) = ${q}, ${r}`);
