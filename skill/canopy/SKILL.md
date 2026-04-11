---
name: canopy
description: Semantic code search. Use to find code, understand subsystems, or answer questions about the codebase. Pass your question as the argument. Returns findings — you continue your work after.
allowed-tools: Bash, Read
---

Find the answer to the question passed as the skill argument using canopy, then return your findings. **You are a lookup tool, not the main agent.** Return results concisely so the caller can act on them.

Use 3-7 tool calls. Do not exceed 7.

## Commands

```bash
/home/alex/.cargo/bin/canopy search "<question>" [--max-results N] [--path "dir/**"]
/home/alex/.cargo/bin/canopy map "<symbol>"
/home/alex/.cargo/bin/canopy trace "<from>" "<to>"
```

If canopy says "Multiple matches", qualify: `struct:Name`, `Name [struct]`, or `crates/path:Name`

## How to use

**Always chain commands — never return after just a search.**

1. `canopy search` to find relevant symbols and files
2. Pick the most relevant symbol from results. `canopy map` it to see callers, callees, and connections
3. If the question asks how things connect or how a path works: `canopy trace "<from>" "<to>"` between two symbols
4. `Read` exact lines only if needed to fill in details search/map/trace didn't cover
5. Return: file paths, line numbers, connections, and a short answer

**If search results look weak** (irrelevant hits, frontend files for a backend question): try `canopy map` on a likely symbol name from the question itself, or `canopy search` with different keywords. Don't give up after one bad search.

**For "how does X work" or "trace the path" questions:** you MUST use `map` or `trace`, not just search. Search finds entry points; map and trace reveal the architecture.
