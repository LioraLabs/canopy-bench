import { readFileSync, existsSync, readdirSync } from "fs";
import { join } from "path";

const CLAUDE_PROJECTS = join(process.env.HOME!, ".claude", "projects");

export interface SessionStats {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
  totalTokens: number;
  turns: number;
  toolCalls: number;
  durationMs: number;
  model: string;
}

function parseJsonl(path: string) {
  const lines = readFileSync(path, "utf-8").split("\n").filter(Boolean);

  let inputTokens = 0;
  let outputTokens = 0;
  let cacheReadTokens = 0;
  let cacheCreationTokens = 0;
  let turns = 0;
  let toolCalls = 0;
  let model = "";
  let firstTs = 0;
  let lastTs = 0;

  for (const line of lines) {
    let obj: any;
    try { obj = JSON.parse(line); } catch { continue; }
    const ts = obj.timestamp ? new Date(obj.timestamp).getTime() : 0;
    if (ts && (!firstTs || ts < firstTs)) firstTs = ts;
    if (ts && ts > lastTs) lastTs = ts;

    if (obj.type === "assistant") {
      turns++;
      const msg = obj.message ?? {};
      const usage = msg.usage;
      if (usage) {
        inputTokens += usage.input_tokens ?? 0;
        outputTokens += usage.output_tokens ?? 0;
        cacheReadTokens += usage.cache_read_input_tokens ?? 0;
        cacheCreationTokens += usage.cache_creation_input_tokens ?? 0;
      }
      if (msg.model && !model) model = msg.model;
      for (const block of msg.content ?? []) {
        if (block.type === "tool_use") toolCalls++;
      }
    }
  }

  return {
    inputTokens, outputTokens, cacheReadTokens, cacheCreationTokens,
    turns, toolCalls, model, firstTs, lastTs,
  };
}

export function findSessionFile(sessionId: string): string | null {
  if (!existsSync(CLAUDE_PROJECTS)) return null;
  for (const project of readdirSync(CLAUDE_PROJECTS)) {
    const candidate = join(CLAUDE_PROJECTS, project, `${sessionId}.jsonl`);
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

export function parseSession(path: string): SessionStats {
  const main = parseJsonl(path);

  // Include subagent costs — sibling directory named after the session
  const sessionDir = path.replace(/\.jsonl$/, "");
  const subagentsDir = join(sessionDir, "subagents");
  if (existsSync(subagentsDir)) {
    for (const file of readdirSync(subagentsDir)) {
      if (!file.endsWith(".jsonl")) continue;
      const sub = parseJsonl(join(subagentsDir, file));
      main.inputTokens += sub.inputTokens;
      main.outputTokens += sub.outputTokens;
      main.cacheReadTokens += sub.cacheReadTokens;
      main.cacheCreationTokens += sub.cacheCreationTokens;
      main.turns += sub.turns;
      main.toolCalls += sub.toolCalls;
      if (sub.firstTs && (!main.firstTs || sub.firstTs < main.firstTs))
        main.firstTs = sub.firstTs;
      if (sub.lastTs && sub.lastTs > main.lastTs)
        main.lastTs = sub.lastTs;
    }
  }

  return {
    inputTokens: main.inputTokens,
    outputTokens: main.outputTokens,
    cacheReadTokens: main.cacheReadTokens,
    cacheCreationTokens: main.cacheCreationTokens,
    totalTokens: main.inputTokens + main.outputTokens + main.cacheReadTokens + main.cacheCreationTokens,
    turns: main.turns,
    toolCalls: main.toolCalls,
    durationMs: main.lastTs - main.firstTs,
    model: main.model,
  };
}

export function findAndParseSession(sessionId: string): SessionStats | null {
  const path = findSessionFile(sessionId);
  if (!path) return null;
  return parseSession(path);
}
