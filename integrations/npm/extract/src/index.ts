// Rocq to TypeScript extraction, as a build step: compiles a package's
// `.v` files and writes the extracted `.ts` files.
export type { Config, Description, ExtractOptions, Outdated, TheoryRoot, Watcher } from "./config.ts";
export { check, defineConfig, describe, extract, watch } from "./config.ts";
export { pinFileName } from "./pin.ts";
export type { ExtractResult } from "./extractor.ts";
export type { Extraction, LoadPath, Logger, Prelude, Problem } from "./model.ts";
export { RocqError, formatProblem, preludes, silentLogger } from "./model.ts";
export type { Toolchain } from "./toolchain.ts";
