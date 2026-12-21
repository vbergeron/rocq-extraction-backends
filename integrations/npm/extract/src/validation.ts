// Checks of the configuration, before running Rocq, so that a mistake is
// reported in terms of the configuration and not as a Rocq error. Ported
// from Validation.scala.
import type { Extraction, Prelude } from "./model.ts";
import { RocqError, preludes as preludeModules } from "./model.ts";

// The extraction's name is its file name, imported as `./Name.ts`.
const identifier = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
// Rocq qualified names also allow primes and non-ASCII letters.
const rocqIdent = String.raw`[\p{L}_][\p{L}\p{N}_']*`;
const rocqQualid = new RegExp(`^${rocqIdent}(\\.${rocqIdent})*$`, "u");

export function validationErrors(extractions: readonly Extraction[], preludes: readonly Prelude[]): string[] {
  const errors = preludes
    .filter((p) => !Object.hasOwn(preludeModules, p))
    .map((p) => `unknown prelude \`${p}\` (known: ${Object.keys(preludeModules).join(", ")})`);
  for (const e of extractions) {
    const where = `extraction \`${e.name}\``;
    if (!identifier.test(e.name)) errors.push(`${where}: the name must be a valid identifier, as it names the file`);
    if (!rocqQualid.test(e.module)) errors.push(`${where}: \`${e.module}\` is not a Rocq module path`);
    if (e.definitions.length === 0) errors.push(`${where}: no definitions to extract`);
    for (const d of e.definitions) if (!rocqQualid.test(d)) errors.push(`${where}: \`${d}\` is not a Rocq name`);
  }
  const counts = new Map<string, number>();
  for (const e of extractions) counts.set(e.name, (counts.get(e.name) ?? 0) + 1);
  for (const [name, n] of [...counts].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (n > 1) errors.push(`several extractions are named \`${name}\``);
  }
  return errors;
}

export function checkValidation(extractions: readonly Extraction[], preludes: readonly Prelude[]): void {
  const errors = validationErrors(extractions, preludes);
  if (errors.length > 0) throw new RocqError("Invalid Rocq extraction configuration:\n  " + errors.join("\n  "));
}
