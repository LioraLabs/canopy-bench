import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import { RunEntry } from "./types.js";

const RESULTS_DIR = join(import.meta.dirname!, "..", "results");
const SUMMARY_FILE = join(RESULTS_DIR, "summary.json");
const REPORT_FILE = join(RESULTS_DIR, "RESULTS.md");

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString();
}

function pct(canopy: number, baseline: number): string {
  if (baseline === 0) return "N/A";
  return `${((1 - canopy / baseline) * 100).toFixed(0)}%`;
}

/** Prefer JSONL totals (subagent-inclusive) when available */
function tokens(r: RunEntry): number {
  return r.jsonlTokens ?? r.totalTokens;
}

function main() {
  if (!existsSync(SUMMARY_FILE)) {
    console.error("No results. Run benchmarks first.");
    process.exit(1);
  }

  const results: RunEntry[] = JSON.parse(
    readFileSync(SUMMARY_FILE, "utf-8"),
  );
  const models = [...new Set(results.map((r) => r.model))];
  const taskIds = [...new Set(results.map((r) => r.taskId))];
  const maxRun = Math.max(...results.map((r) => r.run), 0);

  let md = "# Canopy Benchmark Results\n\n";
  md += `Generated: ${new Date().toISOString().slice(0, 19)}  \n`;
  md += `Runs: ${results.length} | Models: ${models.join(", ")} | Runs/arm: ${maxRun}\n\n`;

  // ── Per-model tables ──────────────────────────────────
  for (const model of models) {
    md += `## ${model}\n\n`;
    md +=
      "| Task | Canopy Tokens | Baseline Tokens | Savings | C Turns | B Turns | C Duration | B Duration |\n";
    md +=
      "|------|--------------|----------------|---------|---------|---------|------------|------------|\n";

    const modelCanopy: number[] = [];
    const modelBaseline: number[] = [];

    for (const taskId of taskIds) {
      const c = results.filter(
        (r) =>
          r.taskId === taskId && r.model === model && r.arm === "canopy",
      );
      const b = results.filter(
        (r) =>
          r.taskId === taskId &&
          r.model === model &&
          r.arm === "baseline",
      );
      if (c.length === 0 && b.length === 0) continue;

      const ct = median(c.map(tokens));
      const bt = median(b.map(tokens));
      const cTurns = median(c.map((r) => r.turns));
      const bTurns = median(b.map((r) => r.turns));
      const cDur = median(c.map((r) => r.durationMs));
      const bDur = median(b.map((r) => r.durationMs));

      // Flag tasks with failures (labeled by arm)
      const cFail = c.filter((r) => !r.success).length;
      const bFail = b.filter((r) => !r.success).length;
      const flags =
        (cFail > 0 ? ` (C:${c.length - cFail}/${c.length})` : "") +
        (bFail > 0 ? ` (B:${b.length - bFail}/${b.length})` : "");

      modelCanopy.push(ct);
      modelBaseline.push(bt);

      md += `| ${taskId}${flags} | ${fmt(ct)} | ${fmt(bt)} | ${pct(ct, bt)} | ${fmt(cTurns)} | ${fmt(bTurns)} | ${(cDur / 1000).toFixed(0)}s | ${(bDur / 1000).toFixed(0)}s |\n`;
    }

    // Summary row
    const sumC = median(modelCanopy);
    const sumB = median(modelBaseline);
    md += `| **Median** | **${fmt(sumC)}** | **${fmt(sumB)}** | **${pct(sumC, sumB)}** | | | | |\n\n`;
  }

  // ── Model comparison ──────────────────────────────────
  if (models.length > 1) {
    md += "## Model Comparison\n\n";
    md +=
      "| Model | Median Canopy | Median Baseline | Savings |\n";
    md +=
      "|-------|--------------|----------------|--------|\n";
    for (const model of models) {
      const c = results.filter(
        (r) => r.model === model && r.arm === "canopy",
      );
      const b = results.filter(
        (r) => r.model === model && r.arm === "baseline",
      );
      const ct = median(c.map(tokens));
      const bt = median(b.map(tokens));
      md += `| ${model} | ${fmt(ct)} | ${fmt(bt)} | ${pct(ct, bt)} |\n`;
    }
    md += "\n";
  }

  // ── Token accuracy notes ──────────────────────────────
  const mismatches = results.filter(
    (r) =>
      r.jsonlTokens != null &&
      Math.abs(r.totalTokens - r.jsonlTokens) > r.totalTokens * 0.05,
  );
  if (mismatches.length > 0) {
    md += "## Token Accuracy Notes\n\n";
    md += `${mismatches.length} runs had >5% stream-json vs JSONL divergence. JSONL totals (subagent-inclusive) used for reporting.\n\n`;
    for (const m of mismatches) {
      md += `- ${m.taskId}/${m.arm}/${m.model}/run${m.run}: stream=${fmt(m.totalTokens)} jsonl=${fmt(m.jsonlTokens!)}\n`;
    }
    md += "\n";
  }

  // ── Cost ──────────────────────────────────────────────
  const cost = results.reduce((s, r) => s + r.costUsd, 0);
  md += `## Cost\n\nTotal: $${cost.toFixed(2)}\n`;

  writeFileSync(REPORT_FILE, md);
  console.log(`Report: ${REPORT_FILE}`);
}

main();
