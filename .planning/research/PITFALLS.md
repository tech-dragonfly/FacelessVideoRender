# Pitfalls Research: FacelessTemplateEditor

## Critical Pitfalls

### 1. Canvas ↔ State Sync Loops

**Risk:** ⭐⭐⭐⭐⭐ Critical

**Problem:** Fabric.js has its own internal state for object positions/sizes. When you sync this bidirectionally with Zustand, you easily create infinite update loops: canvas change → state update → canvas re-render → canvas change → ...

**Warning signs:** UI freezing, infinite re-renders, elements snapping back to previous positions.

**Prevention:**
- Use a "source of truth" flag: when the user drags on canvas, suppress state-to-canvas sync
- Debounce state updates during continuous drag operations
- Only sync to canvas on explicit state changes (not during canvas interactions)

**Phase:** Phase 1 (Canvas + State integration)

---

### 2. Timeline Performance with Many Clips

**Risk:** ⭐⭐⭐⭐ High

**Problem:** A custom timeline that re-renders on every pixel of a drag operation will become sluggish with 20+ clips. DOM-based clip rendering compounds this.

**Warning signs:** Janky drag operations, delayed visual feedback, high CPU during interactions.

**Prevention:**
- Use `@tanstack/react-virtual` to only render visible clips
- Use CSS transforms (not DOM position changes) for drag preview
- Throttle state updates during drag — only commit on drop
- Consider canvas-based timeline rendering for maximum performance

**Phase:** Phase 2 (Timeline)

---

### 3. Playwright Frame Capture Memory Leaks

**Risk:** ⭐⭐⭐⭐ High

**Problem:** Capturing thousands of frames (30fps × 120 seconds = 3600 frames) can consume massive memory if buffers aren't properly released. Each 1080p RGBA frame is ~8MB.

**Warning signs:** Worker process killed by OOM, Railway container crashes, rendering fails silently at ~60% progress.

**Prevention:**
- Pipe frames directly to FFmpeg stdin — never hold more than 1-2 frames in memory
- Use `page.evaluate` to extract raw pixel data, don't use screenshot API (too slow, too much overhead)
- Explicitly null references after piping each frame
- Set `--max-old-space-size` for Node.js worker process
- Implement progress tracking to detect stalls

**Phase:** Phase 4 (Rendering API)

---

### 4. Rendering ≠ Preview Inconsistency

**Risk:** ⭐⭐⭐⭐ High

**Problem:** The editor canvas preview uses Fabric.js for rendering, but the server-side renderer uses Playwright loading the same logic. If the rendering code diverges, the output won't match the preview.

**Warning signs:** Fonts look different, positions shifted, colors off, animations missing.

**Prevention:**
- **Share the exact same rendering code** between editor preview and server renderer
- Extract canvas rendering into a standalone module (no React dependencies)
- Test rendering output against known templates with pixel-level comparison
- Use the same font loading mechanism (Google Fonts) in both contexts

**Phase:** All phases — architectural decision from day 1

---

### 5. FFmpeg Audio/Video Sync

**Risk:** ⭐⭐⭐ Medium

**Problem:** When piping frames to FFmpeg and separately adding audio tracks, the audio and video can drift out of sync, especially with variable-duration clips.

**Warning signs:** Voiceover doesn't match what's on screen, audio cuts early or extends beyond video.

**Prevention:**
- Use exact frame count: `totalFrames = Math.ceil(duration * fps)`
- Set `-r {fps}` on both input and output in FFmpeg
- Use `-shortest` flag if audio and video have slightly different durations
- Test with known-length audio files (e.g., exactly 60.0 seconds)

**Phase:** Phase 4 (Rendering API)

---

### 6. Railway Container Timeout

**Risk:** ⭐⭐⭐ Medium

**Problem:** Rendering a 2-minute video at 30fps could take 5-15 minutes depending on complexity. Railway has request timeout limits.

**Warning signs:** API returns 502/504, render jobs killed mid-process.

**Prevention:**
- Use async job queue pattern: POST /render returns job ID immediately, render happens in background
- BullMQ + Redis for job management
- Separate worker process (not in the API request handler)
- Return render status via polling endpoint: GET /status/:jobId

**Phase:** Phase 4 (Rendering API)

---

### 7. Template JSON Schema Evolution

**Risk:** ⭐⭐⭐ Medium

**Problem:** As you add features (new element types, new properties, new animation types), old saved templates may become incompatible with the new editor version.

**Warning signs:** Old templates crash on load, missing properties cause rendering errors.

**Prevention:**
- Include a `version` field in every template JSON from day 1
- Write migration functions: `migrateV1toV2(template)`
- Always provide defaults for new properties (backward compatible)
- Validate template JSON on load with schema validation (Zod)

**Phase:** Phase 1 (JSON format definition)

---

### 8. Fabric.js Object Serialization

**Risk:** ⭐⭐ Low-Medium

**Problem:** Fabric.js has its own `toJSON()` / `loadFromJSON()` but it may not capture all custom properties you add to objects.

**Warning signs:** Custom properties lost on save/load, elements lose their configuration.

**Prevention:**
- Don't rely on Fabric's serialization for your template JSON
- Keep your own data model (Zustand state) as the serialization source
- Fabric objects are only the visual representation — state is the truth
- Reconstruct Fabric objects from state on load

**Phase:** Phase 1 (State architecture)

---

## Summary Priority Matrix

| Pitfall | Impact | Likelihood | Phase to Address |
|---------|--------|-----------|-----------------|
| Canvas ↔ State sync loops | Critical | Very High | Phase 1 |
| Rendering ≠ Preview mismatch | Critical | High | Architecture (day 1) |
| Timeline performance | High | Medium | Phase 2 |
| Frame capture memory | High | High | Phase 4 |
| Audio/video sync | Medium | Medium | Phase 4 |
| Container timeout | Medium | High | Phase 4 |
| JSON schema evolution | Medium | Certain | Phase 1 |
| Fabric serialization | Low | Medium | Phase 1 |

---
*Researched: 2026-04-25*
