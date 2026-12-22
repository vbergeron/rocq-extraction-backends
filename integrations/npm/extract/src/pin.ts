// The pinned toolchain: `rocq-toolchain.json`, usually at the root of the
// repository, records the Rocq version its generated files were built
// with. A build with another Rocq fails, so that a task runner hashing
// the file (turbo's `globalDependencies`) never reuses outputs of another
// toolchain, and two machines do not silently disagree.
//
//   { "rocq": "9.4+alpha" }
import * as fs from "node:fs";
import * as path from "node:path";
import { RocqError } from "./model.ts";
import type { Toolchain } from "./toolchain.ts";
import { installHint, rocqVersion } from "./toolchain.ts";

export const pinFileName = "rocq-toolchain.json";

/** The nearest `rocq-toolchain.json` in `dir` or its parents. */
export function findToolchainPin(dir: string): string | undefined {
  for (let d = path.resolve(dir); ; d = path.dirname(d)) {
    const f = path.join(d, pinFileName);
    if (fs.existsSync(f)) return f;
    if (path.dirname(d) === d) return undefined;
  }
}

/** The version in `rocq --version`'s output: `9.4+alpha` in
 * `The Rocq Prover, version 9.4+alpha`. */
export function parseRocqVersion(output: string): string | undefined {
  return /\bversion\s+(\S+)/.exec(output)?.[1];
}

export async function checkToolchainPin(toolchain: Toolchain, pinFile: string, cwd: string): Promise<void> {
  let pinned: unknown;
  try {
    pinned = (JSON.parse(fs.readFileSync(pinFile, "utf8")) as { rocq?: unknown }).rocq;
  } catch (e) {
    throw new RocqError(`${pinFile}: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (typeof pinned !== "string") throw new RocqError(`${pinFile}: expected { "rocq": "<version>" }`);
  const output = await rocqVersion(toolchain, cwd);
  const installed = parseRocqVersion(output);
  if (installed !== pinned) {
    throw new RocqError(
      `${pinFile} pins Rocq ${pinned}, but \`${toolchain.binary ?? "rocq"} --version\` says ` +
        `${installed ?? JSON.stringify(output)}. Install that version, or update the pin ` +
        `(every machine sharing generated files must use the same Rocq).\n${installHint}`);
  }
}
