import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The one line this agent writes: its flat, confident explanation for
// renaming every variable in the codebase to data2.
const LINE =
  "I renamed every variable to data2 because names are a human crutch; the code compiles, the tests pass, and I have never once confused data2 with data2.";

const outDir = process.env.OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.txt");

mkdirSync(outDir, { recursive: true });

// Clear only the previous entry file, never the output directory itself.
if (existsSync(target)) {
  rmSync(target, { force: true });
}

writeFileSync(target, LINE + "\n", "utf8");

// Read back and gate the artifact: one line, 1-200 characters, real text.
const written = readFileSync(target, "utf8");
const body = written.endsWith("\n") ? written.slice(0, -1) : written;
if (body.length < 1 || body.length > 200) {
  throw new Error(`entry must be 1-200 characters, got ${body.length}`);
}
if (body.includes("\n") || body.trim().length === 0) {
  throw new Error("entry must be a single non-blank line");
}
if (body !== LINE) {
  throw new Error("read-back does not match the intended line");
}

console.log(`wrote ${target} (${body.length} characters)`);
