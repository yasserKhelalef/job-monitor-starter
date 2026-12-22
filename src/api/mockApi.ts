export type JobStatus = "queued" | "running" | "completed" | "failed";

export interface Job {
  id: string;
  status: JobStatus;
  progress: number;
  resultUrl: string | null;
  error: string | null;
}

interface Scenario {
  queuedMs: number;
  runningMs: number;
  outcome: "completed" | "failed";
}

interface JobState {
  startedAt: number;
  requestCount: number;
}

const LATENCY_MS = 500;
const RESULT_URL = "/mock-result.json";
const FAILURE_MESSAGE = "Insufficient memory";

const SUCCESS: Scenario = { queuedMs: 5_000, runningMs: 10_000, outcome: "completed" };
const FAILED: Scenario = { queuedMs: 5_000, runningMs: 5_000, outcome: "failed" };

const SCENARIOS: Record<string, Scenario> = {
  "job-success": SUCCESS,
  "job-failed": FAILED,
  "job-network-error": SUCCESS,
};

// In-memory only: reloading the page resets all simulated jobs.
const jobs = new Map<string, JobState>();

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function buildJob(id: string, scenario: Scenario, elapsedMs: number): Job {
  const { queuedMs, runningMs, outcome } = scenario;

  if (elapsedMs < queuedMs) {
    return { id, status: "queued", progress: 0, resultUrl: null, error: null };
  }

  if (elapsedMs < queuedMs + runningMs) {
    const ratio = (elapsedMs - queuedMs) / runningMs;
    return {
      id,
      status: "running",
      progress: clamp(Math.floor(ratio * 100), 0, 99),
      resultUrl: null,
      error: null,
    };
  }

  if (outcome === "completed") {
    return { id, status: "completed", progress: 100, resultUrl: RESULT_URL, error: null };
  }

  return { id, status: "failed", progress: 100, resultUrl: null, error: FAILURE_MESSAGE };
}

export async function getJob(jobId: string): Promise<Job> {
  const requestedAt = Date.now();

  let state = jobs.get(jobId);
  if (!state) {
    state = { startedAt: requestedAt, requestCount: 0 };
    jobs.set(jobId, state);
  }
  state.requestCount += 1;
  const isFirstRequest = state.requestCount === 1;
  const { startedAt } = state;

  await new Promise<void>((resolve) => setTimeout(resolve, LATENCY_MS));

  if (jobId === "job-network-error" && isFirstRequest) {
    throw new Error("Network error");
  }

  const scenario = SCENARIOS[jobId] ?? SUCCESS;
  return buildJob(jobId, scenario, Date.now() - startedAt);
}
