import { execFileSync } from "child_process";
import {
  mkdirSync,
  writeFileSync,
  existsSync,
  readFileSync,
  renameSync,
} from "fs";
import { join } from "path";
import { tasks } from "./tasks.js";
import { runTask, resetRepo } from "./runner.js";
import { RunEntry } from "./types.js";
import { notify } from "./notify.js";

const RESULTS_DIR = join(import.meta.dirname!, "..", "results");
const REPOS_DIR = join(import.meta.dirname!, "..", "repos");
const SUMMARY_FILE = join(RESULTS_DIR, "summary.json");
const ARCHIVE_DIR = join(RESULTS_DIR, "archive");

const MODELS = (process.env.MODEL ?? "opus,sonnet").split(",");
const RUNS_PER_ARM = parseInt(process.env.RUNS ?? "3", 10);
const TASK_FILTER = process.env.TASK;
const CLAUDE_BIN = process.env.CLAUDE_BIN ?? "/home/alex/.local/bin/claude";

// ── Helpers ─────────────────────────────────────────────

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function parseArgs(): "smoke" | "full" | "archive" {
  const arg = process.argv[2];
  if (arg === "--smoke") return "smoke";
  if (arg === "--full") return "full";
  if (arg === "--archive") return "archive";
  console.error("Usage: npx tsx src/bench.ts [--smoke|--full|--archive]");
  process.exit(1);
}

// ── Preflight ───────────────────────────────────────────

function preflight(taskList: readonly { repo: string }[]) {
  const repos = [...new Set(taskList.map((t) => t.repo))];
  const errors: string[] = [];

  for (const repo of repos) {
    for (const arm of ["canopy", "baseline"] as const) {
      const dir = join(REPOS_DIR, repo, arm);
      if (!existsSync(join(dir, ".git"))) {
        errors.push(`Missing repo: repos/${repo}/${arm}`);
      }
    }
    const canopyDir = join(REPOS_DIR, repo, "canopy");
    if (!existsSync(join(canopyDir, ".canopy", "store.redb"))) {
      errors.push(`Missing canopy index: ${repo}`);
    }
    if (
      !existsSync(
        join(canopyDir, ".claude", "skills", "canopy", "SKILL.md"),
      )
    ) {
      errors.push(`Missing canopy skill: ${repo}`);
    }
  }

  try {
    execFileSync(CLAUDE_BIN, ["--version"], {
      stdio: "pipe",
      timeout: 5_000,
    });
  } catch {
    errors.push(`Claude binary not found: ${CLAUDE_BIN}`);
  }

  if (errors.length > 0) {
    console.error("Preflight failed:");
    for (const e of errors) console.error(`  - ${e}`);
    console.error("\nRun 'just setup' first.");
    process.exit(1);
  }
  console.log("Preflight passed\n");
}

// ── Archive ─────────────────────────────────────────────

