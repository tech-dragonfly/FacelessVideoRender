# Phase 2: Timeline & Properties - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Full timeline editing with multi-track support, a properties panel for detailed element configuration, and animation/transition capabilities. Syncs fully with the Phase 1 Canvas and Zustand stores.
</domain>

<decisions>
## Implementation Decisions

### Layout & Interaction Density
- **Resizable Timeline**: The timeline area at the bottom of the screen must be vertically resizable by the user (and potentially collapsible) to allow maximizing the canvas viewing area when needed.

### Timeline Behavior (Tracks & Snapping)
- **Typed Tracks**: Tracks are strictly typed by media (e.g., Audio track, Video/Image track, Text track) similar to professional editors.
- **Multiple Elements**: A single track can contain multiple elements horizontally (sequentially or overlapping), provided they are of the same type.
- *Implicit Decision*: Provide visual magnetic snapping when moving clips close to the playhead or other clips.

### Animations UX
- **Dual Representation**: Animations (e.g., fade-in, fade-out, slide) must be configured from the right-hand Properties Panel, but also visually represented directly on the clips within the timeline (e.g., diagonal gradients or draggable handles indicating transition duration).
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Research
- `.planning/research/ARCHITECTURE.md` — Core system boundaries and data flow
- `.planning/research/PITFALLS.md` — Critical risks (infinite loops, memory leaks) and prevention strategies

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `useTemplateStore` (src/store/templateStore.ts) - Existing data structure that needs expanding to include `startAt`, `duration`, `trackId`.
- `useEditorStore` (src/store/editorStore.ts) - Exists and has `playhead` and `selectedElementIds`.

### Established Patterns
- State separation: Editor UI state (playhead, zoom) lives in `editorStore`; canonical template data lives in `templateStore`.
- Reactivity: Synchronize expensive dragging operations on drop/resize-end to prevent canvas lag, though the timeline playhead dragging might need `requestAnimationFrame` optimization.

</code_context>

<specifics>
## Specific Ideas

No additional specific ideas outside the core decisions.

</specifics>

<deferred>
## Deferred Ideas

None.

</deferred>
