---
phase: 4
phase_slug: rendering-api
status: complete
date: 2026-04-27
---

# Phase 4 Research: Rendering API

## Phase Goal

Build a self-hosted rendering service that accepts a template JSON plus media URLs, creates an asynchronous render job, captures video frames through a browser-rendered preview, encodes the output with FFmpeg, and runs on Railway with Docker.

## Source Context

- Phase 3 exports a proprietary JSON template validated with Zod.
- `src/lib/rendering/renderFrame.ts` is the current shared preview renderer and should remain the source of truth for WYSIWYG parity.
- Project decisions: self-hosted rendering over Shotstack, Playwright/CSS/canvas rendering, Railway backend, Vercel frontend.

## Technical Findings

### Playwright

- Playwright supports viewport/page rendering and screenshot capture through `page.screenshot`.
- The official Docker image includes browser binaries and system dependencies, but the Playwright package must still be installed in the project.
- Official guidance recommends pinning the Docker image to the same Playwright version used by the project; mismatches can make browser executables unavailable.
- Alpine is not suitable for Playwright browser builds because browser binaries require glibc, so use Debian/Ubuntu-based images.

References:
- https://playwright.dev/docs/screenshots
- https://playwright.dev/docs/docker
- https://playwright.dev/docs/browsers

### BullMQ / Redis

- BullMQ queues are backed by Redis and workers process jobs asynchronously.
- Workers can report progress via `job.updateProgress`, which maps cleanly to `GET /status/:id`.
- Failed jobs move to failed state and can be configured with retry attempts.

References:
- https://docs.bullmq.io/guide/queues
- https://docs.bullmq.io/guide/workers
- https://docs.bullmq.io/guide/jobs/retrying-job

### FFmpeg

- FFmpeg can combine generated frame sequences with audio into MP4/WebM outputs.
- Complex audio mixing should use filter graphs; `amix` supports combining multiple audio inputs with configurable duration and weights.
- The rendering plan should isolate FFmpeg command construction in a small module so paths, codecs, and filters are testable without running a full browser render.

References:
- https://ffmpeg.org/ffmpeg.html
- https://ffmpeg.org/ffmpeg-filters.html

### Railway

- Railway can deploy from a Dockerfile and runs long-lived services suitable for API/worker processes.
- Railway variables are exposed as environment variables at build/runtime and should hold `REDIS_URL`, output path config, API keys, and webhook secrets.
- Volumes are mounted at runtime, not build time. If rendered files need persistence across restarts, use a Railway volume and write under `RAILWAY_VOLUME_MOUNT_PATH`.
- Railway exposes configuration variables for Dockerfile path, healthcheck timeout, shared memory size, and volume paths. Browser rendering may need increased shared memory.

References:
- https://docs.railway.com/build-deploy
- https://docs.railway.com/variables
- https://docs.railway.com/deploy/volumes
- https://docs.railway.com/reference/variables

## Recommended Architecture

Create a separate backend package under `render-api/` so the existing Next.js editor can stay focused on the frontend and continue deploying independently to Vercel.

Core modules:
- `render-api/src/server.ts`: Express app, health endpoint, render/status/download routes.
- `render-api/src/schema.ts`: Zod request schemas and shared render job types.
- `render-api/src/queue.ts`: BullMQ queue, worker bootstrap, Redis connection.
- `render-api/src/jobs/renderJob.ts`: orchestrates validation, media binding, frame capture, encoding, artifact metadata, webhook callbacks.
- `render-api/src/renderer/captureFrames.ts`: Playwright browser lifecycle, deterministic viewport, frame-by-frame capture.
- `render-api/src/renderer/renderDocument.ts`: HTML generation or route payload that mounts shared renderer logic.
- `render-api/src/encoder/ffmpeg.ts`: FFmpeg command construction and execution.
- `render-api/src/storage/files.ts`: output directory, file naming, cleanup, download path resolution.

## Risk Notes

- WYSIWYG parity depends on sharing the template renderer. Do not duplicate layout math in the backend.
- Rendering every frame as PNG can be heavy. Start with correctness, cap max duration/resolution, and add cleanup.
- Async jobs need reliable status states: queued, active, completed, failed.
- Download endpoints must guard against path traversal and only serve files from the render output directory.
- Webhook callbacks must have timeout/retry behavior and should not flip a completed job to failed if only webhook delivery fails.

## Validation Architecture

Phase 4 should be verified with:
- Unit tests for schema validation and FFmpeg command construction.
- API tests for `/render`, `/status/:id`, `/download/:id`, and bad request cases.
- A local integration test with a tiny template and short duration that produces an MP4.
- Docker smoke test that verifies Playwright can launch Chromium and FFmpeg is available.
- Manual Railway deployment checklist for environment variables, Redis, volume/output path, and healthcheck.
