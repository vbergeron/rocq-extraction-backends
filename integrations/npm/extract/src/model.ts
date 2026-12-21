// The types shared by the modules of the package, ported from the JVM
// core's Model.scala.

/** A directory of Rocq files bound to a logical name: `-Q dir name`, or
 * `-R dir name` when `recursive`. */
export interface LoadPath {
  readonly dir: string;
  readonly logicalName: string;
  readonly recursive?: boolean;
}

export function loadPathArgs(lp: LoadPath): string[] {
  return [lp.recursive ? "-R" : "-Q", lp.dir, lp.logicalName];
}

/** The `ExtrTs*` files a driver imports before extracting. */
export const preludes = {
  basic: "ExtrTsBasic",
  natBigInt: "ExtrTsNatBigInt",
  zBigInt: "ExtrTsZBigInt",
} as const;

export type Prelude = keyof typeof preludes;

/** One `Extraction "name" module.def1 module.def2 ...` command: writes
 * `name.ts`. */
export interface Extraction {
  readonly name: string;
  readonly module: string;
  readonly definitions: readonly string[];
}

/** A Rocq message with a position, parsed from Rocq's output. Columns
 * count from 0, as Rocq prints them. */
export interface Problem {
  readonly file: string;
  readonly line: number;
  readonly startColumn: number;
  readonly endColumn: number;
  readonly severity: "error" | "warning";
  readonly message: string;
}

export function formatProblem(p: Problem): string {
  return `${p.file}:${p.line}:${p.startColumn + 1}: ${p.severity}: ${p.message}`;
}

/** Thrown for any failure the user has to fix: a Rocq error, a missing
 * toolchain, an invalid configuration. The message is meant to be shown
 * as is. */
export class RocqError extends Error {
  readonly problems: readonly Problem[];
  constructor(message: string, problems: readonly Problem[] = []) {
    super(message);
    this.name = "RocqError";
    this.problems = problems;
  }
}

/** Where the package reports progress. */
export interface Logger {
  debug(msg: string): void;
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
}

export const silentLogger: Logger = {
  debug() {},
  info() {},
  warn() {},
  error() {},
};
