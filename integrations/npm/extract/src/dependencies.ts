// The dependency graph of a set of `.v` files, from the make-style output
// of `rocq dep`: `A.vo A.glob ...: A.v B.vo /lib/Init.vo`. Ported from
// Dependencies.scala.
import * as path from "node:path";
import { RocqError } from "./model.ts";

export type Graph = Map<string, Set<string>>;

function toSource(vo: string, cwd: string): string {
  return path.resolve(cwd, vo.slice(0, -1));
}

/** Each project file with the project files it requires. Files outside
 * `files` (the standard library, other load paths) are dropped. Paths in
 * the output are resolved against `cwd`. */
export function parseDependencies(output: string, files: ReadonlySet<string>, cwd: string): Graph {
  const joined = output.replace(/\\\r?\n/g, " ");
  const deps: Graph = new Map([...files].map((f) => [f, new Set<string>()]));
  for (const line of joined.split(/\r?\n/)) {
    const colon = line.indexOf(": ");
    if (colon <= 0) continue;
    const target = line.slice(0, colon).trim().split(/\s+/)[0];
    if (!target.endsWith(".vo")) continue;
    const file = toSource(target, cwd);
    const own = deps.get(file);
    if (own === undefined) continue;
    for (const s of line.slice(colon + 2).trim().split(/\s+/)) {
      if (!s.endsWith(".vo")) continue;
      const required = toSource(s, cwd);
      if (required !== file && files.has(required)) own.add(required);
    }
  }
  return deps;
}

/** The files in an order where each comes after the files it requires,
 * ties broken by path so that the order is stable. */
export function topologicalOrder(graph: Graph): string[] {
  const order: string[] = [];
  const done = new Set<string>();
  const visiting: string[] = [];
  const visit = (f: string): void => {
    if (done.has(f)) return;
    const i = visiting.indexOf(f);
    if (i >= 0) {
      throw new RocqError("Rocq files require each other in a cycle: " + [...visiting.slice(i), f].join(" -> "));
    }
    visiting.push(f);
    for (const d of [...(graph.get(f) ?? [])].sort()) visit(d);
    visiting.pop();
    done.add(f);
    order.push(f);
  };
  for (const f of [...graph.keys()].sort()) visit(f);
  return order;
}
