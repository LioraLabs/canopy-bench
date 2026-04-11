import { spawn, execSync } from "child_process";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { Task, RunEntry, ClaudeJsonOutput } from "./types.js";
import { findAndParseSession } from "./session.js";

const RESULTS_DIR = join(import.meta.dirname!, "..", "results");
const REPOS_DIR = join(import.meta.dirname!, "..", "repos");
const CLAUDE_BIN = process.env.CLAUDE_BIN ?? "/home/alex/.local/bin/claude";

function spawnClaude(
  args: string[],
  opts: { cwd: string; env: NodeJS.ProcessEnv; input: string; timeout: number },
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(CLAUDE_BIN, args, {
      cwd: opts.cwd,
      env: opts.env,
      stdio: ["pipe", "pipe", "pipe"],
      detached: true,
    });

    let settled = false;
    const chunks: Buffer[] = [];
    child.stdout.on("data", (c: Buffer) => chunks.push(c));

    let stderr = "";
    child.stderr.on("data", (c: Buffer) => {
      stderr += c.toString();
    });

    const timer = setTimeout(() => {
      settled = true;
      // Kill entire process group (claude + subprocesses)
      try { process.kill(-child.pid!, "SIGTERM"); } catch {}
      reject(new Error(`Timeout after ${opts.timeout}ms`));
    }, opts.timeout);

    child.on("close", (code) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code !== 0) {
        reject(new Error(`claude exited ${code}: ${stderr.slice(0, 500)}`));
      } else {
        resolve(Buffer.concat(chunks).toString("utf-8"));
      }
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      reject(err);
    });

    child.stdin.write(opts.input);
    child.stdin.end();

    // Detached process won't keep parent alive
    child.unref();
  });
}

function emptyResult(
  taskId: string,
  arm: "canopy" | "baseline",
  model: string,
  run: number,
  error: string,
): RunEntry {
  return {
    taskId,
    arm,
    model,
    run,
    success: false,
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheCreationTokens: 0,
    totalTokens: 0,
    turns: 0,
    toolCalls: 0,
    durationMs: 0,
    durationApiMs: 0,
    costUsd: 0,
    error,
  };
}

/**
 * Run a single task in one arm.
 *
 * Canopy arm: skill installed in repo by setup.ts, discovered automatically.
 * Baseline arm: canopy binary stubbed out in PATH.
 * Subagents allowed in both arms — baseline naturally delegates to Explore agents.
 */
export async function runTask(
  task: Task,
  arm: "canopy" | "baseline",
  run: number,
  model: string,
): Promise<RunEntry> {
  mkdirSync(RESULTS_DIR, { recursive: true });

  const repoDir = join(REPOS_DIR, task.repo, arm);

  const args: string[] = [
    "--print",
    "--verbose",
    "--output-format",
    "stream-json",
    "--model",
    model,
    "--dangerously-skip-permissions",
  ];

  // Canopy arm gets instructions to use /canopy. Baseline gets raw prompt.
  const prompt =
    arm === "canopy"
      ? `Use /canopy for all codebase exploration. Example: /canopy "where is hover content generated?". Do NOT use grep, glob, or the Explore agent to search — always /canopy first.\n\n${task.prompt}`
      : task.prompt;

  // Baseline: shadow canopy binary with a stub that errors
  const env = { ...process.env };
  if (arm === "baseline") {
    const stubDir = join(RESULTS_DIR, ".canopy-stub");
    mkdirSync(stubDir, { recursive: true });
    const stubPath = join(stubDir, "canopy");
    writeFileSync(
      stubPath,
      '#!/bin/sh\necho "canopy not available in baseline arm" >&2\nexit 1\n',
    );
    execSync(`chmod +x "${stubPath}"`);
    env.PATH = `${stubDir}:${env.PATH}`;
  }

  console.log(`  [${arm}/${model}] run ${run} starting — ${task.id}`);
  const startTime = Date.now();

  try {
    const raw = await spawnClaude(args, {
      cwd: repoDir,
      env,
      input: prompt,
      timeout: 20 * 60 * 1000,
    });

    const wallTime = Date.now() - startTime;
    const fileBase = `${task.id}_${arm}_${model}_run${run}`;

    // Save full stream transcript
    writeFileSync(join(RESULTS_DIR, `${fileBase}.stream.jsonl`), raw);

    // Parse the result line from stream-json output
    const lines = raw.trim().split("\n").filter(Boolean);
    const resultLine = [...lines].reverse().find((l) => {
      try {
        return JSON.parse(l).type === "result";
      } catch {
        return false;
      }
    });
    if (!resultLine) throw new Error("No result line found in stream output");

    const json: ClaudeJsonOutput = JSON.parse(resultLine);
    writeFileSync(join(RESULTS_DIR, `${fileBase}.json`), resultLine);

    const inputTokens =
      json.usage.input_tokens +
      json.usage.cache_read_input_tokens +
      json.usage.cache_creation_input_tokens;

    const entry: RunEntry = {
      taskId: task.id,
      arm,
      model,
      run,
      success: !json.is_error,
      inputTokens,
      outputTokens: json.usage.output_tokens,
      cacheReadTokens: json.usage.cache_read_input_tokens,
      cacheCreationTokens: json.usage.cache_creation_input_tokens,
      totalTokens: inputTokens + json.usage.output_tokens,
      turns: json.num_turns,
      toolCalls: 0, // populated from JSONL cross-check below
      durationMs: json.duration_ms ?? wallTime,
      durationApiMs: json.duration_api_ms ?? 0,
      costUsd: json.total_cost_usd,
      sessionId: json.session_id,
      error: json.is_error ? json.result : undefined,
    };

    // Cross-check with session JSONL for subagent-inclusive totals + tool calls
    if (json.session_id) {
      try {
        const jsonlStats = findAndParseSession(json.session_id);
        if (jsonlStats) {
          entry.toolCalls = jsonlStats.toolCalls;
          entry.jsonlTokens = jsonlStats.totalTokens;
          const drift = Math.abs(entry.totalTokens - jsonlStats.totalTokens);
          if (drift > entry.totalTokens * 0.05) {
            console.warn(
              `  Warning: token mismatch — stream=${entry.totalTokens.toLocaleString()} jsonl=${jsonlStats.totalTokens.toLocaleString()}`,
            );
          }
        }
      } catch (err) {
        console.warn(`  Warning: JSONL cross-check failed: ${err}`);
      }
    }

    return entry;
  } catch (err: any) {
    return emptyResult(task.id, arm, model, run, err.message?.slice(0, 500));
  }
}

/**
 * Reset repo to clean state before each run.
 * Excludes .canopy/ (index), .claude/ (settings/skills), and
 * .agents/ (sentry-style skill location) — these are untracked
 * but must survive across runs.
 */
export function resetRepo(repoPath: string) {
  execSync(
    "git checkout -- . && git clean -fd --exclude=.canopy --exclude=.claude --exclude=.agents",
    {
      cwd: repoPath,
      shell: "/bin/bash",
      timeout: 30_000,
    },
  );
}
