// Finds and loads a package's configuration: `rocq.config.ts` (or
// `.mts`, `.js`, `.mjs`), whose default export is the configuration, or
// `rocq.config.json`.
import * as fs from "node:fs";
import * as path from "node:path";
import { pathToFileURL } from "node:url";
import type { Config } from "./config.ts";
import { RocqError } from "./model.ts";

export const configFileNames = [
  "rocq.config.ts", "rocq.config.mts", "rocq.config.js", "rocq.config.mjs", "rocq.config.json",
];

export function findConfig(dir: string): string | undefined {
  return configFileNames.map((n) => path.join(dir, n)).find((f) => fs.existsSync(f));
}

export async function loadConfig(file: string): Promise<Config> {
  if (file.endsWith(".json")) {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8")) as Config;
    } catch (e) {
      throw new RocqError(`${file}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (/\.m?ts$/.test(file) && process.features.typescript === undefined) {
    throw new RocqError(
      `${file}: this Node (${process.version}) cannot load TypeScript; ` +
        "use Node 22.18 or later, or write the configuration in rocq.config.json or .mjs");
  }
  const mod = (await import(pathToFileURL(file).href)) as { default?: Config };
  if (mod.default === undefined) throw new RocqError(`${file}: no default export (export default defineConfig({ ... }))`);
  return mod.default;
}
