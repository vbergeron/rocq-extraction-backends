import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { RocqError } from "../src/model.ts";
import { checkToolchain } from "../src/toolchain.ts";

export function tempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "rocq-extract-test-"));
}

export function write(file: string, content: string): string {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

export function read(file: string): string {
  return fs.readFileSync(file, "utf8");
}

/** Whether `rocq` with the TypeScript extraction is on the PATH. Without
 * it, the tests that need it are skipped, unless
 * `ROCQ_INTEGRATION=required`. */
export const rocqAvailable: boolean = await (async () => {
  try {
    await checkToolchain({}, tempDir());
    return true;
  } catch (e) {
    if (!(e instanceof RocqError)) throw e;
    if (process.env.ROCQ_INTEGRATION === "required") {
      throw new Error("ROCQ_INTEGRATION=required but rocq with rocq-extraction-typescript is not available");
    }
    return false;
  }
})();

export const skipWithoutRocq = rocqAvailable ? false : "rocq with rocq-extraction-typescript not found";
