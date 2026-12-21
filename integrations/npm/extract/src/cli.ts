#!/usr/bin/env node
// rocq-extract: runs the extraction of the package in the current
// directory, as configured by its rocq.config.ts. See README.md.
import * as fs from "node:fs";
import * as path from "node:path";
import { parseArgs } from "node:util";
import type { ExtractResult } from "./extractor.ts";
import { check, describe, extract, watch } from "./config.ts";
import { configFileNames, findConfig, loadConfig } from "./load.ts";
import type { Logger, Problem } from "./model.ts";
import { RocqError } from "./model.ts";

const usage = `Usage: rocq-extract [options]

Compiles the package's Rocq theories and writes the extracted TypeScript
files, as configured by ${configFileNames.join(", ")}.

Options:
  -C, --cwd <dir>      the package directory (default: the current one)
  -c, --config <file>  the configuration file (default: found in the package)
  -w, --watch          build again whenever a .v file changes
      --check          fail if the generated files are not up to date
                       (for repositories that commit them); writes nothing
      --json           print the outcome as JSON on stdout
      --print-config   print the build's inputs and outputs as JSON
  -q, --quiet          print only problems
  -h, --help           print this help
  -v, --version        print the version`;

function version(): string {
  const pkg = new URL("../package.json", import.meta.url);
  return (JSON.parse(fs.readFileSync(pkg, "utf8")) as { version: string }).version;
}

async function main(argv: string[]): Promise<number> {
  let args;
  try {
    args = parseArgs({
      args: argv,
      options: {
        cwd: { type: "string", short: "C" },
        config: { type: "string", short: "c" },
        watch: { type: "boolean", short: "w" },
        check: { type: "boolean" },
        json: { type: "boolean" },
        "print-config": { type: "boolean" },
        quiet: { type: "boolean", short: "q" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
      },
      strict: true,
    }).values;
  } catch (e) {
    process.stderr.write(`rocq-extract: ${e instanceof Error ? e.message : String(e)}\n\n${usage}\n`);
    return 2;
  }
  if (args.help) { process.stdout.write(usage + "\n"); return 0; }
  if (args.version) { process.stdout.write(version() + "\n"); return 0; }

  const cwd = path.resolve(args.cwd ?? ".");
  const rel = (p: string): string => {
    const r = path.relative(cwd, p);
    return r.startsWith("..") || path.isAbsolute(r) ? p : r;
  };
  const err = (s: string): void => { process.stderr.write(s + "\n"); };
  const json = (v: unknown): void => { process.stdout.write(JSON.stringify(v, null, 2) + "\n"); };
  const quiet = args.quiet === true || args.json === true;
  const logger: Logger = {
    debug() {},
    info: (m) => { if (!quiet) err(m); },
    warn: (m) => { if (!quiet) err(m); },
    error: (m) => err(m),
  };
  const problemLine = (p: Problem): string =>
    `${rel(p.file)}:${p.line}:${p.startColumn + 1}: ${p.severity}: ${p.message.replaceAll("\n", "\n  ")}`;
  // Reports a failure; returns the exit code.
  const failure = (e: unknown): number => {
    if (!(e instanceof RocqError)) throw e;
    if (args.json) json({ ok: false, error: e.message, problems: e.problems });
    else if (e.problems.length > 0) {
      for (const p of e.problems) err(problemLine(p));
    } else err(e.message);
    return 1;
  };
  const success = (r: ExtractResult): void => {
    if (args.json) {
      json({ ok: true, files: r.files, changed: r.changed, deleted: r.deleted, problems: r.warnings });
      return;
    }
    for (const p of r.warnings) err(problemLine(p));
    if (!quiet) {
      err(`rocq-extract: ${r.files.length} file(s) in ${rel(path.dirname(r.files[0] ?? "")) || "."}, ` +
        `${r.changed.length} changed, ${r.deleted.length} deleted`);
    }
  };

  let config;
  try {
    const file = args.config !== undefined ? path.resolve(cwd, args.config) : findConfig(cwd);
    if (file === undefined) throw new RocqError(`No ${configFileNames.join(", ")} in ${cwd}`);
    config = await loadConfig(file);
  } catch (e) {
    return failure(e);
  }
  const options = { cwd, logger };

  if (args["print-config"]) {
    try { json(describe(config, options)); return 0; } catch (e) { return failure(e); }
  }
  if (args.check) {
    try {
      const outdated = await check(config, options);
      if (args.json) json({ ok: outdated.length === 0, outdated });
      else if (outdated.length > 0) {
        for (const o of outdated) err(`${rel(o.file)}: ${o.kind}`);
        err("rocq-extract: the generated files are not up to date; run rocq-extract and commit them");
      } else if (!quiet) err("rocq-extract: the generated files are up to date");
      return outdated.length === 0 ? 0 : 1;
    } catch (e) {
      return failure(e);
    }
  }
  if (args.watch) {
    const w = watch(config, (outcome) => {
      if ("result" in outcome) success(outcome.result);
      else failure(outcome.error);
      if (!quiet) err("rocq-extract: watching for changes");
    }, options);
    await new Promise<void>((resolve) => {
      const stop = (): void => { void w.close().then(resolve); };
      process.once("SIGINT", stop);
      process.once("SIGTERM", stop);
    });
    return 0;
  }
  try {
    success(await extract(config, options));
    return 0;
  } catch (e) {
    return failure(e);
  }
}

process.exitCode = await main(process.argv.slice(2));
