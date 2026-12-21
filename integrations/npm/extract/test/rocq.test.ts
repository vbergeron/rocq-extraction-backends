// Runs the real `rocq`, see `rocqAvailable` in util.ts. Ported from the
// JVM core's RocqTests.scala.
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { compile } from "../src/compiler.ts";
import { extract } from "../src/config.ts";
import { listFiles } from "../src/io.ts";
import type { Logger } from "../src/model.ts";
import { RocqError, silentLogger } from "../src/model.ts";
import { checkToolchain } from "../src/toolchain.ts";
import { read, skipWithoutRocq, tempDir, write } from "./util.ts";

class Recorder implements Logger {
  infos: string[] = [];
  debug(): void {}
  info(msg: string): void { this.infos.push(msg); }
  warn(): void {}
  error(): void {}
}

function project(): { dir: string; src: string } {
  const dir = tempDir();
  const src = path.join(dir, "theories");
  write(path.join(src, "Sub/Base.v"), "Definition two : nat := 2.\n");
  write(path.join(src, "Arith.v"),
    "Require My.Sub.Base.\nDefinition addNat (n m : nat) : nat := n + m + My.Sub.Base.two.\n");
  return { dir, src };
}

const config = {
  theories: { dir: "theories", logicalName: "My" },
  preludes: ["natBigInt"],
  extractions: [{ name: "Arith", module: "My.Arith", definitions: ["addNat"] }],
} as const;

test("compile and extract", { skip: skipWithoutRocq }, async () => {
  const { dir, src } = project();
  const log = new Recorder();
  const r = await extract(config, { cwd: dir, logger: log });
  assert.deepEqual(log.infos, ["Rocq: compiling My/Sub/Base.v", "Rocq: compiling My/Arith.v", "Rocq: extracting Arith"]);
  // Nothing written next to the sources
  assert.ok(listFiles(src).every((f) => f.endsWith(".v")));
  assert.deepEqual(r.files, [path.join(dir, "generated", "Arith.ts")]);
  assert.match(read(r.files[0]), /export const addNat: \(_: bigint\) => \(_: bigint\) => bigint|export function addNat\(n: bigint, m: bigint\): bigint/);

  // Nothing changed: nothing recompiled, the file not rewritten
  log.infos = [];
  const again = await extract(config, { cwd: dir, logger: log });
  assert.deepEqual(log.infos, ["Rocq: extracting Arith"]);
  assert.deepEqual(again.changed, []);

  // A changed dependency recompiles its dependents
  write(path.join(src, "Sub/Base.v"), "Definition two : nat := 1 + 1.\n");
  log.infos = [];
  await extract(config, { cwd: dir, logger: log });
  assert.deepEqual(log.infos, ["Rocq: compiling My/Sub/Base.v", "Rocq: compiling My/Arith.v", "Rocq: extracting Arith"]);

  // A removed file's outputs are removed
  fs.rmSync(path.join(src, "Arith.v"));
  await compile({ roots: [{ dir: src, logicalName: "My" }], loadPaths: [], flags: [] },
    {}, path.join(dir, ".rocq-cache", "compile"), silentLogger);
  assert.ok(listFiles(path.join(dir, ".rocq-cache/compile/roots/My")).every((f) => f.includes("Sub")));
});

test("upstream change", { skip: skipWithoutRocq }, async () => {
  // `Lib` compiled on its own, then used through a load path
  const dir = tempDir();
  const lib = path.join(dir, "lib");
  write(path.join(lib, "Base.v"), "Definition two : nat := 2.\n");
  const app = path.join(dir, "app");
  write(path.join(app, "Arith.v"), "Require Lib.Base.\nDefinition three : nat := S Lib.Base.two.\n");
  const build = async (log: Logger): Promise<void> => {
    const libPaths = await compile({ roots: [{ dir: lib, logicalName: "Lib" }], loadPaths: [], flags: [] },
      {}, path.join(dir, "out/lib"), log);
    await compile({ roots: [{ dir: app, logicalName: "App" }], loadPaths: libPaths, flags: [] },
      {}, path.join(dir, "out/app"), log);
  };
  await build(silentLogger);
  write(path.join(lib, "Base.v"), "Definition two : nat := 1 + 1.\n");
  const log = new Recorder();
  await build(log);
  assert.deepEqual(log.infos, ["Rocq: compiling Lib/Base.v", "Rocq: compiling App/Arith.v"]);
});

test("errors are reported on the source files", { skip: skipWithoutRocq }, async () => {
  const { dir, src } = project();
  const bad = write(path.join(src, "Bad.v"), "Definition x : nat := true.\n");
  await assert.rejects(extract(config, { cwd: dir }), (e: unknown) => {
    assert.ok(e instanceof RocqError);
    assert.deepEqual(e.problems.map((p) => [p.file, p.line, p.severity]), [[bad, 1, "error"]]);
    assert.ok(e.message.includes(bad));
    return true;
  });
});

test("an invalid configuration fails before Rocq runs", async () => {
  const { dir } = project();
  await assert.rejects(
    extract({ ...config, extractions: [{ name: "bad-name", module: "My.Arith", definitions: ["addNat"] }],
      rocq: { binary: "rocq-does-not-exist" } }, { cwd: dir }),
    /Invalid Rocq extraction configuration:\n  extraction `bad-name`/);
});

test("missing toolchain", async () => {
  await assert.rejects(checkToolchain({ binary: "rocq-does-not-exist" }, tempDir()),
    (e: unknown) => e instanceof RocqError && e.message.includes("opam install rocq-extraction-typescript"));
});
