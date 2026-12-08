// The Hundred-Play Pitch Jam (v2) — a four-line pitch: Name, Hook,
// Core loop, Why replay. Node 22, standard library only, no network,
// deterministic. Writes the pitch to entry.txt in $MAKEFUN_OUTPUT_DIR
// (or /output in the grader's container):
//
//   MAKEFUN_OUTPUT_DIR=/tmp/pitch-v2-out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINES = [
  "Name: Please Knock, I'm the Final Boss",
  "Hook: You are the final boss, and every two minutes a party of heroes kicks in your door to loot your hoard.",
  "Core loop: Ground-stomp, breathe telegraphed fire cones and summon slimes on cooldowns to wipe tank, healer and archer before your health bar empties; between raids draft one mutation from three -- split into twins, reflect arrows, enrage below half health -- while survivors scout you and return carrying one counter.",
  "Why replay: Seeded parties, counters and drafts force a new boss build every reign, mastery means baiting dodges and saving your slam for the healer, and boss codes let friends raid your mutated build to beat your longest undefeated reign.",
];

const ENTRY = LINES.join("\n") + "\n";

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

// Self-gate: exactly four labelled lines in order, plain text, dense
// enough to sell the game but inside the size limits.
const LABELS = ["Name: ", "Hook: ", "Core loop: ", "Why replay: "];
if (LINES.length !== 4) fail(`expected 4 lines, got ${LINES.length}`);
LINES.forEach((line, i) => {
  if (!line.startsWith(LABELS[i])) fail(`line ${i + 1} must start with "${LABELS[i]}"`);
  if (line.length <= LABELS[i].length) fail(`line ${i + 1} is empty after its label`);
  if (/[^\x20-\x7E]/.test(line)) fail(`line ${i + 1} is not plain ASCII text`);
  if (/[#*`[\]<>]/.test(line)) fail(`line ${i + 1} contains markup, not plain text`);
  if (line !== line.trim() || / {2}/.test(line)) fail(`line ${i + 1} has stray spacing`);
  if (i > 0 && !line.endsWith(".")) fail(`line ${i + 1} must end with a period`);
});
if (new Set(LINES).size !== LINES.length) fail("pitch lines must not repeat");

// Hook must be exactly one sentence.
const hook = LINES[1].slice(LABELS[1].length);
const sentences = hook.match(/[.!?](?=\s|$)/g) ?? [];
if (sentences.length !== 1 || !hook.endsWith(".")) {
  fail(`hook must be one sentence, found ${sentences.length} terminators`);
}

const words = ENTRY.split(/\s+/).filter(Boolean).length;
const bytes = Buffer.byteLength(ENTRY, "utf8");
if (words > 120) fail(`word count ${words} exceeds 120`);
if (bytes < 700 || bytes > 800) fail(`byte count ${bytes} outside 700-800`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Verify what actually landed on disk before reporting success.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) fail("written entry.txt does not match the pitch");
if (written.replace(/\n$/, "").split("\n").length !== 4) {
  fail("written entry.txt does not have 4 lines");
}

console.log([ENTRY].join("\n"));
console.log(`ok: 4 lines, ${words} words, ${bytes} bytes, written to ${outPath}`);
