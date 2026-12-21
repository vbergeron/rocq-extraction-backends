// Compiles the `.v` files of some source roots into `.vo` files, out of
// the source tree. Ported from Compiler.scala.
//
// Each root is mirrored into `cacheDir/roots/<logical name>` (the `.v`
// files are copied there, then compiled in place), so the source tree
// gets no `.vo` files and Rocq sees one directory per logical name. File
// names in Rocq's messages are mapped back to the sources. A file is
// recompiled only when its content, the content of a file it requires, a
// compiled library of `loadPaths` (by size and date), the flags or the
// Rocq version changed.
import * as fs from "node:fs";
import * as path from "node:path";
import { parseDependencies, topologicalOrder } from "./dependencies.ts";
import { deleteEmptyDirs, listFiles, sha256, write, writeIfChanged } from "./io.ts";
import type { LoadPath, Logger } from "./model.ts";
import { RocqError, loadPathArgs } from "./model.ts";
import { parseProblems } from "./problems.ts";
import type { Toolchain } from "./toolchain.ts";
import { rocqVersion, runRocq } from "./toolchain.ts";

export interface CompileInput {
  readonly roots: readonly LoadPath[];
  /** Compiled libraries the roots may require. */
  readonly loadPaths: readonly LoadPath[];
  readonly flags: readonly string[];
}

/** Returns the load paths under which the compiled roots are found. */
export async function compile(
  input: CompileInput,
  toolchain: Toolchain,
  cacheDir: string,
  logger: Logger,
): Promise<LoadPath[]> {
  const names = input.roots.map((r) => r.logicalName);
  const duplicates = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
  if (duplicates.length > 0) {
    throw new RocqError(`Several Rocq source roots have the logical name ${duplicates.join(", ")}`);
  }
  const mirrorBase = path.join(cacheDir, "roots");
  const mirrors = input.roots.map((r) => {
    const mirror = path.join(mirrorBase, r.logicalName);
    return { root: r, mirror, files: mirrorRoot(path.resolve(r.dir), mirror) };
  });
  // Roots of earlier runs that are gone
  if (fs.existsSync(mirrorBase)) {
    for (const n of fs.readdirSync(mirrorBase)) {
      if (!names.includes(n)) fs.rmSync(path.join(mirrorBase, n), { recursive: true, force: true });
    }
  }
  const compiled: LoadPath[] = mirrors.map(({ root, mirror }) => ({ ...root, dir: mirror }));
  const files = mirrors.flatMap((m) => m.files);
  if (files.length === 0) return compiled;

  const loadArgs = [...compiled, ...input.loadPaths].flatMap(loadPathArgs);
  const fromMirror = (text: string): string =>
    mirrors.reduce((t, { root, mirror }) => t.replaceAll(mirror, path.resolve(root.dir)), text);
  const fail = (what: string, output: string): never => {
    const text = fromMirror(output);
    throw new RocqError(`${what}:\n${text.trim()}`, parseProblems(text, cacheDir));
  };

  const dep = await runRocq(toolchain, ["dep", ...loadArgs, ...files], cacheDir);
  if (dep.exitCode !== 0) fail("rocq dep failed", dep.output);
  const graph = parseDependencies(dep.output, new Set(files), cacheDir);
  const order = topologicalOrder(graph);

  const version = await rocqVersion(toolchain, cacheDir);
  // Compiled libraries the files may require: any change recompiles all
  const upstream = sha256(input.loadPaths.flatMap((lp) =>
    listFiles(lp.dir).filter((f) => f.endsWith(".vo")).map((f) => {
      const st = fs.statSync(f);
      return `${f} ${st.size} ${Math.trunc(st.mtimeMs)}`;
    })));
  const statePath = path.join(cacheDir, "state");
  const state = readState(statePath);
  const hashes = new Map<string, string>();
  const newState = new Map<string, string>();
  for (const f of order) {
    const key = path.relative(mirrorBase, f).split(path.sep).join("/");
    const hash = sha256([
      version, upstream, loadArgs.join(" "), input.flags.join(" "), fs.readFileSync(f, "utf8"),
      ...[...graph.get(f)!].sort().map((d) => hashes.get(d)!),
    ]);
    hashes.set(f, hash);
    if (state.get(key) === hash && fs.existsSync(f + "o")) {
      logger.debug(`Rocq: ${key} is up to date`);
    } else {
      logger.info(`Rocq: compiling ${key}`);
      // Out of date from now on, in case compiling it fails
      const pending = new Map(state);
      pending.delete(key);
      writeState(statePath, new Map([...pending, ...newState]));
      const r = await runRocq(toolchain, ["c", "-q", ...loadArgs, ...input.flags, f], cacheDir);
      if (r.exitCode !== 0) fail(`Rocq: compiling ${key} failed`, r.output);
      if (r.output.trim() !== "") logger.warn(fromMirror(r.output).trim());
    }
    newState.set(key, hash);
  }
  writeState(statePath, newState);
  return compiled;
}

/** Copies the `.v` files of `src` into `mirror`, deletes the files of `.v`
 * files that no longer exist, and returns the copies. */
function mirrorRoot(src: string, mirror: string): string[] {
  const rels = listFiles(src).filter((f) => f.endsWith(".v")).map((f) => path.relative(src, f));
  const stems = new Set(rels.map((r) => r.slice(0, -2)));
  // Rocq writes A.vo, A.vos, A.vok, A.glob and .A.aux next to A.v
  for (const p of listFiles(mirror)) {
    const rel = path.relative(mirror, p);
    const name = path.basename(rel).replace(/^\./, "");
    const dir = path.dirname(rel);
    const stem = (dir === "." ? "" : dir + path.sep) + name.slice(0, name.indexOf(".") < 0 ? name.length : name.indexOf("."));
    if (!stems.has(stem)) fs.rmSync(p);
  }
  deleteEmptyDirs(mirror);
  return rels.map((rel) => {
    const copy = path.join(mirror, rel);
    writeIfChanged(copy, fs.readFileSync(path.join(src, rel)));
    return copy;
  });
}

function readState(file: string): Map<string, string> {
  if (!fs.existsSync(file)) return new Map();
  return new Map(fs.readFileSync(file, "utf8").split("\n").flatMap((l) => {
    const parts = l.split("\t");
    return parts.length === 2 ? [[parts[0], parts[1]] as [string, string]] : [];
  }));
}

function writeState(file: string, state: ReadonlyMap<string, string>): void {
  write(file, [...state].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${k}\t${v}\n`).join(""));
}
