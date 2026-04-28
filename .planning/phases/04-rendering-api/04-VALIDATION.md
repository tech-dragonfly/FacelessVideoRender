---
nyquist_compliant: true
phase: 4
phase_slug: rendering-api
date: 2026-04-28
---

# Phase 4: Rendering API - Validation Strategy

## Test Infrastructure

| Type | Framework | Config File | Run Command |
|------|-----------|-------------|-------------|
| Unit | Node test runner | `render-api/package.json` | `npm run test --workspace render-api` |
| API | Fetch-based integration tests | `render-api/tests/api/*.test.ts` | `npm run test:api --workspace render-api` |
| Render smoke | Node test runner + Playwright | `render-api/tests/render-smoke.test.ts` | `npm run test:render --workspace render-api` |
| End-to-end | Node test runner + Playwright + FFmpeg | `render-api/tests/e2e/render-api.e2e.test.ts` | `npm run test:e2e --workspace render-api` |
| Docker | Docker build/run smoke | `render-api/Dockerfile`, `render-api/scripts/smoke-docker.mjs` | `docker build -t faceless-render-api:local -f render-api/Dockerfile .` and `docker run --rm faceless-render-api:local npm run smoke:docker --workspace render-api` |

## Requirement Validation Map

| Requirement ID | Description | Validation Status | Test File |
|----------------|-------------|-------------------|-----------|
| REND-01 | POST /render accepts template JSON + media bindings | COVERED | `render-api/tests/api/render.test.ts` validates accepted requests and malformed request rejection. |
| REND-02 | Async job queue returns job ID immediately | COVERED | `render-api/tests/api/render.test.ts` verifies `202`, job ID, and status URL response. |
| REND-03 | GET /status/:id returns render progress | COVERED | `render-api/tests/api/status.test.ts` verifies queued status and unknown job handling. |
| REND-04 | GET /download/:id returns completed MP4 | COVERED | `render-api/tests/api/download.test.ts` verifies completed artifact download; `render-api/tests/e2e/render-api.e2e.test.ts` verifies generated artifact download. |
| REND-05 | Browser frame rendering produces deterministic non-empty frames | COVERED | `render-api/tests/render-smoke.test.ts` verifies non-empty PNG frames; `render-api/tests/renderer.test.ts` verifies generated document dimensions and visible elements. |
| REND-06 | FFmpeg encoding with quality settings | COVERED | `render-api/tests/encoder/ffmpeg.test.ts` verifies MP4 command args, quality flags, audio mixing, and shell-free argument arrays. |
| REND-07 | Webhook callback on completion | COVERED | `render-api/tests/api/webhook.test.ts` verifies webhook payload delivery and rejects insecure localhost by default. |
| REND-08 | Multiple output formats MP4/WebM | COVERED | `render-api/tests/encoder/ffmpeg.test.ts` verifies MP4 and WebM encoding argument construction. |

## Security Regression Coverage

| Threat | Validation Status | Test File |
|--------|-------------------|-----------|
| T-04-01 path traversal/download isolation | COVERED | `render-api/tests/storage.test.ts` |
| T-04-02 CSS/network SSRF through render document | COVERED | `render-api/tests/api/render.test.ts`, `render-api/tests/renderer.test.ts`, plus Playwright network abort in `render-api/src/renderer/captureFrames.ts` |
| T-04-05 FFmpeg command injection | COVERED | `render-api/tests/encoder/ffmpeg.test.ts` |
| T-04-07 insecure webhook callback targets | COVERED | `render-api/tests/api/webhook.test.ts` |

## UAT Regression Coverage

| UAT Finding | Validation Status | Test File |
|-------------|-------------------|-----------|
| Runtime scripts pointed at non-existent `dist/*.js` entrypoints while TypeScript emits `dist/src/*.js` | COVERED | `render-api/tests/package-scripts.test.ts` verifies `start`, `start:all`, and `worker` scripts point at built entrypoints and direct entrypoint detection handles resolved Windows paths. |

## Manual Verification

- Render a 1-2 second sample from an exported Phase 3 JSON file.
- Confirm the output file opens locally and has expected resolution/fps.
- Confirm bad JSON and unsafe CSS values return 400 without queueing a job.
- Confirm Docker image starts and `/health` returns OK.

## Non-Negotiable Gates

- Do not mark Phase 4 complete unless at least one end-to-end render creates an actual video artifact.
- Do not expose arbitrary file download paths.
- Do not proceed to Railway deployment without a Docker smoke test for Chromium and FFmpeg.

## Validation Audit 2026-04-28

| Metric | Count |
|--------|-------|
| Requirements audited | 8 |
| Covered | 8 |
| Partial | 0 |
| Missing | 0 |
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

## Verification Run 2026-04-28

| Command | Result |
|---------|--------|
| `npm run test --workspace render-api` | Passed, 20/20 tests before UAT runtime script fix; passed, 24/24 tests after fix |
| `npm run test:api --workspace render-api` | Passed, 8/8 tests |
| `npm run test:render --workspace render-api` | Passed, 1/1 test |
| `npm run test:e2e --workspace render-api` | Passed, 1/1 test |

Note: one parallel validation attempt of `test:render` failed with `EPERM` while another TypeScript build was writing `render-api/dist`; rerunning the command by itself passed.