function archiveResults() {
  if (!existsSync(SUMMARY_FILE)) return;
  mkdirSync(ARCHIVE_DIR, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const dest = join(ARCHIVE_DIR, `${ts}_summary.json`);
  renameSync(SUMMARY_FILE, dest);
  console.log(`Archived to ${dest}`);
}

// ── Main ────────────────────────────────────────────────

async function main() {
  const mode = parseArgs();

  if (mode === "archive") {
    archiveResults();
    return;
  }

  mkdirSync(RESULTS_DIR, { recursive: true });

  const taskList = TASK_FILTER
    ? tasks.filter((t) => t.id === TASK_FILTER)
    : mode === "smoke"
      ? tasks.filter((t) => t.id === "ra-never-hover")
      : tasks;

  if (taskList.length === 0) {
    console.error(`No tasks matched: ${TASK_FILTER}`);
    process.exit(1);
  }

  preflight(taskList);

  const allResults: RunEntry[] = [];

  // Resume from partial run if summary exists
  if (existsSync(SUMMARY_FILE)) {
    const existing: RunEntry[] = JSON.parse(
      readFileSync(SUMMARY_FILE, "utf-8"),
    );
    // Check if existing results match current matrix (same mode/tasks)
    const relevant = existing.filter((r) =>
      taskList.some((t) => t.id === r.taskId),
    );
    if (relevant.length > 0) {
      allResults.push(...relevant);
      console.log(`Resuming: ${relevant.length} existing results`);
    } else {
      // Results are from a different run — archive and start fresh
      archiveResults();
    }
  }

  const totalSessions = taskList.length * MODELS.length * 2 * RUNS_PER_ARM;
  let completed = allResults.length;

  console.log(`Canopy Bench (${mode})`);
  console.log("─".repeat(40));
  console.log(`Tasks:    ${taskList.length}`);
  console.log(`Models:   ${MODELS.join(", ")}`);
  console.log(`Runs/arm: ${RUNS_PER_ARM}`);
  console.log(`Total:    ${totalSessions} sessions\n`);

  await notify(
    `Bench ${mode} started`,
    `${totalSessions} sessions across ${taskList.length} tasks`,
  );

  for (const task of taskList) {
    console.log(`\n── ${task.title} (${task.language}) ──`);

    for (const model of MODELS) {
      for (const arm of ["canopy", "baseline"] as const) {
        for (let run = 1; run <= RUNS_PER_ARM; run++) {
          // Skip if already completed (resume support)
          const already = allResults.find(
            (r) =>
              r.taskId === task.id &&
              r.model === model &&
              r.arm === arm &&
              r.run === run,
          );
          if (already) {
            console.log(
              `  [${arm}/${model}] run ${run} — skip (exists)`,
            );
            continue;
          }

          // Reset repo to clean state
          const repoDir = join(REPOS_DIR, task.repo, arm);
          resetRepo(repoDir);

          // Run the task
          const result = await runTask(task, arm, run, model);
          allResults.push(result);
          completed++;

          // Save after every run for crash recovery
          writeFileSync(
            SUMMARY_FILE,
            JSON.stringify(allResults, null, 2),
          );

          const s = result.success ? "OK" : "FAIL";
          const tok = result.totalTokens.toLocaleString();
          console.log(
            `  [${arm}/${model}] run ${run} — ${s} | ${tok} tok | ${result.turns} turns | $${result.costUsd.toFixed(3)} [${completed}/${totalSessions}]`,
          );

          // Notify on failure immediately
          if (!result.success) {
            await notify(
              `FAIL: ${task.id}`,
              `${arm}/${model} run ${run}\n${result.error?.slice(0, 200) ?? "unknown"}`,
              "high",
            );
          }
        }
      }
    }

    // Per-task completion notification (per model)
    const lines: string[] = [];
    for (const model of MODELS) {
      const tr = allResults.filter(
        (r) => r.taskId === task.id && r.model === model && r.success,
      );
      const ct = median(
        tr.filter((r) => r.arm === "canopy").map((r) => r.jsonlTokens ?? r.totalTokens),
      );
      const bt = median(
        tr.filter((r) => r.arm === "baseline").map((r) => r.jsonlTokens ?? r.totalTokens),
      );
      const sav = bt > 0 ? `${((1 - ct / bt) * 100).toFixed(0)}%` : "N/A";
      lines.push(`${model}: C=${ct.toLocaleString()} B=${bt.toLocaleString()} (${sav})`);
    }
    await notify(`Done: ${task.id}`, lines.join("\n"));
  }

  // Final summary
  const totalCost = allResults.reduce((s, r) => s + r.costUsd, 0);
  const failures = allResults.filter((r) => !r.success).length;

  await notify(
    `Bench ${mode} complete`,
    `${allResults.length} runs | $${totalCost.toFixed(2)} | ${failures} failures\nRun 'just report'`,
    "high",
  );

  console.log(
    `\nDone: ${allResults.length} runs | $${totalCost.toFixed(2)} | ${failures} failures`,
  );
}

main().catch(async (err) => {
  console.error(err);
  await notify("Bench CRASHED", err.message?.slice(0, 300) ?? "unknown", "high");
  process.exit(1);
});
