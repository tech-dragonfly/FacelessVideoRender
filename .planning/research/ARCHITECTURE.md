# Architecture Research: FacelessTemplateEditor

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Vercel)                     │
│                                                         │
│  ┌──────────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │   Canvas      │  │Properties│  │  Template Manager │  │
│  │  (Fabric.js)  │  │  Panel   │  │  (Load/Save JSON) │  │
│  └──────┬───────┘  └────┬─────┘  └────────┬─────────┘  │
│         │               │                  │            │
│         └───────┬───────┘                  │            │
│                 │                          │            │
│         ┌───────▼───────┐                  │            │
│         │  Editor State  │◄────────────────┘            │
│         │   (Zustand)    │                              │
│         └───────┬───────┘                              │
│                 │                                       │
│  ┌──────────────▼──────────────┐                       │
│  │        Timeline             │                       │
│  │  (Custom, @use-gesture)     │                       │
│  └──────────────┬──────────────┘                       │
│                 │                                       │
│         ┌───────▼───────┐     ┌──────────────┐         │
│         │  JSON Export   │────►│ File Download │         │
│         │   Engine       │     │ / Clipboard   │         │
│         └───────┬───────┘     └──────────────┘         │
│                 │                                       │
└─────────────────┼───────────────────────────────────────┘
                  │ POST /render
                  ▼
┌─────────────────────────────────────────────────────────┐
│                   BACKEND (Railway)                      │
│                                                         │
│  ┌──────────────┐     ┌──────────────────────┐         │
│  │  Express API  │────►│   BullMQ Job Queue   │         │
│  │  /render      │     │   (Redis)            │         │
│  │  /status/:id  │     └──────────┬───────────┘         │
│  │  /download/:id│               │                     │
│  └──────────────┘     ┌──────────▼───────────┐         │
│                       │   Render Worker       │         │
│                       │                       │         │
│                       │  1. Load template     │         │
│                       │  2. Inject media URLs │         │
│                       │  3. Playwright render │         │
│                       │  4. Frame capture     │         │
│                       │  5. FFmpeg encode     │         │
│                       │  6. Return MP4        │         │
│                       └───────────────────────┘         │
│                                                         │
│  ┌──────────────────────────────────────────────┐       │
│  │  Docker Container                             │       │
│  │  - Node.js 20                                 │       │
│  │  - Chromium (Playwright)                      │       │
│  │  - FFmpeg 7.x                                 │       │
│  └──────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────┘
```

## Component Boundaries

### 1. Editor State (Central Hub)

The Zustand store is the single source of truth. All components read from and write to it.

```typescript
interface EditorState {
  // Template metadata
  template: {
    name: string;
    width: number;
    height: number;
    fps: number;
    duration: number;
    backgroundColor: string;
  };

  // Tracks & clips
  tracks: Track[];
  // Each track has: id, type, name, locked, visible, clips[]
  // Each clip has: id, type, startTime, duration, properties{}

  // Selection state
  selectedClipIds: string[];
  playheadPosition: number;

  // Actions
  addTrack: (type: TrackType) => void;
  addClip: (trackId: string, clip: Clip) => void;
  updateClip: (clipId: string, updates: Partial<Clip>) => void;
  moveClip: (clipId: string, newTrackId: string, newStartTime: number) => void;
  // ... undo/redo, etc.
}
```

### 2. Canvas Component

- Reads clips visible at current playhead position from state
- Renders Fabric.js objects for each visible clip
- Handles drag/drop/resize → updates state
- Bidirectional sync: state changes update canvas, canvas interactions update state

### 3. Timeline Component

- Renders all tracks and clips as horizontal bars
- Handles drag (move in time), resize (change duration)
- Manages zoom level and scroll position
- Manages playhead position
- Updates state on interaction

### 4. Properties Panel

- Shows properties of selected clip(s)
- Form inputs bound to state
- Changes immediately reflected in canvas and timeline

### 5. JSON Export Engine

- Pure function: `EditorState → JSON`
- Serializes the complete template with all properties
- Validates output completeness

### 6. Rendering Engine (Backend)

**Frame-by-frame pipeline:**

```
Template JSON + Media URLs
        │
        ▼
   Load HTML page with canvas rendering code
        │
        ▼
   For each frame (0 to totalFrames):
     1. Set canvas time = frame / fps
     2. Draw all visible elements at this time
     3. Apply animations/transitions for this time
     4. Capture canvas as raw RGBA buffer
     5. Pipe buffer to FFmpeg stdin
        │
        ▼
   FFmpeg encodes frames + mixes audio
        │
        ▼
   Output MP4 file
```

## Data Flow

```
User interaction → State update → Canvas re-render
                                → Timeline re-render
                                → Properties panel update
                                → JSON export updated

File load → JSON parse → State hydration → Full re-render

Render request → JSON + media → Worker → Frame loop → Video
```

## Build Order (Suggested)

| Order | Component | Depends On |
|-------|-----------|------------|
| 1 | Editor State (Zustand store) | Nothing |
| 2 | Canvas (Fabric.js + state binding) | State |
| 3 | Timeline (custom component) | State |
| 4 | Properties Panel | State |
| 5 | JSON Export | State |
| 6 | Template I/O (save/load) | JSON Export |
| 7 | Rendering API | JSON format, Canvas rendering logic |

---
*Researched: 2026-04-25*
