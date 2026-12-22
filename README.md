# Job Monitor – Interview Starter

React + TypeScript + Vite. This repo ships only a mock API; the job monitoring UI is the candidate's exercise.

```bash
npm install
npm run dev
```

## Mock API (`src/api/mockApi.ts`)

```ts
type JobStatus = "queued" | "running" | "completed" | "failed";

interface Job {
  id: string;
  status: JobStatus;
  progress: number;        // 0–100
  resultUrl: string | null; // "/mock-result.json" when completed
  error: string | null;     // set when failed
}

function getJob(jobId: string): Promise<Job>;
```

Behavior:

- Every call takes ~500 ms (simulated latency).
- A job's clock starts at its first request; repeated calls never restart it.
- Each job ID has independent state, kept in memory (a page reload resets everything).
- `completed` and `failed` are terminal. Progress is always within 0–100.
- Unknown job IDs behave like `job-success`.

## Scenarios

| Job ID              | Timeline                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `job-success`       | 0–5 s `queued` (0%) → 5–15 s `running` (progress rises) → `completed` (100%, `resultUrl`) |
| `job-failed`        | 0–5 s `queued` → 5–10 s `running` → `failed` with error `"Insufficient memory"`            |
| `job-network-error` | First request rejects with a network error; later requests follow the `job-success` flow   |

For `job-network-error`, the job clock starts at the first (failed) request.

The sample result is served from `public/mock-result.json`:

```json
{ "bestValue": 92.4, "executionTime": 15, "status": "success" }
```
