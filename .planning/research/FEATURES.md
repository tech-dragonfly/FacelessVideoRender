# Features Research: FacelessTemplateEditor

## Feature Categories

### Canvas / Preview Area

**Table Stakes:**
- Visual canvas showing placeholder elements as colored rectangles
- Drag & drop positioning of elements on canvas
- Element selection with resize handles
- Canvas size matching template resolution/aspect ratio
- Zoom in/out on canvas
- Grid/guides for alignment

**Differentiators:**
- Snap-to-grid and snap-to-element alignment
- Multi-element selection and group operations
- Element z-order control (bring to front / send to back)
- Canvas rulers with pixel measurements

**Anti-features (don't build):**
- Real-time video preview playback — too complex for v1, static preview is sufficient
- Actual media rendering in browser — that's the API's job

### Timeline

**Table Stakes:**
- Multi-track timeline with horizontal scroll
- Track types: video/image, text, audio, logo/overlay
- Clip blocks showing element name and duration
- Drag to move clips on timeline
- Drag edges to resize clip duration
- Time ruler with seconds/frames markers
- Playhead indicator (static position marker, not playback)

**Differentiators:**
- Zoom in/out on timeline (time scale)
- Snap clips to other clips' edges
- Track locking (prevent accidental edits)
- Track visibility toggle
- Copy/paste clips
- Undo/redo with history

**Anti-features:**
- Real-time playback scrubbing — not needed without actual media
- Waveform display for audio — no actual audio files in editor

### Element Properties Panel

**Table Stakes:**
- Position (x, y) — numeric inputs + canvas drag
- Size (width, height) — numeric inputs + canvas resize
- Duration (seconds) — numeric input + timeline resize
- Start time on timeline — numeric input + timeline drag

**Per element type:**

| Property | Image | Text | Audio | Logo |
|----------|-------|------|-------|------|
| Opacity | ✓ | ✓ | — | ✓ |
| Scale | ✓ | — | — | ✓ |
| Rotation | ✓ | — | — | ✓ |
| Font family | — | ✓ | — | — |
| Font size | — | ✓ | — | — |
| Font color | — | ✓ | — | — |
| Text content (placeholder label) | — | ✓ | — | — |
| Volume | — | — | ✓ | — |
| Fade in/out | — | — | ✓ | — |
| Ken Burns effect | ✓ | — | — | — |
| Background color | ✓ | ✓ | — | — |

**Differentiators:**
- Animation presets (entrance: fade, slide, zoom; exit: fade, slide)
- Transition presets between clips (dissolve, wipe, slide)
- Easing curves for animations
- Text shadow / stroke

### Template Management

**Table Stakes:**
- Create new blank template
- Import template from JSON file
- Export template as JSON file
- Save template (download JSON)
- Template settings: name, resolution, FPS, aspect ratio, background color

**Differentiators:**
- Template library (list of saved templates)
- Duplicate template
- Template thumbnail preview

**Anti-features:**
- Cloud storage — local JSON files for now
- Sharing / collaboration — single user tool
- Version history — git handles this externally

### JSON Output

**Table Stakes:**
- Export complete template as proprietary JSON
- JSON includes: all tracks, all clips, all properties, all transitions
- JSON includes: template metadata (resolution, FPS, name)
- Placeholder references for dynamic content (images, audio, text)

**Differentiators:**
- JSON validation before export
- JSON preview panel (see raw output)
- Copy JSON to clipboard

### Rendering API

**Table Stakes:**
- REST API endpoint: POST template JSON + media URLs → render job
- Job queue for async processing
- Status endpoint to check render progress
- Download endpoint for completed video
- Canvas-based frame rendering matching editor preview
- FFmpeg encoding with configurable quality

**Differentiators:**
- Webhook callback on completion
- Multiple output formats (MP4, WebM)
- Render queue dashboard

**Anti-features:**
- Real-time streaming — batch rendering is sufficient
- User management / API keys — single user
- Cloud storage for outputs — temporary storage, download and delete

## Feature Dependencies

```
Canvas ←→ Timeline (bidirectional sync)
   ↓           ↓
Properties Panel (updates both)
   ↓
JSON Export (reads complete state)
   ↓
Rendering API (consumes JSON + media)
```

## Complexity Assessment

| Feature Area | Complexity | Notes |
|-------------|-----------|-------|
| Canvas with Fabric.js | Medium | Fabric handles most heavy lifting |
| Timeline (custom) | High | Most complex component — drag, resize, zoom, sync |
| Properties Panel | Low-Medium | Form inputs bound to state |
| JSON Export | Low | Serialize state to JSON |
| Template I/O | Low | File picker + JSON parse/stringify |
| Rendering API | High | Playwright + FFmpeg orchestration, Docker setup |

---
*Researched: 2026-04-25*
