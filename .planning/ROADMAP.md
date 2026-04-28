# Roadmap: FacelessTemplateEditor

## Overview

From zero to a complete template editor + self-hosted rendering pipeline. The original foundation delivered editor, timeline, template I/O, and rendering API capability; Phase 5 is a corrective rebuild of the editor experience so the frontend matches the expected Shotstack-like workflow and visual quality.

## Phases

- [ ] **Phase 1: Editor Foundation** - Project setup, state architecture, canvas with Fabric.js, and basic element management
- [ ] **Phase 2: Timeline & Properties** - Multi-track timeline, properties panel, animations/transitions, undo/redo
- [ ] **Phase 3: Template I/O & JSON Export** - Save/load templates, JSON export engine, template library
- [x] **Phase 4: Rendering API** - Playwright + FFmpeg rendering pipeline, job queue, Docker deployment on Railway
- [ ] **Phase 5: Shotstack-like Editor Rebuild** - Replace the current editor UI with a polished Shotstack-style canvas, toolbars, properties, and multi-track timeline supporting multiple clips per track

## Phase Details

### Phase 1: Editor Foundation
**Goal**: Working canvas editor with placeholder elements that can be positioned, selected, and configured — plus the shared rendering module that ensures preview/render consistency.
**Depends on**: Nothing (first phase)
**Requirements**: CANV-01, CANV-02, CANV-03, CANV-04, CANV-05, CANV-06, CANV-09, TMPL-01, TMPL-04
**Success Criteria** (what must be TRUE):
  1. User opens the app and sees a canvas sized to the configured resolution
  2. User can add placeholder elements (image, text, audio, logo) that appear as colored rectangles with labels
  3. User can drag elements on canvas to reposition them
  4. User can select elements and resize them via handles
  5. User can configure template settings (name, resolution, FPS, background color)
**Plans**: 3 plans

Plans:
- [ ] 01-01: Next.js project scaffolding, Zustand state store, editor layout shell
- [ ] 01-02: Fabric.js canvas integration, placeholder rendering, drag/drop/select/resize
- [ ] 01-03: Shared rendering module extraction, template settings panel, element z-order

### Phase 2: Timeline & Properties
**Goal**: Full timeline editing with multi-track support, a properties panel for detailed element configuration, and animation/transition capabilities.
**Depends on**: Phase 1
**Requirements**: TIME-01, TIME-02, TIME-03, TIME-04, TIME-05, TIME-06, TIME-07, TIME-08, TIME-09, TIME-10, TIME-11, TIME-12, TIME-13, CANV-07, CANV-08, PROP-01, PROP-02, PROP-03, PROP-04, PROP-05, PROP-06, PROP-07, PROP-08, PROP-09, PROP-10, PROP-11, PROP-12
**Success Criteria** (what must be TRUE):
  1. User sees a multi-track timeline below the canvas with clips as horizontal blocks
  2. User can drag clips to move them in time and drag edges to resize duration
  3. User can add/remove tracks and manage track order, locking, and visibility
  4. Selecting an element shows its properties in a side panel with editable fields
  5. User can assign entrance/exit animations and transitions between clips
  6. User can undo/redo any operation
**Plans**: 3 plans

Plans:
- [ ] 02-01: Custom timeline component — tracks, clips, drag/resize, time ruler, playhead, zoom
- [ ] 02-02: Properties panel — per-type property editors, canvas↔timeline↔panel sync
- [ ] 02-03: Animations, transitions, easing curves, snap-to, multi-select, undo/redo, copy/paste

