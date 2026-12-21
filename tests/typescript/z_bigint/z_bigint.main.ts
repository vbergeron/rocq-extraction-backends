// Runs the functions of ZBigInt.ts on signed and large operands. The
// expected output, z_bigint.main.out, is what Rocq computes for the
// same calls, with its own definitions of the operations.
import * as Z from "./ZBigInt.ts";

function arr<T>(l: Z.List<T>): T[] {
  const out: T[] = [];
  while (l.tag === "Cons") { out.push(l._1); l = l._2; }
  return out;
}
const show = (l: Z.List<unknown>) => "[" + arr(l).join(", ") + "]";

const big = 2n ** 70n + 1n;
for (const [a, b] of [[17n, 5n], [17n, -5n], [-17n, 5n], [-17n, -5n],
                      [17n, 0n], [0n, 5n], [big, 3n], [-big, 3n]])
  console.log(`zops ${a} ${b}: ${show(Z.zops(a, b))}`);
for (const z of [0n, 5n, -5n, 6n, -6n, big])
  console.log(`zunops ${z}: ${show(Z.zunops(z))}`);
for (const [a, b] of [[3n, 3n], [3n, 4n], [4n, 3n], [-3n, 2n], [-4n, -4n]])
  console.log(`ztests ${a} ${b}: ${show(Z.ztests(a, b))}`);
for (const [a, b] of [[5n, 3n], [3n, 5n], [1n, 1n], [12n, 10n]])
  console.log(`pops ${a} ${b}: ${show(Z.pops(a, b))}`);
for (const [a, b] of [[5n, 3n], [3n, 5n], [0n, 6n], [12n, 10n]])
  console.log(`nops ${a} ${b}: ${show(Z.nops(a, b))}`);
for (const [a, b] of [[5n, 3n], [3n, 5n], [0n, 6n], [12n, 10n]])
  console.log(`nlebs ${a} ${b}: ${Z.nlebs(a, b)}`);
for (const z of [0n, 9n, -9n]) console.log(`zclass ${z}: ${Z.zclass(z)}`);
for (const p of [1n, 2n, 5n, 255n, 256n]) console.log(`psize ${p}: ${Z.psize(p)}`);
for (const n of [0n, 4n]) console.log(`nclass ${n}: ${Z.nclass(n)}`);
