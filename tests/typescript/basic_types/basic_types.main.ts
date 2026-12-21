// Runs the functions of BasicTypes.ts on native tuples, booleans and
// undefined.
import * as B from "./BasicTypes.ts";

function list<T>(xs: T[]): B.List<T> {
  return xs.reduceRight((l: B.List<T>, x) => B.Cons(x, l), B.Nil<T>());
}
function arr<T>(l: B.List<T>): T[] {
  const out: T[] = [];
  while (l.tag === "Cons") { out.push(l._1); l = l._2; }
  return out;
}

console.log(JSON.stringify(B.swap([1, "a"])));
console.log(B.swapFst([1, "a"]));
console.log(JSON.stringify(B.assoc([[1, 2], 3])));
const zipped = B.zip(list([1, 2, 3]), list(["x", "y"]));
console.log(JSON.stringify(arr(zipped)));
const [xs, ys] = B.unzip(zipped);
console.log(JSON.stringify([arr(xs), arr(ys)]));
console.log(B.both([true, true]), B.both([true, false]));
console.log(B.ttv, B.onUnit(undefined), JSON.stringify(B.pairOfUnit(undefined)));
