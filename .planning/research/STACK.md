# Stack Research: FacelessTemplateEditor

## Recommended Stack (2025)

### Frontend — Template Editor

| Component | Recommendation | Confidence | Rationale |
|-----------|---------------|------------|-----------|
| **Framework** | Next.js 15 (App Router) | ⭐⭐⭐⭐⭐ | SSR for initial load, API routes for file I/O, deploys natively on Vercel |
| **Canvas Library** | Fabric.js 6.x | ⭐⭐⭐⭐ | Best-in-class for interactive 2D canvas — drag/drop, selection, transforms, object model built-in. Widely used in web video editors. Alternative: Konva.js (simpler API but fewer features) |
| **Timeline Component** | Custom build with @use-gesture + @tanstack/virtual | ⭐⭐⭐⭐ | Timeline libraries like @cyca/react-timeline-editor exist but are opinionated. Custom gives full control over the UX. Use virtualization for performance |
| **State Management** | Zustand | ⭐⭐⭐⭐⭐ | Lightweight, perfect for complex editor state (tracks, clips, selection, undo/redo). No boilerplate |
| **Drag & Drop (Timeline)** | @use-gesture + react-spring | ⭐⭐⭐⭐ | High-performance gesture handling for drag/resize on timeline clips |
| **UI Framework** | shadcn/ui + Radix | ⭐⭐⭐⭐ | Properties panels, dialogs, dropdowns — pre-built accessible components |
| **File I/O** | Browser File System API | ⭐⭐⭐⭐ | Save/load JSON templates locally via native file picker |

### Backend — Rendering API

| Component | Recommendation | Confidence | Rationale |
|-----------|---------------|------------|-----------|
| **Runtime** | Node.js 20+ / Express | ⭐⭐⭐⭐⭐ | Pairs with Playwright, easy Docker deployment on Railway |
| **Browser Engine** | Playwright (Chromium) | ⭐⭐⭐⭐⭐ | Headless frame capture, most reliable API, auto-manages browser binaries |
| **Video Encoding** | FFmpeg 7.x | ⭐⭐⭐⭐⭐ | Industry standard, handles any codec/resolution/FPS. Use as child process with stdin pipe |
| **Job Queue** | BullMQ + Redis | ⭐⭐⭐⭐ | Rendering is CPU-intensive — queue prevents timeouts, enables progress tracking |
| **Container** | Docker (Chromium + FFmpeg) | ⭐⭐⭐⭐⭐ | Required for Playwright + FFmpeg on Railway |
| **Storage** | Temporary file system or R2/S3 | ⭐⭐⭐ | Store rendered videos temporarily for download |

### What NOT to Use

| Technology | Reason |
|-----------|--------|
| Remotion | Overly opinionated React-based rendering, poor flexibility for template-based workflows |
| Shotstack SDK | Defeats the purpose — we're replacing this dependency |
| Three.js / WebGL | Overkill for 2D video composition, unnecessary complexity |
| Canvas-only (no library) | Too low-level — Fabric.js handles hit detection, selection, transforms |
| Electron | Web-only is sufficient, no need for desktop wrapper |

## Key Dependencies

```json
{
  "frontend": {
    "next": "^15.x",
    "react": "^19.x",
    "fabric": "^6.x",
    "zustand": "^5.x",
    "@use-gesture/react": "^10.x",
    "react-spring": "^9.x",
    "@tanstack/react-virtual": "^3.x"
  },
  "backend": {
    "express": "^5.x",
    "playwright": "^1.49+",
    "bullmq": "^5.x",
    "fluent-ffmpeg": "^2.x"
  }
}
```

---
*Researched: 2026-04-25*
