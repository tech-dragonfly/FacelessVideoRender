# Phase 3 Research: Template I/O & JSON Export

## Context
This phase bridges the gap between the Editor (frontend) and the future Rendering API (backend). We need to serialize the `TemplateState` into a proprietary JSON format, include a base64 thumbnail, and provide a UI to save/load these JSON files to/from the local file system.

## Findings & Strategies

### 1. JSON Schema & Validation (JSON-04)
To ensure the JSON files loaded by the user are valid and won't crash the editor or the future renderer, we need runtime schema validation.
**Tooling**: `zod` is the standard library for this. We should install `zod` (`npm i zod`) and define a schema that matches the existing `TemplateState` interfaces.
**Versioning**: The JSON should include a `version: "1.0.0"` field to handle future schema migrations.

### 2. File System Operations (TMPL-02, TMPL-03)
- **Exporting (Save)**: Convert the `TemplateState` (filtered of actions) to a JSON string. Create a `Blob`, generate an Object URL via `URL.createObjectURL(blob)`, and trigger a hidden `<a>` tag download.
- **Importing (Load)**: Use a hidden `<input type="file" accept=".json">`. Read the file using `FileReader.readAsText()`, parse the JSON, validate it against the `zod` schema, and inject it into the Zustand store.

### 3. Thumbnail Generation (TMPL-07)
We need a visual representation of the template inside the JSON file.
- **Implementation**: We can extract the Fabric.js canvas instance (passed from the Canvas component to the export function) and call `canvas.toDataURL({ format: 'jpeg', quality: 0.7, multiplier: 0.3 })`.
- **Optimization**: Scaling down (`multiplier`) and using `jpeg` instead of `png` will keep the base64 string small, preventing the JSON file from becoming bloated (which would hurt payload sizes when sending to the rendering API in Phase 4).

### 4. Mustache Syntax (JSON-03)
Dynamic content like `{{title}}` or `{{video_url}}` is just standard string data in the UI. No special processing is needed during export. The editor will just save the string exactly as the user typed it. The rendering engine (Phase 4) will be responsible for replacing these placeholders with actual values via regex `/{{\s*[\w.-]+\s*}}/g`.

### 5. Template Library Modal UI
Since we decided on a File System Only approach (Decision 1 in CONTEXT.md), the "Library" will be a modal (`TemplateLibraryModal.tsx`) overlaid on the editor.
It will contain:
- "Save Template" button (triggers JSON export)
- "Load Template" button (triggers file input)
- "Preview JSON" textarea (read-only view of the current state)
- "Copy to Clipboard" button (`navigator.clipboard.writeText`)

## Validation Architecture (Dimension 8)
*Manual validation required for File API interactions, but Schema validation can be unit tested.*
- **TMPL-02**: Verify a valid JSON file loads correctly and updates the UI.
- **TMPL-03**: Verify clicking Save downloads a file named `[template-name].json`.
- **JSON-04**: Verify loading a corrupted or malformed JSON shows an error and does not crash the app.
- **JSON-05, JSON-06**: Verify JSON preview modal shows the correct string and clipboard copy works.
