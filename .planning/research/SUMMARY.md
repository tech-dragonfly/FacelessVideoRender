# Research Summary: FacelessTemplateEditor

## Recommended Stack

**Frontend (Vercel):** Next.js 15 + Fabric.js 6 (canvas) + Zustand (state) + custom timeline with @use-gesture
**Backend (Railway):** Node.js/Express + Playwright + FFmpeg + BullMQ in Docker

**Key decision:** Fabric.js over Konva.js for canvas — richer object model, better drag/drop/transform support. Custom timeline over libraries for full UX control.

## Table Stakes Features

1. **Canvas** — Colored rectangle placeholders, drag/drop positioning, selection, resize, zoom
2. **Timeline** — Multi-track, drag to move/resize clips, time ruler, playhead, zoom
3. **Properties** — Position, duration, scale, opacity, fonts, colors, animations per element type
4. **Template I/O** — Create new / import JSON / export JSON / save locally
5. **JSON Export** — Complete template serialization with all properties and metadata
6. **Rendering API** — POST template + media → async job → MP4 download

## Critical Watch-Outs

| Priority | Pitfall | Mitigation |
|----------|---------|------------|
| 🔴 | Canvas ↔ State infinite sync loops | Source-of-truth flag, debounce during interactions |
| 🔴 | Preview ≠ Render output mismatch | Shared rendering module from day 1 |
| 🟡 | Frame capture OOM on long videos | Pipe directly to FFmpeg, never hold >1 frame |
| 🟡 | Timeline performance with many clips | Virtualization + CSS transforms for drag |
| 🟡 | Railway render timeouts | Async job queue (BullMQ), not sync API calls |
| 🟢 | Template JSON schema versioning | Version field + migration functions from v1 |

## Architecture Summary

Two-system split:
1. **Editor** = Canvas + Timeline + Properties + State → JSON
2. **Renderer** = JSON + Media → Playwright frames → FFmpeg → MP4

Connected by a shared rendering module that draws the same content in both contexts. The editor shows a static preview; the renderer captures every frame for video encoding.

**Build order:** State → Canvas → Timeline → Properties → JSON Export → Template I/O → Rendering API

## Key Insight

The biggest architectural risk is divergence between editor preview and server rendering. This must be addressed from the very first phase by extracting canvas rendering logic into a framework-agnostic module that both the editor and the Playwright renderer consume identically.

---
*Synthesized: 2026-04-25*
