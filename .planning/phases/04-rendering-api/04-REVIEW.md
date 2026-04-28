---
phase: 4
phase_name: Rendering API
status: issues_found
depth: standard
files_reviewed: 26
findings:
  critical: 1
  warning: 2
  info: 0
  total: 3
created: 2026-04-28
---

# Code Review: Phase 4 - Rendering API

## Summary

Reviewed the Phase 4 render API implementation, including Express routes, request schemas, queue adapters, worker processing, Playwright capture, FFmpeg encoding, Docker packaging, deployment docs, and API/E2E tests.

The in-memory test path is covered and works, but the Redis/Railway production path has a blocking status/artifact persistence issue and deployment shape mismatch.

## Findings

### CR-01: Redis worker completes jobs without persisting artifact metadata

**Severity:** Critical  
**Files:** `render-api/src/queue.ts`, `render-api/src/worker.ts`, `render-api/src/jobs/renderJob.ts`, `render-api/src/server.ts`

In production Redis mode, `worker.ts` creates a `BullRenderQueue` and passes it into `processRenderJob()` (`render-api/src/worker.ts:16-19`). The render pipeline relies on optional queue methods to store progress, failure, and artifact metadata (`render-api/src/jobs/renderJob.ts:23`, `render-api/src/jobs/renderJob.ts:31`, `render-api/src/jobs/renderJob.ts:43-45`, `render-api/src/jobs/renderJob.ts:48`), but `BullRenderQueue` only implements `addRenderJob`, `getStatus`, and `close` (`render-api/src/queue.ts:79-118`).

That means a Redis-backed worker can render the file, but never calls `job.updateProgress()` and never stores the artifact in the BullMQ return value. `getStatus()` then reads `job.returnvalue?.artifact` (`render-api/src/queue.ts:103-110`), which remains undefined because `processRenderJob()` returns `void`. The API marks the job as completed but `/download/:id` rejects it as incomplete because it requires `status.artifact` (`render-api/src/server.ts:56-65`).

**Impact:** Railway/Redis renders become non-downloadable even when FFmpeg succeeds. Local E2E misses this because it uses `MemoryRenderQueue` (`render-api/tests/e2e/render-api.e2e.test.ts:17-30`).

**Recommended fix:** Make the BullMQ processor return the artifact object, or add Bull-backed `updateProgress`, `complete`, and `fail` methods that operate on the current job. Add an integration test that exercises `BullRenderQueue` with Redis/testcontainers or an isolated Redis service.

### WR-01: User-controlled webhook URL enables server-side request forgery

**Severity:** Warning  
**Files:** `render-api/src/schema.ts`, `render-api/src/jobs/renderJob.ts`

`webhookUrl` accepts any syntactically valid URL (`render-api/src/schema.ts:63`). After rendering, the server posts to that URL directly (`render-api/src/jobs/renderJob.ts:56-66`) without restricting protocol, hostname, private IP ranges, localhost, metadata endpoints, or an allowlist.

**Impact:** If this API is public or reachable by untrusted users, a caller can make the server initiate outbound requests to internal Railway/network addresses or cloud metadata endpoints. The timeout limits duration but does not prevent network probing.

**Recommended fix:** Restrict webhooks to `https:` and either require a configured host allowlist or reject private/reserved IP ranges after DNS resolution. Consider disabling webhooks by default until tenant authentication and allowlisting exist.

### WR-02: Default Railway Docker command starts only the API while default config queues to Redis

**Severity:** Warning  
**Files:** `render-api/Dockerfile`, `render-api/src/config.ts`, `render-api/README.md`

Production defaults to Redis mode when `NODE_ENV !== test` (`render-api/src/config.ts:7`), and the Docker image starts only `npm run start --workspace render-api` (`render-api/Dockerfile:23`). `startServer()` enqueues jobs but does not process them unless `processJob` is injected, which only happens in tests (`render-api/src/server.ts:71-78`; test path at `render-api/tests/e2e/render-api.e2e.test.ts:26-30`).

The README says "For v1, one service can host the API" (`render-api/README.md:118-120`), but the Docker CMD does not start the worker. A single Railway service with the documented default Redis setup will accept `/render`, leave jobs queued forever, and never produce artifacts.

**Impact:** Following the deployment docs can produce a healthy API that never renders jobs.

**Recommended fix:** Either document and configure two Railway services explicitly (API command and worker command), or provide a production entrypoint that starts both API and worker in one container for v1. Add a deployment smoke test that posts `/render` against the Docker image in Redis mode and verifies completion/download.

## Positive Notes

- Request size and render limits are enforced before enqueueing.
- FFmpeg arguments are passed as an array to `spawn`, avoiding shell interpolation.
- Job output paths validate job IDs and prevent path traversal.
- The in-memory queue path has useful API and E2E coverage.

## Recommended Next Steps

1. Fix `CR-01` before deploying to Railway.
2. Decide whether Railway v1 uses one service or separate API/worker services, then fix `WR-02`.
3. Lock down webhook destinations before exposing the API outside trusted users.
