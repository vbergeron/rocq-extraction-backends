// The configuration of a package's extraction (`rocq.config.ts`) and the
// build that runs it.
import * as path from "node:path";
import { compile } from "./compiler.ts";
import type { ExtractResult } from "./extractor.ts";
import { runExtractions } from "./extractor.ts";
import type { Extraction, LoadPath, Logger, Prelude } from "./model.ts";
import { silentLogger } from "./model.ts";
import type { Toolchain } from "./toolchain.ts";
import { checkToolchain } from "./toolchain.ts";
import { checkValidation } from "./validation.ts";

export interface Config {
  /** The package's Rocq files: each directory is bound to a logical name
   * (`-Q dir name`). Directories are relative to the package. */
  readonly theories: TheoryRoot | readonly TheoryRoot[];
  /** Where the extracted `.ts` files go. Default `generated`. */
  readonly outDir?: string;
  /** Compiled files and the state of incremental builds. Default
   * `.rocq-cache`. */
  readonly cacheDir?: string;
  /** The `ExtrTs*` preludes to import. Default `["basic"]`. */
  readonly preludes?: readonly Prelude[];
  /** What to extract; each extraction writes `<name>.ts`. */
  readonly extractions: readonly Extraction[];
  /** Compiled Rocq libraries the theories require. */
  readonly loadPaths?: readonly LoadPath[];
  /** How to run Rocq, and flags for each `rocq c`. */
  readonly rocq?: Toolchain & { readonly flags?: readonly string[] };
}

export interface TheoryRoot {
  readonly dir: string;
  readonly logicalName: string;
}

/** Identity, for a typed `rocq.config.ts`. */
export function defineConfig(config: Config): Config {
  return config;
}

export interface ExtractOptions {
  /** The package directory, against which the configuration's paths are
   * resolved. Default `process.cwd()`. */
  readonly cwd?: string;
  readonly logger?: Logger;
}

/** One build: checks the configuration and the toolchain, compiles the theories (only what
 * changed), runs the extractions and syncs `outDir`. Throws a
 * [[RocqError]] for anything the user has to fix. */
export async function extract(config: Config, options: ExtractOptions = {}): Promise<ExtractResult> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const logger = options.logger ?? silentLogger;
  const resolve = (p: string): string => path.resolve(cwd, p);
  const cacheDir = resolve(config.cacheDir ?? ".rocq-cache");
  const toolchain: Toolchain = config.rocq ?? {};
  const flags = config.rocq?.flags ?? [];
  const roots = (Array.isArray(config.theories) ? config.theories : [config.theories]) as readonly TheoryRoot[];
  const loadPaths = (config.loadPaths ?? []).map((lp) => ({ ...lp, dir: resolve(lp.dir) }));

  const preludes = config.preludes ?? ["basic"];
  checkValidation(config.extractions, preludes);
  await checkToolchain(toolchain, path.join(cacheDir, "check"));
  const compiled = await compile(
    { roots: roots.map((r) => ({ dir: resolve(r.dir), logicalName: r.logicalName })), loadPaths, flags },
    toolchain, path.join(cacheDir, "compile"), logger);
  return runExtractions(
    { loadPaths: [...compiled, ...loadPaths], flags, extractions: config.extractions,
      preludes },
    toolchain, path.join(cacheDir, "extract"), resolve(config.outDir ?? "generated"), logger);
}