### Phase 3: Template I/O & JSON Export
**Goal**: Complete template persistence and export — users can save, load, duplicate templates, preview JSON output, and manage a template library.
**Depends on**: Phase 2
**Requirements**: TMPL-02, TMPL-03, TMPL-05, TMPL-06, TMPL-07, JSON-01, JSON-02, JSON-03, JSON-04, JSON-05, JSON-06
**Success Criteria** (what must be TRUE):
  1. User can save the current template as a local JSON file
  2. User can load an existing template JSON and see it fully restored on canvas + timeline
  3. User can browse a template library, duplicate templates, and see thumbnail previews
  4. User can view the raw JSON output in a preview panel
  5. Exported JSON includes complete template data with versioned schema and placeholder references
**Plans**: 2 plans

Plans:
- [ ] 03-01: JSON serialization engine, schema definition (versioned), import/export with File System API
- [ ] 03-02: Template library UI, duplicate, thumbnails, JSON preview panel, clipboard copy, validation

### Phase 4: Rendering API
**Goal**: Self-hosted video rendering service that takes a template JSON + media URLs and produces an MP4 — deployed on Railway with Docker.
**Depends on**: Phase 3
**Requirements**: REND-01, REND-02, REND-03, REND-04, REND-05, REND-06, REND-07, REND-08
**Success Criteria** (what must be TRUE):
  1. POST /render with template JSON + media URLs creates a render job and returns a job ID
  2. GET /status/:id shows render progress percentage
  3. Rendered video matches the editor preview exactly (same positions, sizes, animations)
  4. GET /download/:id returns the completed MP4 file
  5. Service runs on Railway in a Docker container with Playwright + FFmpeg
**Plans**: 3 plans

Plans:
- [ ] 04-01: Express API, BullMQ job queue, Playwright frame-capture pipeline
- [ ] 04-02: FFmpeg encoding, audio mixing, configurable quality/format, webhook callbacks
- [ ] 04-03: Docker container setup, Railway deployment, end-to-end integration test

### Phase 5: Shotstack-like Editor Rebuild
**Goal**: Replace the current frontend editor with a polished Shotstack-style editing workspace: large centered canvas, compact vertical toolbars, playback controls, and a real multi-track timeline where users can add tracks of any media type and place multiple clips/items inside each track.
**Depends on**: Phase 3, Phase 4
**Requirements**: UI-REBUILD-01, UI-REBUILD-02, UI-REBUILD-03, UI-REBUILD-04, UI-REBUILD-05, UI-REBUILD-06, UI-REBUILD-07, UI-REBUILD-08
**Success Criteria** (what must be TRUE):
  1. Editor first screen visually resembles the provided Shotstack reference: top project bar, centered canvas, left insert toolbar, right settings toolbar, transport controls, and timeline below.
  2. User can add tracks of different categories: video, audio, text, image, shape, and other future media types.
  3. Each track can contain multiple clips/items of its category, not just one element per track.
  4. Clips render as draggable/resizable timeline blocks with clear type-specific colors, labels, start time, and duration.
  5. Selecting a clip or canvas element exposes relevant properties without cluttering the main workspace.
  6. The UI feels production-grade: restrained colors, compact spacing, predictable controls, and no placeholder-looking crude layout.
  7. Template JSON export/import remains compatible with the rendering API pipeline.
  8. The existing inadequate editor surface is replaced or heavily refactored; no “demo toy” UI remains in the primary workflow.
**Plans**: Not planned yet

Plans:
- [ ] 05-01: UI specification and Shotstack-like editor layout contract
- [ ] 05-02: Editor data model update for multi-track, multi-clip timelines
- [ ] 05-03: Canvas, toolbar, properties, and transport rebuild
- [ ] 05-04: Timeline rebuild with track creation and multi-clip editing
- [ ] 05-05: Template I/O/render API integration and UAT polish pass

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Editor Foundation | 3/3 | Done | 2026-04-25 |
| 2. Timeline & Properties | 3/3 | Done | 2026-05-15 |
| 3. Template I/O & JSON Export | 2/2 | Done | 2026-04-27 |
| 4. Rendering API | 3/3 | Done | 2026-04-27 |
| 5. Shotstack-like Editor Rebuild | 0/5 | Not planned | — |
