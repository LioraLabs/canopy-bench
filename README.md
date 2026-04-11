# canopy-bench

Benchmark harness for [Canopy](https://github.com/lioralabs/canopy) — measuring token consumption when AI coding agents explore large codebases with and without Canopy's semantic index.

## Results

Tested across 11 code exploration tasks in three open-source projects, comparing Claude Code with Canopy vs. baseline (no Canopy). 132 total runs (3 runs per task per model per arm).

| Model | With Canopy | Baseline | Reduction |
|-------|-------------|----------|-----------|
| Claude Opus | 266K tokens | 3.9M tokens | **91%** |
| Claude Sonnet | 366K tokens | 2.9M tokens | **85%** |

Full per-task results are in `results/RESULTS.md` after running the benchmark.

## Target repositories

Pinned as git submodules at the exact commits used in the benchmark:

| Repo | Language | Lines of code | Commit |
|------|----------|---------------|--------|
| [rust-analyzer](https://github.com/rust-lang/rust-analyzer) | Rust | ~533K | `4fac9df` |
| [Gitea](https://github.com/go-gitea/gitea) | Go + TypeScript | ~530K | `980a899` |
| [Sentry](https://github.com/getsentry/sentry) | Python + TypeScript | ~3.6M | `32333c6` |

## Tasks

12 benchmark tasks (4 per repo), each an architectural exploration question:

- **rust-analyzer**: never type hover, completion pipeline, diagnostic flow, rename refactoring
- **Gitea**: PR review comments, OAuth2 auth flow, webhook dispatch, repo permissions
- **Sentry**: event ingestion, issue grouping, metric alert rules, issue search

## Reproducing

```bash
git clone --recurse-submodules https://github.com/lioralabs/canopy-bench
cd canopy-bench
npm install

# Prerequisites: canopy installed, ollama running with qwen3-embedding:4b
just setup    # initializes submodules, clones arms, builds canopy indexes
just bench    # runs all 144 sessions (takes several hours)
just report   # generates results/RESULTS.md
```

## How it works

Each benchmark session spawns a fresh `claude` process with a single exploration prompt. The harness:

1. Clones each target repo into `baseline/` and `canopy/` arms from the pinned submodules
2. Builds a Canopy index on the `canopy/` arm and installs the Canopy skill
3. Runs each task 3 times per model per arm, collecting JSONL token streams
4. Aggregates results using median values across runs

Token counts use JSONL totals (subagent-inclusive) rather than stream counts, since subagent tokens are invisible in the primary stream.

## License

MIT — Liora Labs
