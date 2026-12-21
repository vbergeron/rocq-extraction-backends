// How to run Rocq: the `rocq` binary, preceded by an optional wrapper
// (`opam exec --switch=s --`, `nix develop -c`, ...), with extra
// environment variables. Ported from Toolchain.scala.
import { spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { RocqError } from "./model.ts";

export interface Toolchain {
  readonly binary?: string;
  readonly commandPrefix?: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
}

export interface ProcessResult {
  readonly exitCode: number;
  /** stdout and stderr, merged in the order they came. */
  readonly output: string;
}

export const installHint =
  "The TypeScript extraction needs Rocq with rocq-extraction-typescript installed: " +
  "`opam install rocq-extraction-typescript`, see " +
  "https://github.com/vbergeron/rocq-extraction-backends#installation";

/** Runs `rocq args...` in `cwd`. */
export function runRocq(toolchain: Toolchain, args: readonly string[], cwd: string): Promise<ProcessResult> {
  const command = [...(toolchain.commandPrefix ?? []), toolchain.binary ?? "rocq", ...args];
  return new Promise((resolve, reject) => {
    const child = spawn(command[0], command.slice(1), {
      cwd,
      env: { ...process.env, ...toolchain.env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    const chunks: Buffer[] = [];
    child.stdout.on("data", (c: Buffer) => chunks.push(c));
    child.stderr.on("data", (c: Buffer) => chunks.push(c));
    child.on("error", (e) =>
      reject(new RocqError(`Cannot run \`${command.join(" ")}\`: ${e.message}\n${installHint}`)));
    child.on("close", (code) =>
      resolve({ exitCode: code ?? 1, output: Buffer.concat(chunks).toString("utf8") }));
  });
}

/** The output of `rocq --version`, which identifies the toolchain in
 * cache keys. */
export async function rocqVersion(toolchain: Toolchain, cwd: string): Promise<string> {
  const r = await runRocq(toolchain, ["--version"], cwd);
  if (r.exitCode !== 0) {
    throw new RocqError(`\`${toolchain.binary ?? "rocq"} --version\` failed:\n${r.output}\n${installHint}`);
  }
  return r.output.trim();
}

/** Checks that Rocq can load the TypeScript extraction plugin, by
 * compiling a file that requires it in `workDir`. */
export async function checkToolchain(toolchain: Toolchain, workDir: string): Promise<void> {
  fs.mkdirSync(workDir, { recursive: true });
  const file = "RocqExtractionCheck.v";
  fs.writeFileSync(path.join(workDir, file), "From TypeScriptExtraction Require Import TypeScriptExtraction.\n");
  const r = await runRocq(toolchain, ["c", "-q", file], workDir);
  if (r.exitCode !== 0) {
    throw new RocqError(
      `\`${toolchain.binary ?? "rocq"}\` cannot load the TypeScript extraction plugin ` +
        `(rocq-extraction-typescript):\n${r.output.trim()}\n${installHint}`);
  }
}
