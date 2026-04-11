import { execSync } from "child_process";
import { existsSync, mkdirSync, cpSync, realpathSync } from "fs";
import { join } from "path";
import { tasks } from "./tasks.js";

const REPOS_DIR = join(import.meta.dirname!, "..", "repos");
const SKILL_DIR = join(import.meta.dirname!, "..", "skill");

// Resolve the canopy binary
const CANOPY_BIN = (() => {
  try {
    return execSync("which canopy", { encoding: "utf-8" }).trim();
  } catch {
    return "canopy";
  }
})();

function main() {
  // Derive unique repos from tasks
  const repoMap = new Map<string, string>();
  for (const task of tasks) {
    if (!repoMap.has(task.repo)) {
      repoMap.set(task.repo, task.repoUrl);
    }
  }

  console.log(`Canopy Bench Setup`);
  console.log(`──────────────────`);
  console.log(`Repos: ${repoMap.size}`);
  console.log(`Tasks: ${tasks.length}`);
  console.log(`Canopy: ${CANOPY_BIN}\n`);

  for (const [name, url] of repoMap) {
    console.log(`\n── ${name} ──`);
    console.log(`   ${url}`);

    // Ensure submodule is initialized
    const submoduleDir = join(REPOS_DIR, name);
    if (!existsSync(join(submoduleDir, ".git"))) {
      console.log(`  initializing submodule...`);
      execSync(`git submodule update --init --depth 1 repos/${name}`, {
        cwd: join(import.meta.dirname!, ".."),
        stdio: "inherit",
        timeout: 10 * 60 * 1000,
      });
    }

    for (const arm of ["canopy", "baseline"] as const) {
      const dir = join(REPOS_DIR, name, arm);

      // Clone from local submodule (fast) if needed
      if (existsSync(join(dir, ".git"))) {
        console.log(`  [${arm}] already cloned`);
      } else {
        console.log(`  [${arm}] cloning from submodule...`);
        execSync(`git clone --shared "${submoduleDir}" "${dir}"`, {
          stdio: "inherit",
          timeout: 10 * 60 * 1000,
        });
      }

      // Canopy arm: install skill + build index
      if (arm === "canopy") {
        // Install skill — resolve symlinks so we put it where claude actually reads
        const skillsLink = join(dir, ".claude", "skills");
        const realSkillsDir = existsSync(skillsLink)
          ? realpathSync(skillsLink)
          : join(dir, ".claude", "skills");
        const skillDest = join(realSkillsDir, "canopy");
        mkdirSync(skillDest, { recursive: true });
        cpSync(join(SKILL_DIR, "canopy", "SKILL.md"), join(skillDest, "SKILL.md"));
        console.log(`  [canopy] skill installed at ${skillDest}`);

        // Build canopy index if not present
        try {
          execSync(`"${CANOPY_BIN}" search "test" --max-results 1`, {
            cwd: dir,
            stdio: "pipe",
            timeout: 10_000,
          });
          console.log(`  [canopy] index exists`);
        } catch {
          console.log(`  [canopy] building index...`);
          execSync(`"${CANOPY_BIN}" init`, {
            cwd: dir,
            stdio: "inherit",
            timeout: 60_000,
          });
          execSync(`"${CANOPY_BIN}" index`, {
            cwd: dir,
            stdio: "inherit",
            timeout: 30 * 60 * 1000, // 30 min for large repos
          });
          console.log(`  [canopy] index built`);
        }
      }

      console.log(`  [${arm}] ready`);
    }
  }

  // Generate all prompt files
  console.log(`\n── Generating prompts ──`);
  for (const task of tasks) {
    execSync(`npx tsx src/task.ts ${task.id}`, {
      cwd: join(import.meta.dirname!, ".."),
      stdio: "pipe",
    });
    console.log(`  ${task.id}`);
  }

  console.log(`\n── Setup complete ──`);
  console.log(`\nRun 'just tasks' to see available benchmarks.`);
  console.log(`Run 'just workflow <task-id> <repo>' for step-by-step instructions.`);
}

main();
