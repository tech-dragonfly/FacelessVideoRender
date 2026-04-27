# Requirements: FacelessTemplateEditor

**Defined:** 2026-04-25
**Core Value:** Consistent, repeatable video quality through reusable templates — design once, render many times with different content.

## v1 Requirements

### Canvas

- [ ] **CANV-01**: Canvas displays placeholder elements as colored rectangles with element name labels
- [ ] **CANV-02**: User can drag & drop elements to position them on canvas
- [ ] **CANV-03**: User can select elements with visible resize handles
- [ ] **CANV-04**: Canvas size matches template resolution and aspect ratio
- [ ] **CANV-05**: User can zoom in/out on canvas
- [ ] **CANV-06**: Canvas shows alignment grid/guides
- [ ] **CANV-07**: Elements snap to grid and to other elements when dragging
- [ ] **CANV-08**: User can select multiple elements and perform group operations
- [ ] **CANV-09**: User can control element z-order (bring to front / send to back)

### Timeline

- [ ] **TIME-01**: Multi-track timeline with horizontal scroll
- [ ] **TIME-02**: Track types supported: video/image, text, audio, logo/overlay
- [ ] **TIME-03**: Clips displayed as horizontal blocks showing element name and duration
- [ ] **TIME-04**: User can drag clips to move them on the timeline
- [ ] **TIME-05**: User can drag clip edges to resize duration
- [ ] **TIME-06**: Time ruler displays seconds/frames markers
- [ ] **TIME-07**: Playhead indicator shows current position on timeline
- [ ] **TIME-08**: User can zoom in/out on timeline (time scale)
- [ ] **TIME-09**: Clips snap to edges of adjacent clips
- [ ] **TIME-10**: User can lock tracks to prevent accidental edits
- [ ] **TIME-11**: User can toggle track visibility
- [ ] **TIME-12**: User can copy/paste clips
- [ ] **TIME-13**: User can undo/redo operations with history

### Properties Panel

- [ ] **PROP-01**: Panel shows properties of selected element(s)
- [ ] **PROP-02**: Position (x, y) editable via numeric inputs and canvas drag
- [ ] **PROP-03**: Size (width, height) editable via numeric inputs and canvas resize
- [ ] **PROP-04**: Duration editable via numeric input and timeline resize
- [ ] **PROP-05**: Start time editable via numeric input and timeline drag
- [ ] **PROP-06**: Image elements: opacity, scale, rotation, Ken Burns effect, background color
- [ ] **PROP-07**: Text elements: font family, font size, font color, opacity, text shadow/stroke, background color
- [ ] **PROP-08**: Audio elements: volume, fade in duration, fade out duration
- [ ] **PROP-09**: Logo elements: opacity, scale, rotation
- [ ] **PROP-10**: Animation presets for entrance (fade, slide, zoom) and exit (fade, slide)
- [ ] **PROP-11**: Transition presets between clips (dissolve, wipe, slide, fade) with configurable duration
- [ ] **PROP-12**: Easing curve selection for animations

### Template Management

- [ ] **TMPL-01**: User can create a new blank template
- [ ] **TMPL-02**: User can import template from JSON file
- [ ] **TMPL-03**: User can export/save template as JSON file
- [ ] **TMPL-04**: Template settings: name, resolution (width/height), FPS, background color
- [ ] **TMPL-05**: Template library showing list of saved templates
- [ ] **TMPL-06**: User can duplicate a template
- [ ] **TMPL-07**: Template thumbnail preview in library

### JSON Output

- [ ] **JSON-01**: Export produces complete proprietary JSON with all tracks, clips, properties, transitions
- [ ] **JSON-02**: JSON includes template metadata (resolution, FPS, name, version)
- [ ] **JSON-03**: Placeholder references for dynamic content (images, audio, text values)
- [ ] **JSON-04**: JSON validation before export
- [ ] **JSON-05**: JSON preview panel (view raw output)
- [ ] **JSON-06**: Copy JSON to clipboard

### Rendering API

