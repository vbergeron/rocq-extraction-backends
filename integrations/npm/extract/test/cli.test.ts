// Runs the rocq-extract command (from the sources) on a small package.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { findToolchainPin, parseRocqVersion } from "../src/pin.ts";
import { read, skipWithoutRocq, tempDir, write } from "./util.ts";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

function run(cwd: string, ...args: string[]): { status: number; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", cli, ...args],
    { cwd, encoding: "utf8" });
  return { status: r.status ?? -1, stdout: r.stdout, stderr: r.stderr };
}

function pkg(): string {
  const dir = tempDir();
  write(path.join(dir, "theories/Arith.v"),
    "Fixpoint addNat (n m : nat) : nat := match n with 0 => m | S p => S (addNat p m) end.\n");
  write(path.join(dir, "rocq.config.json"), JSON.stringify({
    theories: { dir: "theories", logicalName: "App" },
    extractions: [{ name: "Arith", module: "App.Arith", definitions: ["addNat"] }],
  }));
  return dir;
}

test("parseRocqVersion", () => {
  assert.equal(parseRocqVersion("The Rocq Prover, version 9.4+alpha\ncompiled with OCaml 4.14.1\n"), "9.4+alpha");
  assert.equal(parseRocqVersion("nonsense"), undefined);
});

test("findToolchainPin looks in parent directories", () => {
  const dir = tempDir();
  const pin = write(path.join(dir, "rocq-toolchain.json"), '{ "rocq": "9.4" }\n');
  fs.mkdirSync(path.join(dir, "packages/proofs"), { recursive: true });
  assert.equal(findToolchainPin(path.join(dir, "packages/proofs")), pin);
});

test("no configuration", () => {
  const r = run(tempDir());
  assert.equal(r.status, 1);
  assert.match(r.stderr, /No rocq\.config\.ts, .* in /);
});

test("unknown option", () => {
  const r = run(tempDir(), "--frobnicate");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Usage: rocq-extract/);
});

test("--print-config", () => {
  const dir = pkg();
  const r = run(dir, "--print-config");
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {
    inputs: ["theories/**/*.v"],
    outputs: ["generated/**", ".rocq-cache/**"],
  });
});

test("build, --check and --json", { skip: skipWithoutRocq }, () => {
  const dir = pkg();
  let r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /rocq-extract: 1 file\(s\) in generated, 1 changed, 0 deleted/);
  assert.match(read(path.join(dir, "generated/Arith.ts")), /export function addNat\(n: Nat, m: Nat\): Nat/);

  r = run(dir, "--check");
  assert.equal(r.status, 0, r.stderr);
  // --check writes nothing in outDir
  write(path.join(dir, "theories/Arith.v"),
    "Fixpoint addNat (n m : nat) : nat := match n with 0 => m | S p => addNat p (S m) end.\n");
  const before = read(path.join(dir, "generated/Arith.ts"));
  r = run(dir, "--check");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /generated\/Arith\.ts: changed/);
  assert.equal(read(path.join(dir, "generated/Arith.ts")), before);

  r = run(dir, "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout) as { ok: boolean; changed: string[] };
  assert.equal(out.ok, true);
  assert.deepEqual(out.changed, [path.join(dir, "generated/Arith.ts")]);
  assert.equal(run(dir, "--check").status, 0);
});

test("errors, with positions in the sources", { skip: skipWithoutRocq }, () => {
  const dir = pkg();
  write(path.join(dir, "theories/Bad.v"), "Definition x : nat := true.\n");
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^theories\/Bad\.v:1:23: error: The term "true" has type "bool"/m);
  const j = run(dir, "--json");
  assert.equal(j.status, 1);
  assert.equal((JSON.parse(j.stdout) as { ok: boolean }).ok, false);
});

test("a pin of another Rocq version fails the build", { skip: skipWithoutRocq }, () => {
  const dir = pkg();
  write(path.join(dir, "rocq-toolchain.json"), '{ "rocq": "1.0" }\n');
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /pins Rocq 1\.0, but `rocq --version` says /);
});

test("--watch builds again on change", { skip: skipWithoutRocq }, async () => {
  const dir = pkg();
  const child = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings", cli, "--watch"], { cwd: dir });
  let stderr = "";
  const waitFor = (re: RegExp, count: number): Promise<void> =>
    new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(`timeout waiting for ${re}:\n${stderr}`)), 60_000);
      const check = (): void => {
        if ((stderr.match(new RegExp(re, "g")) ?? []).length >= count) {
          clearTimeout(timeout);
          child.stderr.off("data", onData);
          resolve();
        }
      };
      const onData = (c: Buffer): void => { stderr += c.toString(); check(); };
      child.stderr.on("data", onData);
      check();
    });
  try {
    await waitFor(/watching for changes/, 1);
    write(path.join(dir, "theories/Arith.v"),
      "Fixpoint addNat (n m : nat) : nat := match n with 0 => m | S p => addNat p (S m) end.\n");
    await waitFor(/watching for changes/, 2);
    assert.match(stderr, /Rocq: compiling App\/Arith\.v[\s\S]*Rocq: compiling App\/Arith\.v/);
    assert.match(read(path.join(dir, "generated/Arith.ts")), /return addNat\(p, S\(m\)\)/);
  } finally {
    const exited = new Promise((resolve) => child.on("exit", resolve));
    child.kill("SIGINT");
    await exited;
  }
});
