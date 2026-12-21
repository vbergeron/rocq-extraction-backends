import * as M from "./PartialApp.ts";

function num(n: M.Nat): number {
  let k = 0;
  while (n.tag === "S") { k++; n = n._1; }
  return k;
}
function nat(k: number): M.Nat { return k === 0 ? M.O() : M.S(nat(k - 1)); }
function list(l: M.List<M.Nat>): number[] {
  const r: number[] = [];
  while (l.tag === "Cons") { r.push(num(l._1)); l = l._2; }
  return r;
}
const l = M.Cons(nat(1), M.Cons(nat(2), M.Nil()));

console.log(list(M.addTo(nat(10), l)).join(" "));
console.log(list(M.addAll(nat(3), l)).join(" "));
console.log(num(M.sum(nat(4), nat(5))));
console.log(num(M.picked(nat(7))));