- [ ] **REND-01**: REST API endpoint POST /render accepts template JSON + media URLs
- [ ] **REND-02**: Async job queue — POST returns job ID immediately
- [ ] **REND-03**: Status endpoint GET /status/:id returns render progress
- [ ] **REND-04**: Download endpoint GET /download/:id returns completed MP4
- [ ] **REND-05**: Canvas-based frame rendering matches editor preview exactly (WYSIWYG)
- [ ] **REND-06**: FFmpeg encoding with configurable quality settings
- [ ] **REND-07**: Webhook callback on render completion
- [ ] **REND-08**: Support multiple output formats (MP4, WebM)

## v2 Requirements

### Advanced Editor

- **ADVN-01**: Real-time playback preview in editor
- **ADVN-02**: Audio waveform display on timeline
- **ADVN-03**: Keyframe-based animation editing
- **ADVN-04**: Custom animation path editor

### Cloud Integration

- **CLOD-01**: Template storage on Supabase
- **CLOD-02**: Template sharing via link
- **CLOD-03**: Rendered video cloud storage (R2/S3)

### Rendering Dashboard

- **DASH-01**: Render queue management dashboard
- **DASH-02**: Render history with status and downloads
- **DASH-03**: Batch rendering (multiple videos from one template)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Shotstack JSON format | Replaced by proprietary format optimized for self-hosted rendering |
| User authentication | Single-user personal tool |
| Multi-user collaboration | Single-user personal tool |
| Mobile app | Web-only, desktop browser interface |
| Real media preview in editor | Placeholders only — actual rendering is server-side |
| Electron desktop wrapper | Web deployment on Vercel is sufficient |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CANV-01 | Phase 1 | Pending |
| CANV-02 | Phase 1 | Pending |
| CANV-03 | Phase 1 | Pending |
| CANV-04 | Phase 1 | Pending |
| CANV-05 | Phase 1 | Pending |
| CANV-06 | Phase 1 | Pending |
| CANV-07 | Phase 2 | Pending |
| CANV-08 | Phase 2 | Pending |
| CANV-09 | Phase 1 | Pending |
| TIME-01 | Phase 2 | Pending |
| TIME-02 | Phase 2 | Pending |
| TIME-03 | Phase 2 | Pending |
| TIME-04 | Phase 2 | Pending |
| TIME-05 | Phase 2 | Pending |
| TIME-06 | Phase 2 | Pending |
| TIME-07 | Phase 2 | Pending |
| TIME-08 | Phase 2 | Pending |
| TIME-09 | Phase 2 | Pending |
| TIME-10 | Phase 2 | Pending |
| TIME-11 | Phase 2 | Pending |
| TIME-12 | Phase 2 | Pending |
| TIME-13 | Phase 2 | Pending |
| PROP-01 | Phase 2 | Pending |
| PROP-02 | Phase 2 | Pending |
| PROP-03 | Phase 2 | Pending |
| PROP-04 | Phase 2 | Pending |
| PROP-05 | Phase 2 | Pending |
| PROP-06 | Phase 2 | Pending |
| PROP-07 | Phase 2 | Pending |
| PROP-08 | Phase 2 | Pending |
| PROP-09 | Phase 2 | Pending |
| PROP-10 | Phase 2 | Pending |
| PROP-11 | Phase 2 | Pending |
| PROP-12 | Phase 2 | Pending |
| TMPL-01 | Phase 1 | Pending |
| TMPL-02 | Phase 3 | Pending |
| TMPL-03 | Phase 3 | Pending |
| TMPL-04 | Phase 1 | Pending |
| TMPL-05 | Phase 3 | Pending |
| TMPL-06 | Phase 3 | Pending |
| TMPL-07 | Phase 3 | Pending |
| JSON-01 | Phase 3 | Pending |
| JSON-02 | Phase 3 | Pending |
| JSON-03 | Phase 3 | Pending |
| JSON-04 | Phase 3 | Pending |
| JSON-05 | Phase 3 | Pending |
| JSON-06 | Phase 3 | Pending |
| REND-01 | Phase 4 | Complete |
| REND-02 | Phase 4 | Complete |
| REND-03 | Phase 4 | Complete |
| REND-04 | Phase 4 | Complete |
| REND-05 | Phase 4 | Complete |
| REND-06 | Phase 4 | Complete |
| REND-07 | Phase 4 | Complete |
| REND-08 | Phase 4 | Complete |

**Coverage:**
- v1 requirements: 48 total
- Mapped to phases: 48
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-25*
*Last updated: 2026-04-25 after initial definition*
