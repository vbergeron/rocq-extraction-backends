// Moves freshly extracted files into the output directory. Ported from
// Sync.scala, with one difference: the output directory is in the user's
// source tree, so only files that an earlier run wrote (listed in a
// manifest in the cache) are deleted, never other files.
import * as fs from "node:fs";
import * as path from "node:path";
import { deleteEmptyDirs, write, writeIfChanged } from "./io.ts";

export interface SyncResult {
  /** The files of the output directory written by this run, sorted. */
  readonly files: string[];
  /** Those whose content changed. */
  readonly changed: string[];
  /** The files of an earlier run that were deleted. */
  readonly deleted: string[];
}

/** Copies each file of `generated` to `outputDir`, writing only the files
 * whose content changed, and deletes the files written by the previous
 * run (in `manifest`) that are not produced any more. */
export function sync(generated: readonly string[], outputDir: string, manifest: string): SyncResult {
  const previous = fs.existsSync(manifest)
    ? fs.readFileSync(manifest, "utf8").split("\n").filter((l) => l !== "")
    : [];
  const names = generated.map((g) => path.basename(g)).sort();
  const changed: string[] = [];
  for (const g of generated) {
    const target = path.join(outputDir, path.basename(g));
    if (writeIfChanged(target, fs.readFileSync(g))) changed.push(target);
  }
  const deleted: string[] = [];
  for (const n of previous) {
    if (names.includes(n)) continue;
    const stale = path.join(outputDir, n);
    if (fs.existsSync(stale)) {
      fs.rmSync(stale);
      deleted.push(stale);
    }
  }
  write(manifest, names.map((n) => n + "\n").join(""));
  deleteEmptyDirs(outputDir);
  return { files: names.map((n) => path.join(outputDir, n)), changed: changed.sort(), deleted };
}
