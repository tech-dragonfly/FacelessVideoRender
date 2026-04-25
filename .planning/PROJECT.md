# FacelessTemplateEditor

## What This Is

A visual template editor and self-hosted video rendering system for creating repeatable, high-quality "faceless" video content. The editor provides a canvas + timeline interface to design video templates with placeholder elements (images, text, audio, logos), while the rendering API takes those templates plus real media assets and produces final MP4 videos — no external service dependencies.

## Core Value

Consistent, repeatable video quality through reusable templates — design once, render many times with different content.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Visual template editor with canvas (top) and multi-track timeline (bottom)
- [ ] Placeholder elements displayed as colored rectangles with element names on canvas
- [ ] Drag & drop positioning of elements on canvas
- [ ] Element types: images, text, audio, voiceover, logos
- [ ] Per-element properties: position (x,y), duration, scale, opacity, animations, transitions
- [ ] Text properties: font, color, size, entrance/exit animations, position
- [ ] Audio properties: volume, fade in/out
- [ ] Transitions between clips: dissolve, fade, wipe, slide — with configurable duration
- [ ] Multi-track timeline with visual track management
- [ ] Configurable video settings: any resolution, any aspect ratio (16:9, 9:16, etc.), FPS selection
- [ ] Save/load templates as local JSON files
- [ ] Import existing template or start from blank canvas
- [ ] Export proprietary JSON format optimized for the rendering pipeline
- [ ] Self-hosted rendering API: receives template JSON + media URLs → produces MP4
- [ ] Rendering engine shares same canvas/rendering logic as the editor preview
- [ ] Playwright headless browser for frame-by-frame capture at full quality
- [ ] FFmpeg for final video encoding (frames + audio → MP4)

### Out of Scope

- Shotstack integration — replaced by self-hosted rendering
- User authentication / multi-user — personal tool, single user
- Cloud storage for templates — local JSON files for now
- Real-time video preview playback in editor — static canvas preview is sufficient for v1
- Mobile app — web-only

## Context

The project serves a content creation pipeline: RSS feeds → LLM analysis → script segmentation → ElevenLabs voiceover → video rendering. Currently using Shotstack for rendering, which introduces per-render costs and API limitations. The goal is full control over the rendering pipeline with zero external dependencies.

Typical video structure: 5-10 second segments assembled into a final video, each with image/video background, text overlays, and a continuous voiceover track. Templates define the visual layout, transitions, and timing — content changes, structure stays the same.

The user has experience with Railway (backend services) and Vercel (frontend hosting), with existing infrastructure on both platforms.

## Constraints

- **Hosting**: Vercel for editor frontend, Railway for rendering API backend
- **Rendering**: Must support Playwright + FFmpeg in Docker container (Railway)
- **Format**: Proprietary JSON template format — not tied to any external API schema
- **Quality**: Browser-rendered frames must match editor preview exactly (WYSIWYG)
- **Performance**: Rendering API must handle videos up to ~2-3 minutes without timeout issues

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Self-hosted rendering over Shotstack | Zero per-render cost, full control, no API limitations | — Pending |
| Canvas/CSS + Playwright rendering | Best text/animation quality, same code for preview and render | — Pending |
| Proprietary JSON format | Not constrained by Shotstack schema, optimized for our pipeline | — Pending |
| Vercel + Railway split | Frontend static hosting on Vercel, heavy rendering workload on Railway | — Pending |
| Local JSON file storage | Simplicity for single-user tool, no database needed for v1 | — Pending |

---
*Last updated: 2026-04-25 after initialization*
