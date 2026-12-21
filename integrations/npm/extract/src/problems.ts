// Parses Rocq's messages: `File "f.v", line 3, characters 4-9:` followed
// by `Error: ...` or `Warning: ...` and the rest of the message, until the
// next position line. Ported from Problems.scala.
import * as path from "node:path";
import type { Problem } from "./model.ts";

const position = /^File "(.*)", line (\d+), characters (\d+)-(\d+):\s*$/;
const kind = /^(Error|Warning):?\s*(.*)$/;

/** `relativeTo` resolves relative file names, as printed by a Rocq run in
 * that directory. */
export function parseProblems(output: string, relativeTo: string): Problem[] {
  const lines = output.split(/\r?\n/);
  const starts = lines.flatMap((l, i) => (position.test(l) ? [i] : []));
  return starts.flatMap((start, k) => {
    const end = k + 1 < starts.length ? starts[k + 1] : lines.length;
    const pos = position.exec(lines[start])!;
    const body = lines.slice(start + 1, end);
    const m = body.length > 0 ? kind.exec(body[0]) : null;
    if (m === null) return [];
    const message = [m[2], ...body.slice(1)].map((l) => l.trim()).filter((l) => l !== "").join("\n");
    return [{
      file: path.resolve(relativeTo, pos[1]),
      line: Number(pos[2]),
      startColumn: Number(pos[3]),
      endColumn: Number(pos[4]),
      severity: m[1] === "Error" ? "error" : "warning",
      message,
    }];
  });
}
