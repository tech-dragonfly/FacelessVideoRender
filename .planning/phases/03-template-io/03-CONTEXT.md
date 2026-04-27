# Phase 3 Context: Template I/O & JSON Export

## Purpose
Capture technical and design decisions for implementing template persistence, JSON serialization, and the Template Library UI, bridging the gap between the Editor and the future Rendering API.

## Decisions

### 1. Local Storage Strategy (Template Library)
- **Decision**: File System Only (Download/Upload JSON).
- **Rationale**: Bypasses the 5MB `LocalStorage` limits which would quickly be exhausted by base64 thumbnails. Keeps the v1 architecture stateless and simple.
- **Implementation Rules**: 
  - Templates are physically persisted by downloading a `.json` file to the user's computer.
  - Loading a template uses the File API (`<input type="file">`) to parse a local JSON file.
  - The "Library" in the current session will just display the currently loaded template or a list of templates imported during the session.

### 2. Placeholder Format in JSON (JSON-03)
- **Decision**: Mustache syntax (`{{variable_name}}`).
- **Rationale**: Easiest to read and replace programmatically during the rendering phase.
- **Implementation Rules**: 
  - Dynamic content in text layers or media URLs should be stored literally as `{{var_name}}`.
  - The export engine does not need to strip these; it just exports the string exactly as typed in the Properties Panel.

### 3. Template Library UI
- **Decision**: Full-screen Modal / Dialog.
- **Rationale**: Keeps the user within the `/` route context without needing Next.js navigation or losing unsaved editor state.
- **Implementation Rules**: 
  - A modal overlay that sits on top of `EditorLayout.tsx`.
  - Will contain actions to "Import Template", "Download Current Template", "Preview JSON", and a grid of thumbnails for the session.

### 4. Thumbnail Generation (TMPL-07)
- **Decision**: Native Fabric.js `canvas.toDataURL()`.
- **Rationale**: Accurate WYSIWYG preview of the template at the exact moment of saving.
- **Implementation Rules**: 
  - When exporting to JSON, call `canvas.toDataURL({ format: 'jpeg', quality: 0.8 })` to avoid massive file sizes.
  - Embed the resulting base64 string inside the exported JSON metadata (`{ metadata: { thumbnail: "data:image/jpeg;base64,..." } }`).

## Code Context
- **Target State**: `src/store/templateStore.ts` holds all the necessary data (`elements`, `tracks`, `settings`).
- **Exclusions**: UI state from `src/store/editorStore.ts` (e.g., `playhead`, `zoom`, `selectedElementIds`) should **not** be included in the exported JSON.
- **Serialization**: Create a dedicated export/import utility (e.g., `src/utils/templateIO.ts`) to handle the JSON schema formatting and validation before invoking the browser's download dialog.
