---
phase: 4
slug: rendering-api
status: verified
threats_open: 0
asvs_level: 1
created: 2026-04-28
---

# Phase 4 - Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Client to Render API | External callers submit template JSON, media bindings, output options, and optional webhook URLs. | Untrusted JSON, URLs, render configuration |
| Render API to Queue | Validated render requests are queued for asynchronous processing. | Template payloads, job IDs, progress and result metadata |
| Worker to Browser/FFmpeg | Worker renders frames with Playwright and encodes artifacts with FFmpeg. | HTML/CSS generated from template fields, filesystem paths, frame images, video artifacts |
| Worker to Network | Worker can send completion callbacks to webhook URLs. | Outbound HTTPS request with job state and download URL |
| API to Filesystem | Completed jobs expose artifacts through `/download/:id`. | Artifact paths and video bytes |
| Deployment to Runtime Secrets | Railway/Docker runtime receives Redis and storage configuration from environment variables. | Redis credentials, output volume paths, process mode |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-04-01 | Tampering | Download/output path resolution | mitigate | Server-generated job IDs plus `assertSafeJobId`, `resolveJobOutputPath`, `resolveJobTempDir`; path traversal test coverage in `render-api/tests/storage.test.ts`. | closed |
| T-04-02 | Server-Side Request Forgery | Media bindings and generated render document | mitigate | `backgroundColor` and element `color` are restricted to safe CSS color formats by request validation and render-time assertions; Playwright frame capture aborts all network requests as a runtime backstop. Covered by CSS `url(...)` rejection tests. | closed |
| T-04-03 | Denial of Service | Render API request size, duration, resolution, fps | mitigate | Express JSON body limit is `2mb`; `validateRenderLimits` enforces `RENDER_MAX_DURATION_MS`, width, height, and fps before queue insertion. | closed |
| T-04-04 | Information Disclosure | Status and failure responses | mitigate | Queue failures are sanitized through `sanitizeError`; status returns normalized states and progress; failed job reasons have path-like segments redacted and are capped at 500 characters. | closed |
| T-04-05 | Elevation of Privilege | FFmpeg execution | mitigate | FFmpeg uses `spawn('ffmpeg', args)` with argument arrays from `buildFfmpegArgs`; command construction is unit tested. | closed |
| T-04-06 | Information Disclosure | Temporary frame files | mitigate | Worker creates per-job temp directories via safe job ID resolution and removes them in `finally` with recursive forced cleanup. | closed |
| T-04-07 | Denial of Service / SSRF | Completion webhooks | mitigate | `sendRenderWebhook` uses `AbortController` timeout; `assertSafeWebhookUrl` requires HTTPS, rejects localhost, and rejects private or reserved DNS results. | closed |
| T-04-08 | Information Disclosure | Repository and deployment configuration | mitigate | `.env.example` contains sample values only; README documents runtime env vars and Railway setup without real secrets. | closed |
| T-04-09 | Availability | Docker browser/runtime packaging | mitigate | Dockerfile pins the Playwright base image to the installed package version, installs FFmpeg, builds the workspace, and includes a smoke script for FFmpeg and Chromium. | closed |
| T-04-10 | Availability | API/worker deployment mode | mitigate | Docker command starts API and worker together via `start:all`; README documents single-process and split API/worker Railway modes. | closed |

*Status: open or closed*
*Disposition: mitigate (implementation required), accept (documented risk), or transfer (third-party)*

---

## Open Threats

No open threats.

---

## Accepted Risks Log

No accepted risks.

---

## Evidence

| Control | Evidence |
|---------|----------|
| Request validation | `RenderRequestSchema` validates request shape; malformed requests return `400`. |
| Resource limits | `validateRenderLimits` rejects duration, width, height, and fps above configured caps. |
| Path safety | `resolveJobOutputPath` and `resolveJobTempDir` reject unsafe job IDs and verify resolved paths stay inside configured roots. |
| Status sanitization | `sanitizeError` redacts path-like segments and truncates failure text before status exposure. |
| FFmpeg safety | `encodeVideo` calls `spawn` with generated argument arrays, never shell-concatenated commands. |
| Temp cleanup | `processRenderJob` removes the per-job temp directory in `finally`. |
| Webhook controls | `assertSafeWebhookUrl` rejects non-HTTPS, localhost, private, link-local, loopback, and reserved addresses; webhook fetches are timeout-bound. |
| CSS/network SSRF control | `isSafeCssColor` restricts render style fields to safe color values; `renderTemplateDocument` asserts those constraints at render time; `captureFrames` aborts Playwright network requests. |
| Deployment hygiene | Dockerfile uses a pinned Playwright runtime image and installs FFmpeg; README and `.env.example` document configuration with placeholders only. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-04-28 | 10 | 9 | 1 | Codex |
| 2026-04-28 | 10 | 10 | 0 | Codex |

---

## Verification Run

- `npm run test --workspace render-api` - passed, 18/18 tests before T-04-02 fix.
- `npm run test --workspace render-api` - passed, 20/20 tests after T-04-02 fix.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-04-28
