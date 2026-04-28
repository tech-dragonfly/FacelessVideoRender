# FacelessTemplateEditor Render API

Self-hosted rendering backend for Phase 4. It accepts exported template JSON plus media bindings, queues a render job, renders frames with Playwright, encodes with FFmpeg, and exposes status/download endpoints.

## Local Development

Install dependencies from the repository root:

```bash
npm install
```

Run with in-memory queue mode:

```bash
set RENDER_QUEUE_MODE=memory
npm run dev --workspace render-api
```

Run with Redis/BullMQ:

```bash
set REDIS_URL=redis://localhost:6379
set RENDER_QUEUE_MODE=redis
npm run dev --workspace render-api
```

Run the production-style API and worker in one process:

```bash
set REDIS_URL=redis://localhost:6379
set RENDER_QUEUE_MODE=redis
npm run build --workspace render-api
npm run start:all --workspace render-api
```

Useful commands:

```bash
npm run build --workspace render-api
npm run test --workspace render-api
npm run test:render --workspace render-api
```

## API

### `GET /health`

Returns `{ "ok": true }`.

### `POST /render`

Creates a render job.

```json
{
  "template": {
    "version": "1.0.0",
    "id": "sample",
    "name": "Sample",
    "width": 320,
    "height": 180,
    "fps": 10,
    "backgroundColor": "#000000",
    "elements": [],
    "tracks": []
  },
  "media": {
    "headline": "Example title"
  },
  "output": {
    "format": "mp4",
    "quality": "draft"
  },
  "webhookUrl": "https://example.com/render-complete"
}
```

Response:

```json
{
  "id": "job-id",
  "statusUrl": "/status/job-id"
}
```

### `GET /status/:id`

Returns `queued`, `active`, `completed`, `failed`, or `unknown`, plus progress.

### `GET /download/:id`

Downloads the completed artifact. Returns `409` if the job is not complete.

## Environment Variables

| Variable | Required | Default | Notes |
|----------|----------|---------|-------|
| `PORT` | No | `4000` | HTTP port |
| `REDIS_URL` | Yes in Redis mode | - | Railway Redis connection URL |
| `RENDER_QUEUE_MODE` | No | `redis` | Use `memory` for local smoke tests |
| `RENDER_OUTPUT_DIR` | No | `RAILWAY_VOLUME_MOUNT_PATH` or `render-api/output` | Store completed artifacts here |
| `RENDER_TEMP_DIR` | No | `render-api/.tmp` | Per-job temporary frame directories |
| `RENDER_MAX_DURATION_MS` | No | `180000` | Hard render duration cap |
| `RENDER_MAX_WIDTH` | No | `3840` | Hard width cap |
| `RENDER_MAX_HEIGHT` | No | `3840` | Hard height cap |
| `RENDER_MAX_FPS` | No | `60` | Hard fps cap |
| `WEBHOOK_TIMEOUT_MS` | No | `5000` | Completion webhook timeout |

## Railway Deployment

1. Create a Railway service from the repository.
2. Set Dockerfile path to `render-api/Dockerfile`.
3. Add a Redis service and set `REDIS_URL`.
4. Add a volume if rendered files must persist across restarts.
5. Set `RENDER_OUTPUT_DIR` to `RAILWAY_VOLUME_MOUNT_PATH` or a subdirectory under it.
6. Set healthcheck path to `/health`.
7. Use the default Docker command, which starts the API and worker together via `start:all`.
8. If Chromium crashes under load, increase shared memory in Railway service settings.

The Docker image uses the official Playwright base image pinned to the installed Playwright version and includes browser dependencies. It also verifies FFmpeg/Chromium via:

```bash
npm run smoke:docker --workspace render-api
```

## Deployment Shape

For v1, one service can host the API and worker together with the default Docker command. For production throughput, run API and worker as separate Railway services pointing at the same Redis and output volume, overriding the commands to `npm run start --workspace render-api` and `npm run worker --workspace render-api`.
