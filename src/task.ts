import { tasks } from "./tasks.js";
import { join } from "path";
import { writeFileSync, mkdirSync } from "fs";

const REPOS_DIR = join(import.meta.dirname!, "..", "repos");

const taskId = process.argv[2];
const task = taskId ? tasks.find((t) => t.id === taskId) : null;

if (!task) {
  console.log("Available tasks:\n");
  for (const t of tasks) {
    console.log(`  ${t.id.padEnd(25)} ${t.title} (${t.language})`);
  }
  console.log(`\nUsage: npm run task -- <task-id>`);
  process.exit(0);
}

const canopyDir = join(REPOS_DIR, task.repo, "canopy");
const baselineDir = join(REPOS_DIR, task.repo, "baseline");

// Write prompt files — one per arm
const promptsDir = join(import.meta.dirname!, "..", "prompts");
mkdirSync(promptsDir, { recursive: true });

const baselinePrompt = join(promptsDir, `${task.id}.baseline.txt`);
const canopyPrompt = join(promptsDir, `${task.id}.canopy.txt`);

writeFileSync(baselinePrompt, task.prompt);
writeFileSync(
  canopyPrompt,
  `${task.prompt}\n\nUse /canopy for exploration.`
);

console.log(`
━━━ ${task.title} ━━━
Language: ${task.language}
Repo:     ${task.repo}
Canopy prompt:   ${canopyPrompt}
Baseline prompt: ${baselinePrompt}

── Instructions ──

1. CANOPY ARM:
   cd ${canopyDir} && claude
   # paste from: cat ${canopyPrompt}

2. BASELINE ARM:
   cd ${baselineDir} && claude
   # paste from: cat ${baselinePrompt}

3. COLLECT (after interactive runs):
   npx tsx src/collect.ts ${task.id} canopy <session-id>
   npx tsx src/collect.ts ${task.id} baseline <session-id>

4. REPORT:
   npx tsx src/report.ts
`);
