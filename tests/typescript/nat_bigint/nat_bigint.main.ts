// Runs the functions of NatBigInt.ts. The expected output,
// nat_bigint.main.out, is what Rocq computes for the same calls.
import * as N from "./NatBigInt.ts";

function arr<T>(l: N.List<T>): T[] {
  const out: T[] = [];
  while (l.tag === "Cons") { out.push(l._1); l = l._2; }
  return out;
}
const show = (l: N.List<unknown>) => "[" + arr(l).join(", ") + "]";

for (const n of [0n, 5n, 6n]) console.log(`fact ${n}: ${N.fact(n)}`);
for (const [a, b] of [[7n, 3n], [3n, 7n], [7n, 0n], [0n, 0n], [4n, 6n]])
  console.log(`nops ${a} ${b}: ${show(N.nops(a, b))}`);
for (const n of [0n, 1n, 7n, 10n]) console.log(`nunops ${n}: ${show(N.nunops(n))}`);
for (const [a, b] of [[3n, 3n], [3n, 4n], [4n, 3n], [0n, 1n]])
  console.log(`ntests ${a} ${b}: ${show(N.ntests(a, b))}`);
for (const a of [true, false]) for (const b of [true, false])
  console.log(`btests ${a} ${b}: ${show(N.btests(a, b))}`);
