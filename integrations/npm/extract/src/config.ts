// The configuration of a package's extraction (`rocq.config.ts`) and the
// build that runs it.
import * as fs from "node:fs";
import * as path from "node:path";
import { compile } from "./compiler.ts";
import type { ExtractResult } from "./extractor.ts";
import { runExtractions } from "./extractor.ts";
import type { Extraction, LoadPath, Logger, Prelude } from "./model.ts";
import { checkToolchainPin, findToolchainPin } from "./pin.ts";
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
  /** The toolchain pin to check: a `rocq-toolchain.json` file, or `false`
   * for none. Default: the nearest `rocq-toolchain.json` in `cwd` or a
   * parent directory, if any. */
  readonly toolchainPin?: string | false;
}

/** The configuration with its paths resolved against the package. */
interface Resolved {
  readonly cwd: string;
  readonly cacheDir: string;
  readonly outDir: string;
  readonly roots: readonly LoadPath[];
  readonly loadPaths: readonly LoadPath[];
  readonly preludes: readonly Prelude[];
  readonly flags: readonly string[];
  readonly toolchain: Toolchain;
}

function resolveConfig(config: Config, options: ExtractOptions): Resolved {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const resolve = (p: string): string => path.resolve(cwd, p);
  const roots = (Array.isArray(config.theories) ? config.theories : [config.theories]) as readonly TheoryRoot[];
  return {
    cwd,
    cacheDir: resolve(config.cacheDir ?? ".rocq-cache"),
    outDir: resolve(config.outDir ?? "generated"),
    roots: roots.map((r) => ({ dir: resolve(r.dir), logicalName: r.logicalName })),
    loadPaths: (config.loadPaths ?? []).map((lp) => ({ ...lp, dir: resolve(lp.dir) })),
    preludes: config.preludes ?? ["basic"],
    flags: config.rocq?.flags ?? [],
    toolchain: config.rocq ?? {},
  };
}

/** One build: checks the configuration and the toolchain, compiles the
 * theories (only what changed), runs the extractions and syncs `outDir`.
 * Throws a [[RocqError]] for anything the user has to fix. */
export function extract(config: Config, options: ExtractOptions = {}): Promise<ExtractResult> {
  const r = resolveConfig(config, options);
  return extractTo(config, r, options, r.outDir, "extract");
}

async function extractTo(
  config: Config, r: Resolved, options: ExtractOptions, outDir: string, work: string,
): Promise<ExtractResult> {
  const logger = options.logger ?? silentLogger;
  checkValidation(config.extractions, r.preludes);
  await checkToolchain(r.toolchain, path.join(r.cacheDir, "check"));
  const pin = options.toolchainPin === undefined ? findToolchainPin(r.cwd) : options.toolchainPin;
  if (pin !== false && pin !== undefined) await checkToolchainPin(r.toolchain, pin, r.cacheDir);
  const compiled = await compile({ roots: r.roots, loadPaths: r.loadPaths, flags: r.flags },
    r.toolchain, path.join(r.cacheDir, "compile"), logger);
  return runExtractions(
    { loadPaths: [...compiled, ...r.loadPaths], flags: r.flags, extractions: config.extractions,
      preludes: r.preludes },
    r.toolchain, path.join(r.cacheDir, work), outDir, logger);
}

export interface Outdated {
  /** A file of `outDir`. */
  readonly file: string;
  /** `changed`: its content differs from a fresh extraction; `missing`:
   * a fresh extraction writes it, `outDir` does not have it; `stale`: an
   * earlier run wrote it, a fresh extraction does not. */
  readonly kind: "changed" | "missing" | "stale";
}

/** Extracts into a scratch directory and compares with `outDir`, for
 * repositories that commit the generated files. Writes nothing in
 * `outDir`. */
export async function check(config: Config, options: ExtractOptions = {}): Promise<Outdated[]> {
  const r = resolveConfig(config, options);
  const scratch = path.join(r.cacheDir, "check-out");
  fs.rmSync(scratch, { recursive: true, force: true });
  const fresh = await extractTo(config, r, options, scratch, "check-extract");
  const outdated: Outdated[] = [];
  for (const f of fresh.files) {
    const target = path.join(r.outDir, path.basename(f));
    if (!fs.existsSync(target)) outdated.push({ file: target, kind: "missing" });
    else if (!fs.readFileSync(target).equals(fs.readFileSync(f))) outdated.push({ file: target, kind: "changed" });
  }
  const names = new Set(fresh.files.map((f) => path.basename(f)));
  const manifest = path.join(r.cacheDir, "extract", "manifest");
  const previous = fs.existsSync(manifest) ? fs.readFileSync(manifest, "utf8").split("\n").filter((l) => l !== "") : [];
  for (const n of previous) {
    const target = path.join(r.outDir, n);
    if (!names.has(n) && fs.existsSync(target)) outdated.push({ file: target, kind: "stale" });
  }
  return outdated.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}

export interface Description {
  /** What a build reads: directories (all their `.v` files) and files. */
  readonly inputs: string[];
  /** What a build writes. */
  readonly outputs: string[];
}

/** The inputs and outputs of a build, to configure a task runner. Paths
 * are relative to the package when inside it. */
export function describe(config: Config, options: ExtractOptions = {}): Description {
  const r = resolveConfig(config, options);
  const rel = (p: string): string => {
    const x = path.relative(r.cwd, p);
    return x.startsWith("..") || path.isAbsolute(x) ? p : x.split(path.sep).join("/");
  };
  const pin = options.toolchainPin === undefined ? findToolchainPin(r.cwd) : options.toolchainPin;
  return {
    inputs: [
      ...r.roots.map((x) => rel(x.dir) + "/**/*.v"),
      ...r.loadPaths.map((x) => rel(x.dir) + "/**/*.vo"),
      ...(pin === false || pin === undefined ? [] : [rel(pin)]),
    ],
    outputs: [rel(r.outDir) + "/**", rel(r.cacheDir) + "/**"],
  };
}

export interface Watcher {
  /** Stops watching; resolves once a build in progress is over. */
  close(): Promise<void>;
}

/** Builds, then builds again each time a `.v` file of the theories
 * changes (debounced; one build at a time). Each build's outcome goes to
 * `onBuild`: its result, or the error it threw. */
export function watch(
  config: Config,
  onBuild: (outcome: { result: ExtractResult } | { error: unknown }) => void,
  options: ExtractOptions = {},
): Watcher {
  const r = resolveConfig(config, options);
  let running: Promise<void> | undefined;
  let again = false;
  let closed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const build = (): void => {
    if (closed) return;
    if (running !== undefined) { again = true; return; }
    running = extract(config, options).then(
      (result) => onBuild({ result }),
      (error: unknown) => onBuild({ error }),
    ).finally(() => {
      running = undefined;
      if (again) { again = false; build(); }
    });
  };
  const schedule = (): void => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(build, 100);
  };
  const watchers = r.roots.map((root) => {
    fs.mkdirSync(root.dir, { recursive: true });
    return fs.watch(root.dir, { recursive: true }, (_event, file) => {
      if (file === null || file.endsWith(".v")) schedule();
    });
  });
  build();
  return {
    async close() {
      closed = true;
      if (timer !== undefined) clearTimeout(timer);
      for (const w of watchers) w.close();
      while (running !== undefined) await running;
    },
  };
}
