---
phase: 5
slug: shotstack-like-editor-rebuild
status: approved
shadcn_initialized: false
preset: shotstack-reference
created: 2026-04-28
---

# Phase 5 - UI Design Contract

> Visual and interaction contract for rebuilding the frontend editor. This phase replaces the current editor surface; cosmetic patching of the existing layout is not acceptable.

---

## Locked User Direction

The current frontend is rejected as visually poor and missing core editing functionality. Phase 5 must produce a Shotstack-like professional editor based on the provided reference image:

- Pale neutral workspace, not the current dark demo UI.
- Large centered canvas/artboard in the upper workspace.
- Compact top project/status bar.
- Floating vertical insert toolbar to the left of the canvas.
- Floating vertical settings toolbar to the right of the canvas.
- Transport controls between canvas and timeline.
- Full-width multi-track timeline at the bottom.
- Tracks can be created for video, audio, text, image, shape, and future media types.
- Every track can hold multiple clips/items of the same category.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | Tailwind CSS, existing React/Next stack |
| Preset | Shotstack-like editor workspace |
| Component library | none for Phase 5 unless introduced deliberately during planning |
| Icon library | Prefer `lucide-react` if added during implementation; otherwise use simple accessible text/icon placeholders only until icon dependency is chosen |
| Font | System UI stack: `Inter`, `ui-sans-serif`, `system-ui`, `Segoe UI`, `Arial`, sans-serif |

The implementation must keep UI primitives small and purpose-built: icon buttons, segmented controls, sliders, selects, inputs, popovers, and compact panels. Do not introduce marketing sections, large cards, nested cards, or explanatory in-app prose.

---

## Layout Contract

| Region | Position | Contract |
|--------|----------|----------|
| App shell | Full viewport | Fixed-height app workspace, no document scrolling. Internal canvas/timeline regions may scroll/pan. |
| Top bar | 40px high, top | Left cluster: home/back icon, template name pill, environment/status pill. Right cluster: notification/help/account actions. Background `#eef0f4`. |
| Canvas stage | Upper workspace | Pale gray work area with centered white artboard. Artboard uses the selected aspect ratio and stays visually dominant. Empty/placeholder media can show thin diagonal placeholder marks. |
| Left insert toolbar | Floating near left side of artboard | Narrow vertical rounded rail with icon-only buttons for text, shape, media, image, audio, upload/import, variables/code, help. Use tooltips; no verbose labels. |
| Right settings toolbar | Floating near right side of artboard | Narrow vertical rounded rail with icon-only controls for canvas/view, background color, FPS, JSON/settings. Keep it smaller than left toolbar. |
| Transport bar | Between stage and timeline | Centered play button with skip controls and timecode. Zoom controls aligned right. Height about 64px. |
| Timeline | Bottom 260-340px default | Full-width timeline with time ruler, blue playhead, horizontal scroll, vertical stack of tracks, and type-colored clips. |

Responsive behavior:
- Desktop is primary target. At widths below 1024px, preserve the app shell and allow horizontal timeline scrolling rather than collapsing into mobile marketing layout.
- Artboard must never overlap the floating toolbars, transport, or timeline.
- The timeline must remain usable at 1366px wide and 768px tall.

---

## Spacing Scale

Declared values must be multiples of 4:

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon glyph gaps, fine timeline ticks |
| sm | 8px | Toolbar button gaps, clip inner padding |
| md | 12px | Rail padding, top bar pill padding |
| lg | 16px | Main region gutters, timeline track padding |
| xl | 24px | Distance from canvas to floating rails |
| 2xl | 32px | Stage vertical breathing room |
| 3xl | 48px | Maximum canvas-stage side gutters |

Exceptions: timeline tick spacing may be computed from zoom level; artboard dimensions derive from template aspect ratio.

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Timeline label | 11px | 600 | 1.2 |
| Toolbar tooltip/body | 12px | 500 | 1.3 |
| Control label | 12px | 500 | 1.2 |
| Top bar label | 13px | 500 | 1.3 |
| Panel heading | 14px | 650 | 1.25 |
| Timecode | 11px | 500 | 1.2 |

No hero-scale typography exists in the editor. Letter spacing must be `0`; do not use negative tracking.

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| App background | `#eef0f4` | Full editor workspace |
| Stage surface | `#f4f5f8` | Canvas work area |
| Artboard | `#ffffff` | Template/canvas surface |
| Primary text | `#1f2937` | Labels, timecode, controls |
| Muted text | `#6b7280` | Secondary labels, ticks |
| Border | `#d9dee7` | Separators, rails, timeline boundaries |
| Floating rail | `#ffffff` | Left and right toolbars |
| Timeline background | `#f8fafc` | Track area |
| Ruler background | `#ffffff` | Timeline ruler and transport |
| Accent | `#2f7cf6` | Playhead, active selections, focus ring only |
| Success/status | `#10b981` | Environment/status pill only |
| Destructive | `#ef4444` | Delete/remove confirmations only |

Clip type colors:

| Type | Clip Color | Track Wash |
|------|------------|------------|
| Video | `#cfe5ff` | `#eef7ff` |
| Image | `#dbeafe` | `#f0f7ff` |
| Audio | `#eadcf6` | `#fbf5ff` |
| Text | `#d9fbe7` | `#f3fff7` |
| Shape | `#fdecc8` | `#fff9ec` |
| Variable/Data | `#e5e7eb` | `#f8fafc` |

