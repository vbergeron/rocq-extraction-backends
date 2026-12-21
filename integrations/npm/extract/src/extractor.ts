// Runs the declared extractions. Ported from Extractor.scala.
import * as fs from "node:fs";
import * as path from "node:path";
import { driverFileName, driverSource } from "./driver.ts";
import { listFiles, write } from "./io.ts";
import type { Extraction, LoadPath, Logger, Prelude, Problem } from "./model.ts";
import { RocqError, loadPathArgs } from "./model.ts";
import { parseProblems } from "./problems.ts";
import type { SyncResult } from "./sync.ts";
import { sync } from "./sync.ts";
import type { Toolchain } from "./toolchain.ts";
import { runRocq } from "./toolchain.ts";
import { checkValidation } from "./validation.ts";

export interface ExtractInput {
  readonly loadPaths: readonly LoadPath[];
  readonly flags: readonly string[];
  readonly extractions: readonly Extraction[];
  readonly preludes: readonly Prelude[];
}

export interface ExtractResult extends SyncResult {
  /** Rocq's warnings, if any. */
  readonly warnings: Problem[];
}

/** Extracts into a fresh directory under `workDir`, then syncs the result
 * into `outputDir` (see [[sync]]). */
export async function runExtractions(
  input: ExtractInput,
  toolchain: Toolchain,
  workDir: string,
  outputDir: string,
  logger: Logger,
): Promise<ExtractResult> {
  checkValidation(input.extractions, input.preludes);
  const manifest = path.join(workDir, "manifest");
  if (input.extractions.length === 0) return { ...sync([], outputDir, manifest), warnings: [] };
  const tmp = path.join(workDir, "extracted");
  const driverDir = path.join(workDir, "driver");
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.rmSync(driverDir, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  write(path.join(driverDir, driverFileName), driverSource(input.extractions, input.preludes, tmp));
  logger.info(`Rocq: extracting ${input.extractions.map((e) => e.name).join(", ")}`);
  const args = ["c", "-q", ...input.loadPaths.flatMap(loadPathArgs), ...input.flags, driverFileName];
  const r = await runRocq(toolchain, args, driverDir);
  if (r.exitCode !== 0) {
    throw new RocqError(`Rocq extraction failed:\n${r.output.trim()}`, parseProblems(r.output, driverDir));
  }
  if (r.output.trim() !== "") logger.warn(r.output.trim());
  const produced = listFiles(tmp).filter((f) => f.endsWith(".ts"));
  const missing = input.extractions.map((e) => e.name + ".ts")
    .filter((n) => !produced.some((f) => path.basename(f) === n));
  if (missing.length > 0) {
    throw new RocqError(`Rocq extraction did not produce ${missing.join(", ")}:\n${r.output.trim()}`);
  }
  return { ...sync(produced, outputDir, manifest), warnings: parseProblems(r.output, driverDir) };
}
