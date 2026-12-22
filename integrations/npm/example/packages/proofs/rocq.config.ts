import { defineConfig } from "@rocq-extraction/extract";

export default defineConfig({
  theories: { dir: "theories", logicalName: "Example" },
  preludes: ["basic", "natBigInt"],
  extractions: [
    { name: "Arith", module: "Example.Arith", definitions: ["fact", "sumUpTo", "divmod"] },
  ],
});
