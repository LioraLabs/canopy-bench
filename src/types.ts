export interface Task {
  id: string;
  repo: string;
  repoUrl: string;
  language: string;
  title: string;
  prompt: string;
}

export interface RunEntry {
  taskId: string;
  arm: "canopy" | "baseline";
  model: string;
  run: number;

  // Metrics
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
  totalTokens: number;
  turns: number;
  toolCalls: number;
  durationMs: number;
  durationApiMs: number;
  costUsd: number;

  // Status
  success: boolean;
  error?: string;

  // Cross-check: populated from session JSONL walk (subagent-inclusive)
  sessionId?: string;
  jsonlTokens?: number;
}

// Shape of the "type": "result" line from claude --print --output-format stream-json.
// Verified against actual output — field names confirmed correct.
export interface ClaudeJsonOutput {
  type: "result";
  result: string;
  is_error: boolean;
  num_turns: number;
  total_cost_usd: number;
  duration_ms: number;
  duration_api_ms: number;
  session_id: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_read_input_tokens: number;
    cache_creation_input_tokens: number;
  };
}
