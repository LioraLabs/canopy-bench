import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { RunEntry } from "./types.js";
import { findSessionFile, parseSession } from "./session.js";

const RESULTS_DIR = join(import.meta.dirname!, "..", "results");
const SUMMARY_FILE = join(RESULTS_DIR, "summary.json");

function usage() {
  console.log(`Usage:
  npx tsx src/collect.ts <task-id> <canopy|baseline> <session-id>

Example:
  npx tsx src/collect.ts ra-never-hover canopy 88385a78-fe73-4c82-af10-9e191d6ee4c0
`);
  process.exit(1);
}

function main() {
  const [taskId, arm, sessionId] = process.argv.slice(2);
  if (!taskId || !arm || !sessionId) usage();
  if (arm !== "canopy" && arm !== "baseline") {
    console.error(`Arm must be "canopy" or "baseline", got "${arm}"`);
    process.exit(1);
  }

  const sessionFile = findSessionFile(sessionId);
  if (!sessionFile) {
    console.error(`Session not found: ${sessionId}`);
    process.exit(1);
  }

  console.log(`Found: ${sessionFile}`);
  const stats = parseSession(sessionFile);

  const entry: RunEntry = {
    taskId,
    arm: arm as "canopy" | "baseline",
    model: stats.model,
    run: 1,
    inputTokens: stats.inputTokens,
    outputTokens: stats.outputTokens,
    cacheReadTokens: stats.cacheReadTokens,
    cacheCreationTokens: stats.cacheCreationTokens,
    totalTokens: stats.totalTokens,
    turns: stats.turns,
    toolCalls: stats.toolCalls,
    durationMs: stats.durationMs,
    durationApiMs: 0,
    costUsd: 0,
    success: true,
    sessionId,
  };

  mkdirSync(RESULTS_DIR, { recursive: true });
  const results: RunEntry[] = existsSync(SUMMARY_FILE)
    ? JSON.parse(readFileSync(SUMMARY_FILE, "utf-8"))
    : [];

  const idx = results.findIndex(
    (r) => r.taskId === taskId && r.arm === arm && r.sessionId === sessionId,
  );
  if (idx >= 0) results[idx] = entry;
  else results.push(entry);

  writeFileSync(SUMMARY_FILE, JSON.stringify(results, null, 2));

  console.log(`\n${arm} — ${taskId}`);
  console.log(`  Model:       ${entry.model}`);
  console.log(`  Turns:       ${entry.turns}`);
  console.log(`  Tool calls:  ${entry.toolCalls}`);
  console.log(`  Tokens:      ${entry.totalTokens.toLocaleString()}`);
  console.log(`  Duration:    ${(entry.durationMs / 1000).toFixed(1)}s`);
  console.log(`\nSaved to ${SUMMARY_FILE}`);
}

main();
