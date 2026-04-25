# Phase 1: Editor Foundation - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Working canvas editor with placeholder elements that can be positioned, selected, and configured — plus the shared rendering module that ensures preview/render consistency.
</domain>

<decisions>
## Implementation Decisions

### State Architecture (Zustand)
- **Separated Slices**: Use separate slices for UI state (zoom, selection) and Template Data (clips, tracks) to avoid unnecessary re-renders.
- **Canvas Sync**: Synchronize canvas object positions to Zustand state *only on drop/resize-end*. Do not sync live updates to React state during drag, to maximize performance and prevent infinite update loops.

### Canvas Integration
- **Fabric.js Setup**: Use a pure custom hook (`useCanvas`) instead of a React wrapper library for total control over the Fabric v6 lifecycle.

### Shared Rendering Logic
- **Framework-Agnostic Module**: Build the core rendering function as a pure JS module (`renderFrame(canvasInstance, templateJSON, time)`) entirely independent of React, so it runs identically in the browser (editor preview) and in Node/Playwright (server renderer).

### Claude's Discretion
- Editor layout and CSS approach (Tailwind/CSS modules)
- Internal data structures for the Zustand store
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
- None (Greenfield phase)

### Established Patterns
- Greenfield phase, establishing patterns now.

### Integration Points
- Greenfield phase.

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-editor-foundation*
*Context gathered: 2026-04-25*
