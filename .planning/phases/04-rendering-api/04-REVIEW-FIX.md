---
phase: 4
phase_name: Rendering API
status: all_fixed
fix_scope: critical_warning
findings_in_scope: 3
fixed: 3
skipped: 0
iteration: 1
created: 2026-04-28
fix_commits:
  - 2ebe077 fix(04): resolve render API review findings
---

# Code Review Fix: Phase 4 - Rendering API

## Summary

Applied fixes for all Critical and Warning findings from `04-REVIEW.md`.

## Fixes Applied

### CR-01: Redis worker completes jobs without persisting artifact metadata

**Status:** Fixed

- Changed `processRenderJob()` to return the completed render artifact.
- Updated the BullMQ worker processor to return `{ artifact }`, allowing `BullRenderQueue.getStatus()` to expose artifact metadata from `job.returnvalue`.
- Wired BullMQ progress updates through `job.updateProgress()` while preserving the in-memory queue path.
- Relaxed `createApp()`'s injected `processJob` return type so tests and inline processing can return artifact metadata.

### WR-01: User-controlled webhook URL enables server-side request forgery

**Status:** Fixed

- Added webhook URL validation before outbound fetch.
- Default behavior now requires `https:`.
- Localhost and private/reserved network targets are rejected by default after hostname checks and DNS lookup.
- Added a test proving insecure localhost webhook URLs are rejected by default.
- Kept an explicit test-only escape hatch for local webhook server tests.

### WR-02: Default Railway Docker command starts only the API while default config queues to Redis

**Status:** Fixed

- Added `start:all` script and `src/startAll.ts` to run API and worker together for the v1 Railway shape.
- Updated Docker `CMD` to run `npm run start:all --workspace render-api`.
- Updated README deployment docs to describe the default single-service API+worker mode and the optional split API/worker commands for higher throughput.

## Verification

- `npm run test --workspace render-api` - passed, 18/18 tests
- `npm run test:e2e --workspace render-api` - passed
- `docker build -t faceless-render-api:local -f render-api/Dockerfile .` - passed
- `docker run --rm faceless-render-api:local npm run smoke:docker --workspace render-api` - passed

## Residual Notes

Docker `npm install` reports transitive npm audit vulnerabilities. They did not block the build and are separate from the reviewed Phase 4 findings, but should be audited before production exposure.
