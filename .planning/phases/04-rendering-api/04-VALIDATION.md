---
nyquist_compliant: true
phase: 4
phase_slug: rendering-api
date: 2026-04-27
---

# Phase 4: Rendering API - Validation Strategy

## Test Infrastructure

| Type | Framework | Config File | Run Command |
|------|-----------|-------------|-------------|
| Unit | Vitest or Node test runner | `render-api/vitest.config.ts` or `render-api/package.json` | `npm run test --workspace render-api` |
| API | Supertest or fetch-based integration tests | `render-api/tests/*.test.ts` | `npm run test:api --workspace render-api` |
| Integration | Node script + local Redis/FFmpeg/Playwright | `render-api/tests/render-smoke.test.ts` | `npm run test:render --workspace render-api` |
| Docker | Docker build/run smoke | `render-api/Dockerfile` | `docker build -f render-api/Dockerfile .` |

## Requirement Validation Map

| Requirement ID | Description | Validation Status | Test File |
|----------------|-------------|-------------------|-----------|
| REND-01 | POST /render accepts template JSON + media URLs | REQUIRED | `render-api/tests/api/render.test.ts` |
| REND-02 | Async job queue returns job ID immediately | REQUIRED | `render-api/tests/api/render.test.ts` |
| REND-03 | GET /status/:id returns render progress | REQUIRED | `render-api/tests/api/status.test.ts` |
| REND-04 | GET /download/:id returns completed MP4 | REQUIRED | `render-api/tests/api/download.test.ts` |
| REND-05 | Canvas-based frame rendering matches editor preview | REQUIRED | `render-api/tests/render-smoke.test.ts` |
| REND-06 | FFmpeg encoding with quality settings | REQUIRED | `render-api/tests/encoder/ffmpeg.test.ts` |
| REND-07 | Webhook callback on completion | REQUIRED | `render-api/tests/api/webhook.test.ts` |
| REND-08 | Multiple output formats MP4/WebM | REQUIRED | `render-api/tests/encoder/ffmpeg.test.ts` |

## Manual Verification

- Render a 1-2 second sample from an exported Phase 3 JSON file.
- Confirm the output file opens locally and has expected resolution/fps.
- Confirm bad JSON returns 400 without queueing a job.
- Confirm failed media URLs produce failed status with an error message.
- Confirm Docker image starts and `/health` returns OK.

## Non-Negotiable Gates

- Do not mark Phase 4 complete unless at least one end-to-end render creates an actual video artifact.
- Do not expose arbitrary file download paths.
- Do not proceed to Railway deployment without a Docker smoke test for Chromium and FFmpeg.
