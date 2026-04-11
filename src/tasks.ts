import { Task } from "./types.js";

export const tasks: Task[] = [
  // ── rust-analyzer (Rust, ~533K lines, 36 crates) ─────────────────

  {
    id: "ra-never-hover",
    repo: "rust-analyzer",
    repoUrl: "https://github.com/rust-lang/rust-analyzer",
    language: "Rust",
    title: "Where does never type hover fail?",
    prompt: `Hovering over \`!\` (the never type) in \`fn foo() -> !\` shows no documentation in rust-analyzer.
Where is type hover content generated, what is the pattern for built-in types, and why does \`!\` not work?
Identify the exact files, functions, and line numbers involved.`,
  },
  {
    id: "ra-completion-pipeline",
    repo: "rust-analyzer",
    repoUrl: "https://github.com/rust-lang/rust-analyzer",
    language: "Rust",
    title: "How does completion work?",
    prompt: `How does code completion work in rust-analyzer? Trace the path from an LSP completionRequest
to the actual completion items being generated. What are the key files, entry points, and how are
different completion kinds (methods, fields, keywords) dispatched?`,
  },
  {
    id: "ra-diagnostic-flow",
    repo: "rust-analyzer",
    repoUrl: "https://github.com/rust-lang/rust-analyzer",
    language: "Rust",
    title: "How do diagnostics flow?",
    prompt: `How do diagnostics get from type checking to the LSP publishDiagnostics notification in rust-analyzer?
Trace the full path: where are diagnostics emitted in hir-ty, how do they get collected, and how does
the IDE layer convert them to LSP diagnostics? Name the key files and functions.`,
  },
  {
    id: "ra-rename",
    repo: "rust-analyzer",
    repoUrl: "https://github.com/rust-lang/rust-analyzer",
    language: "Rust",
    title: "How does rename work?",
    prompt: `How does the rename refactoring work in rust-analyzer? When a user renames a symbol,
how does it find all references, what special cases does it handle (e.g. renaming a struct also
renames its constructor), and how is the workspace edit built? Name the key files and functions.`,
  },

  // ── Gitea (Go + TypeScript/JS, ~530K lines) ──────────────────────

  {
    id: "gitea-pr-review",
    repo: "gitea",
    repoUrl: "https://github.com/go-gitea/gitea",
    language: "Go + JS",
    title: "How does PR review comment work?",
    prompt: `How does submitting a review comment on a pull request work in Gitea?
Trace the path from the frontend (the JS/TS code that sends the request when a user submits a review comment)
through the API router to the Go backend handler that persists it.
Name the key files, functions, and API endpoints involved.`,
  },
  {
    id: "gitea-auth-flow",
    repo: "gitea",
    repoUrl: "https://github.com/go-gitea/gitea",
    language: "Go + JS",
    title: "How does OAuth2 login work?",
    prompt: `How does OAuth2 authentication work in Gitea? Trace the login flow from when a user clicks
"Sign in with GitHub" through the Go backend: which routes handle the redirect, callback, and session creation?
What middleware checks authentication on subsequent requests? Name the key files and functions.`,
  },
  {
    id: "gitea-webhook-dispatch",
    repo: "gitea",
    repoUrl: "https://github.com/go-gitea/gitea",
    language: "Go",
    title: "How are webhooks dispatched?",
    prompt: `How does Gitea dispatch webhooks when an event occurs (e.g., a push to a repo)?
Trace the path from the event trigger through to the HTTP request being sent to the webhook URL.
How are webhook tasks queued and delivered? Name the key files, functions, and any queue/worker mechanisms.`,
  },
  {
    id: "gitea-repo-permissions",
    repo: "gitea",
    repoUrl: "https://github.com/go-gitea/gitea",
    language: "Go",
    title: "How do repo permissions work?",
    prompt: `How does Gitea's repository permission system work? When a user tries to access a repo,
how is their access level determined? Trace from the HTTP middleware through to the permission model.
How do teams, org membership, and collaborator status factor in? Name the key files and functions.`,
  },

  // ── Sentry (Python + TS, ~3.6M lines) ──────────────────────

  {
    id: "sentry-event-ingest",
    repo: "sentry",
    repoUrl: "https://github.com/getsentry/sentry",
    language: "Python",
    title: "How does event ingestion work?",
    prompt: `When an SDK sends an error event to Sentry, how does it get from the HTTP endpoint
through normalization, grouping, and into storage? Trace the path through the key files,
functions, and queue mechanisms involved.`,
  },
  {
    id: "sentry-issue-grouping",
    repo: "sentry",
    repoUrl: "https://github.com/getsentry/sentry",
    language: "Python",
    title: "How does issue grouping work?",
    prompt: `How does Sentry decide that two error events belong to the same issue? Trace the
grouping/fingerprinting logic from event processing to the final group assignment.
What heuristics and algorithms are involved? Name the key files and functions.`,
  },
  {
    id: "sentry-alert-rules",
    repo: "sentry",
    repoUrl: "https://github.com/getsentry/sentry",
    language: "Python",
    title: "How do metric alerts fire?",
    prompt: `When a metric alert rule fires, how does Sentry evaluate it? Trace from the scheduled
check through the Snuba query to the notification dispatch. What are the key files and functions?`,
  },
  {
    id: "sentry-issue-search",
    repo: "sentry",
    repoUrl: "https://github.com/getsentry/sentry",
    language: "Python + TS",
    title: "How does issue search work?",
    prompt: `How does the issue search work when a user types a query in the Sentry UI? Trace from
the frontend search bar through the API to the backend query builder and database layer.
Name the key files and functions.`,
  },
];
