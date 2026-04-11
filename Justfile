# ── Setup ─────────────────────────────────────────────────

# Clone all repos, install skills, build canopy indexes, generate prompts
setup:
    npx tsx src/setup.ts

# Install npm dependencies
install:
    npm install

# ── Tasks ─────────────────────────────────────────────────

# List all available tasks
tasks:
    npx tsx src/task.ts

# Show instructions + generate prompt files for a task
task id:
    npx tsx src/task.ts {{id}}

# Print the canopy prompt for a task (for copy-paste)
prompt-canopy id:
    @cat prompts/{{id}}.canopy.txt

# Print the baseline prompt for a task (for copy-paste)
prompt-baseline id:
    @cat prompts/{{id}}.baseline.txt

# ── Run ───────────────────────────────────────────────────

# Open claude in the canopy arm for a repo
run-canopy repo:
    cd repos/{{repo}}/canopy && claude

# Open claude in the baseline arm for a repo
run-baseline repo:
    cd repos/{{repo}}/baseline && claude

# ── Bench ────────────────────────────────────────────────────

# Smoke test: 1 task, both models, both arms, 3 runs (12 sessions)
smoke:
    npx tsx src/bench.ts --smoke

# Full benchmark: all tasks, both models, both arms, 3 runs (144 sessions)
bench:
    npx tsx src/bench.ts --full

# Archive existing results
archive:
    npx tsx src/bench.ts --archive

# ── Collect ───────────────────────────────────────────────

# Collect metrics from a session (includes subagent costs)
collect task arm session-id:
    npx tsx src/collect.ts {{task}} {{arm}} {{session-id}}

# ── Report ────────────────────────────────────────────────

# Generate the results markdown (copy into README)
report:
    npx tsx src/report.ts

# Show current results
show:
    @cat results/RESULTS.md 2>/dev/null || echo "No results yet. Run 'just report' first."

# ── Cleanup ───────────────────────────────────────────────

# Delete all results
clean:
    rm -rf results

# Reset a repo arm to clean state
reset repo arm:
    cd repos/{{repo}}/{{arm}} && git checkout -- .

# Reset both arms of a repo
reset-both repo:
    just reset {{repo}} canopy
    just reset {{repo}} baseline

# Nuke everything (repos + results) and start fresh
nuke:
    rm -rf results repos prompts

# ── Quick reference ───────────────────────────────────────

# Full workflow for a task
workflow id repo:
    @echo ""
    @echo "── {{id}} ──"
    @echo ""
    @echo "1. Review the task:"
    @echo "   just task {{id}}"
    @echo ""
    @echo "2. Canopy arm:"
    @echo "   just run-canopy {{repo}}"
    @echo "   paste from: just prompt-canopy {{id}}"
    @echo "   note session ID when done"
    @echo ""
    @echo "3. Baseline arm:"
    @echo "   just run-baseline {{repo}}"
    @echo "   paste from: just prompt-baseline {{id}}"
    @echo "   note session ID when done"
    @echo ""
    @echo "4. Collect + report:"
    @echo "   just collect {{id}} canopy <session-id>"
    @echo "   just collect {{id}} baseline <session-id>"
    @echo "   just report"
    @echo ""

# Show all workflows
workflows:
    @echo ""
    @echo "── rust-analyzer tasks ──"
    @echo "  just workflow ra-never-hover rust-analyzer"
    @echo "  just workflow ra-completion-pipeline rust-analyzer"
    @echo "  just workflow ra-diagnostic-flow rust-analyzer"
    @echo "  just workflow ra-rename rust-analyzer"
    @echo ""
    @echo "── gitea tasks ──"
    @echo "  just workflow gitea-pr-review gitea"
    @echo "  just workflow gitea-auth-flow gitea"
    @echo "  just workflow gitea-webhook-dispatch gitea"
    @echo "  just workflow gitea-repo-permissions gitea"
    @echo ""