Accent reserved for: active playhead, selected clip outline, focused control outline, primary play button. Do not tint the whole UI blue/purple.

---

## Core Interaction Contract

### Track Model

The UI must expose a real multi-track, multi-clip model:

```ts
type TrackType = 'video' | 'audio' | 'text' | 'image' | 'shape' | 'data';

interface EditorTrack {
  id: string;
  type: TrackType;
  name: string;
  locked: boolean;
  muted?: boolean;
  hidden?: boolean;
  clips: TimelineClip[];
}

interface TimelineClip {
  id: string;
  trackId: string;
  type: TrackType;
  label: string;
  startMs: number;
  durationMs: number;
  source?: string;
  canvasElementId?: string;
}
```

The existing flat `elements[] + trackId` model may be migrated internally, but the user-facing behavior must be track-first. Multiple video clips in one video track, multiple audio clips in one audio track, and multiple image/text items in their respective tracks are required.

### Required User Actions

| Action | Required Behavior |
|--------|-------------------|
| Add track | User can add a new track and choose type: video, audio, text, image, shape, data/future. |
| Add clip to track | User can add more than one clip to the same track. New clips appear at playhead or selected insertion point. |
| Select clip | Clip selection highlights timeline block and corresponding canvas object if applicable. |
| Move clip | Dragging a clip changes `startMs` with snap support. |
| Resize clip | Dragging clip edges changes `durationMs` with minimum duration guard. |
| Reorder tracks | User can reorder tracks vertically or use move up/down controls. |
| Track controls | Lock, hide/mute where relevant, rename, delete. |
| Canvas sync | Text/image/video/shape clips that have visual canvas objects appear on the artboard when active at playhead time. |
| Properties | Selecting a track or clip opens compact properties for that object; do not show irrelevant fields. |
| Playback controls | Play/pause, step backward/forward, current time/total duration, timeline zoom. |
| Import/export | Existing template import/export remains available and must preserve rendering API compatibility. |

---

## Component Contracts

| Component | Contract |
|-----------|----------|
| `EditorShell` | Owns top bar, stage, transport, timeline. No nested card layout. |
| `TopProjectBar` | 40px compact header with project name/aspect/status controls. |
| `CanvasStage` | Centers artboard, controls zoom/pan, reserves space for floating rails. |
| `InsertToolbar` | Icon-only floating rail; each button adds/selects a media insertion mode. |
| `SettingsToolbar` | Icon-only floating rail for canvas/template-level controls. |
| `TransportControls` | Play, previous/next, timecode, zoom slider/buttons. |
| `TimelineEditor` | Ruler, playhead, scroll areas, track stack, add-track controls. |
| `TimelineTrack` | Track header with type icon/name/actions and a lane that accepts clips. |
| `TimelineClip` | Type-colored block with label, selection state, drag and resize handles. |
| `PropertiesInspector` | Contextual compact inspector, preferably drawer/popover/sidebar that does not dominate the canvas. |

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Template name default | `Template 16:9` |
| Status pill | `PROD` for production profile, `LOCAL` for local/dev |
| Add track action | `Add track` |
| Empty timeline heading | `No tracks yet` |
| Empty timeline body | `Add a video, audio, text, or image track to start building the template.` |
| Empty canvas body | No visible prose on primary canvas; use actual placeholder graphics or artboard only. |
| Invalid drop | `This clip type does not belong on this track.` |
| Delete track confirmation | `Delete track: clips on this track will be removed from the template.` |
| Delete clip confirmation | `Delete clip: this item will be removed from the timeline.` |

No in-app tutorial paragraphs, keyboard shortcut blurbs, or feature explanations in the primary workspace.

---

## Accessibility and Ergonomics

- Every icon-only button must have an accessible label and tooltip.
- Focus outlines use the accent color and must be visible on white and pale gray surfaces.
- Hit targets: toolbar buttons 36-40px, track action buttons at least 28px, clip resize handles at least 8px wide.
- Timeline clips must not shrink text containers or alter track height on hover/selection.
- Time ruler, playhead, and clip labels must remain legible at default zoom.
- Keyboard support required for delete selected clip, play/pause, and arrow-step playhead.

---

## Acceptance Screens

Phase 5 implementation must be verified with screenshots at:

| Viewport | Required Result |
|----------|-----------------|
| 1920x1080 | Visually close to supplied Shotstack reference; canvas centered; timeline occupies bottom band; rails float near artboard. |
| 1366x768 | No overlaps; timeline still usable; top bar, transport, and rails remain accessible. |
| 1024x768 | Horizontal timeline scrolling allowed; no clipped buttons or text overflow in fixed controls. |

The screenshot review should fail if the page still resembles the current dark sidebar/editor layout.

---

## Non-Negotiable Gates

- The current dark, crude editor shell must not remain as the primary experience.
- Timeline must support multiple clips per track before UAT can pass.
- Adding a track and adding two clips into that same track must be part of UAT.
- All primary controls must be reachable from the first viewport; no landing page or marketing wrapper.
- Template JSON import/export and render API compatibility must be validated after the data model update.
- Do not mark Phase 5 complete without visual review against the supplied reference image.

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | none currently | not required |
| third-party UI blocks | none approved | must be reviewed before use |

No third-party editor/timeline blocks may be pasted wholesale without review. Purpose-built local components are preferred.

---

## Checker Sign-Off

- [x] Dimension 1 Copywriting: PASS
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS
- [x] Dimension 6 Registry Safety: PASS

**Approval:** approved 2026-04-28
