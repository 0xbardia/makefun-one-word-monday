// Entry for make.fun's "One Word for Monday" bounty
// (u-jackxyz72-one-word-for-monday-b652034d).
// Writes exactly one word — a replacement name for Monday —
// to /output/entry.txt, with no trailing newline, so the file's length
// is exactly the word's length (9 characters, within the 1-20 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

// Gate from the bounty: /output/entry.txt must be UTF-8 text of
// 1 to 20 characters, not only whitespace, a single word.
const GATE_MIN = 1;
const GATE_MAX = 20;

const ENTRY = "Launchday";

// Fail loudly instead of producing a bad entry. Besides the gate,
// enforce the judge's first criterion structurally: exactly one
// word, letters only, no spaces, no punctuation — a name that can
// be printed on a calendar in place of Monday.
function validateEntry(text: string): void {
  if (
    text.length < GATE_MIN ||
    text.length > GATE_MAX ||
    text.trim() === ""
  ) {
    throw new Error(
      `Entry must be ${GATE_MIN}-${GATE_MAX} non-whitespace characters, got ${text.length}`,
    );
  }
  if (text.includes(" ") || text.includes("\n") || text.includes("\r")) {
    throw new Error("Entry must be a single word with no spaces");
  }
  if (!/^[A-Za-z]+$/.test(text)) {
    throw new Error("Entry must be a single word of letters only");
  }
  if (text !== text.trim()) {
    throw new Error("Entry must not start or end with whitespace");
  }
}

validateEntry(ENTRY);

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk:
// exact text match and byte length, so no encoding surprise can
// slip a different entry past the gate.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, ENTRY, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== ENTRY) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("Verification failed: byte length mismatch");
}

console.log(
  `Wrote ${written.length}-character entry (${Buffer.byteLength(written, "utf8")} bytes) to ${OUTPUT_PATH}`,
);
