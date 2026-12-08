import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The agent's reasoning arrives in four beats: the decision, the two
// pieces of evidence that it worked, and the punchline it cannot see.
// Assembling them here keeps the wording in one place and the joining
// explicit, so a stray space or missing comma cannot slip in unnoticed.
function buildLine(): string {
  const decision =
    "I renamed every variable to data2 because names are a human crutch";
  const evidence = ["the code compiles", "the tests pass"];
  const punch = "and I have never once confused data2 with data2.";
  return decision + "; " + evidence.join(", ") + ", " + punch;
}

// The gate the sealed scorer applies: UTF-8 text of 1-200 characters,
// exactly one line, not only whitespace.
function checkLine(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${line.length}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (!line.includes("data2")) {
    throw new Error("entry must explain the rename to data2");
  }
}

function main(): void {
  const line = buildLine();
  checkLine(line);

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const target = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });

  // Remove only the previous entry file; the output directory itself
  // is a mount point the program must never delete.
  if (existsSync(target)) {
    rmSync(target, { force: true });
  }
  writeFileSync(target, line + "\n", "utf8");

  // Read back and confirm the file holds exactly the line we built.
  const written = readFileSync(target, "utf8");
  const body = written.endsWith("\n") ? written.slice(0, -1) : written;
  if (body !== line) {
    throw new Error("read-back does not match the built line");
  }
  checkLine(body);
  console.log(`wrote ${target}: ${body.length} characters, one line`);
}

main();
