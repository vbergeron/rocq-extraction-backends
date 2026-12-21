// File helpers on node:fs. Ported from IO.scala.
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";

/** The regular files under `dir`, recursively, sorted; none if it does not
 * exist. */
export function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => path.join(d.parentPath, d.name))
    .sort();
}

export function write(file: string, content: string | Uint8Array): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

/** Writes `content` unless the file already holds it, so that its date
 * (which watchers and incremental compilers look at) does not change.
 * Returns whether it wrote. */
export function writeIfChanged(file: string, content: Uint8Array): boolean {
  if (fs.existsSync(file) && Buffer.compare(fs.readFileSync(file), content) === 0) return false;
  write(file, content);
  return true;
}

export function deleteEmptyDirs(dir: string): void {
  if (!fs.existsSync(dir)) return;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory()) {
      const sub = path.join(dir, d.name);
      deleteEmptyDirs(sub);
      if (fs.readdirSync(sub).length === 0) fs.rmdirSync(sub);
    }
  }
}

export function sha256(parts: readonly string[]): string {
  const h = createHash("sha256");
  for (const p of parts) h.update(p).update("\0");
  return h.digest("hex");
}
