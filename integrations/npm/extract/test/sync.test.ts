// The output directory is in the user's source tree: only files written
// by an earlier run are ever deleted.
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { sync } from "../src/sync.ts";
import { read, tempDir, write } from "./util.ts";

test("sync writes changed files and deletes only its own stale ones", () => {
  const dir = tempDir();
  const gen = path.join(dir, "gen");
  const out = path.join(dir, "out");
  const manifest = path.join(dir, "cache", "manifest");
  const userFile = write(path.join(out, "user.ts"), "export const mine = 1;\n");

  const a = write(path.join(gen, "A.ts"), "export const a = 1;\n");
  const b = write(path.join(gen, "B.ts"), "export const b = 1;\n");
  let r = sync([a, b], out, manifest);
  assert.deepEqual(r.files, [path.join(out, "A.ts"), path.join(out, "B.ts")]);
  assert.deepEqual(r.changed, r.files);

  // Unchanged content: not rewritten, so its date stays
  const before = fs.statSync(path.join(out, "A.ts")).mtimeMs;
  write(b, "export const b = 2;\n");
  r = sync([a, b], out, manifest);
  assert.deepEqual(r.changed, [path.join(out, "B.ts")]);
  assert.equal(fs.statSync(path.join(out, "A.ts")).mtimeMs, before);

  // B is not produced any more: deleted; the user's file is kept
  r = sync([a], out, manifest);
  assert.deepEqual(r.deleted, [path.join(out, "B.ts")]);
  assert.equal(fs.existsSync(path.join(out, "B.ts")), false);
  assert.equal(read(userFile), "export const mine = 1;\n");
});
