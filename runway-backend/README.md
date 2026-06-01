# Runway Backend

Express + TypeScript service that polls Apple's App Store customer-review RSS feed, persists reviews to disk, and exposes them through a REST API consumed by [runway-frontend](../runway-frontend).

## Table of contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [How syncing works](#how-syncing-works)
- [Persistence](#persistence)
- [API reference](#api-reference)
- [Data models](#data-models)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Scripts](#scripts)
- [Tests](#tests)
- [Dependencies](#dependencies)
- [Limitations & design notes](#limitations--design-notes)
- [Troubleshooting](#troubleshooting)

## Requirements

- Node.js **20.x**
- npm
- Network access to `itunes.apple.com` (RSS feed)

## Quick start

```bash
cp example.env .env
npm install
npm run dev
```

The server listens on **`http://localhost:3001`** (override with `PORT`).

Health check:

```bash
curl http://localhost:3001/
# Runway API OK
```

Start the frontend separately — see [runway-frontend README](../runway-frontend/README.md).

### Production build

```bash
npm run build
npm start
```

Runs compiled JavaScript from `dist/`.

## Environment variables

Copy `example.env` to `.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | HTTP port for the Express server |
| `STORAGE_PATH` | `./storage` | Root directory for `apps.json` and review files |

Paths are resolved to absolute paths at runtime (`src/constants/paths.ts`).

## How syncing works

Sync is triggered in two situations:

1. **On server startup** — all configured apps are synced immediately via `startPolling(syncAllApps)`.
2. **Every 24 hours** — the same job runs on an interval (`src/utils/polling.ts`).

Additionally, when a new app is created through `POST /api/apps`, that app is synced **once** right after being saved.

### Sync pipeline (per app)

```
sourceUrl (RSS JSON)
  → appleReviewsClient.fetchReviews()
  → appleReviewsMapper.mapToInternalReviews()
  → reviewRepository.upsertReviews()
       ├── merge with existing reviews
       ├── deduplicate by review.id
       ├── drop reviews older than 48 hours
       └── sort by submittedAt DESC
  → write storage/reviews/ios-{appId}.json
```

### Recent reviews window

Only reviews whose `submittedAt` falls within the last **48 hours** are kept. The constant lives in:

`src/constants/reviewWindow.ts` → `RECENT_REVIEWS_WINDOW_HOURS = 48`

The window is applied during **upsert** (on each sync), not on every GET request. Because persisted data is already filtered, API responses only contain recent reviews.

To widen the window (e.g. if Apple's feed has sparse recent reviews), change that constant and restart the server; the next sync will prune accordingly.

## Persistence

All state lives under `STORAGE_PATH` (default `./storage`):

```
storage/
├── apps.json                    # Configured apps (committed as seed data)
└── reviews/
    ├── ios-447188370.json       # Reviews for Snapchat (generated at runtime)
    └── ios-284882215.json       # Reviews for Facebook (generated at runtime)
```

Review files are listed in `.gitignore` and recreated on sync.

### `apps.json` schema

Each entry is a `StoredApp`:

```json
{
  "id": "447188370",
  "name": "Snapchat",
  "platform": "ios",
  "sourceUrl": "https://itunes.apple.com/us/rss/customerreviews/id=447188370/sortBy=mostRecent/page=1/json"
}
```

| Field | Description |
|-------|-------------|
| `id` | Numeric App Store ID |
| `name` | Display name shown in the frontend |
| `platform` | Currently always `"ios"` |
| `sourceUrl` | Apple RSS JSON endpoint (`page=1`, `sortBy=mostRecent`) |

You can edit this file manually and restart the server. When adding apps via the API, `sourceUrl` is built automatically by `buildIosSourceUrl()`.

### Review file schema

```json
{
  "appId": "447188370",
  "platform": "ios",
  "lastFetchedAt": "2026-05-30T19:01:22.131Z",
  "reviews": [
    {
      "id": "14117390897",
      "appId": "447188370",
      "platform": "ios",
      "content": "Great app!",
      "author": "Jane Doe",
      "score": 5,
      "submittedAt": "2026-05-28T16:17:05-07:00",
      "fetchedAt": "2026-05-30T19:01:22.130Z"
    }
  ]
}
```

Reviews in the array are always sorted **newest first** after each upsert.

## API reference

Base URL: `http://localhost:3001`

CORS is enabled for `http://localhost:5173` (Vite dev server).

### `GET /`

Health check.

**Response `200`** — plain text: `Runway API OK`

---

### `GET /api/apps`

List all configured apps (without internal `sourceUrl`).

**Response `200`**

```json
[
  { "id": "447188370", "name": "Snapchat", "platform": "ios" },
  { "id": "284882215", "name": "Facebook", "platform": "ios" }
]
```

**Example**

```bash
curl http://localhost:3001/api/apps
```

---

### `GET /api/apps/:appId/reviews`

Return persisted reviews for an app, sorted by `submittedAt` descending (newest first).

**Path parameters**

| Name | Description |
|------|-------------|
| `appId` | Numeric App Store ID |

**Query parameters** (all optional)

| Name | Type | Description |
|------|------|-------------|
| `username` | string | Partial, case-insensitive match on `author` |
| `reviewId` | string | Exact match on review `id` |
| `score` | integer 1–5 | Exact star rating |

**Response `200`** — array of `Review` objects

**Response `404`** — app not found

```json
{ "error": "App not found" }
```

**Response `400`** — invalid query (e.g. `score=6`)

**Examples**

```bash
# All reviews for Snapchat
curl http://localhost:3001/api/apps/447188370/reviews

# Filter by author
curl "http://localhost:3001/api/apps/447188370/reviews?username=john"

# Filter by star rating
curl "http://localhost:3001/api/apps/447188370/reviews?score=5"

# Combine filters
curl "http://localhost:3001/api/apps/447188370/reviews?username=jane&score=1"
```

---

### `POST /api/apps`

Register a new iOS app and sync its reviews once.

**Request body**

```json
{
  "id": "595068606",
  "name": "Example App"
}
```

| Field | Rules |
|-------|-------|
| `id` | Required, numeric string |
| `name` | Required, non-empty after trim |

**Response `201`**

```json
{
  "app": { "id": "595068606", "name": "Example App", "platform": "ios" },
  "message": "App 595068606 added and synced"
}
```

**Response `409`** — duplicate app id

```json
{ "error": "App 595068606 already exists" }
```

**Response `400`** — validation error

**Example**

```bash
curl -X POST http://localhost:3001/api/apps \
  -H "Content-Type: application/json" \
  -d '{"id":"595068606","name":"Example App"}'
```

## Data models

### `Review`

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Apple review ID |
| `appId` | string | App Store app ID |
| `platform` | `"ios"` | Source platform |
| `content` | string | Review body text |
| `author` | string | Reviewer display name |
| `score` | number | Star rating (1–5) |
| `submittedAt` | string (ISO 8601) | When the review was posted |
| `fetchedAt` | string (ISO 8601) | When this record was last fetched |

### `StoredApp` / `AppListItem`

`StoredApp` (internal, includes `sourceUrl`) is persisted in `apps.json`.  
`AppListItem` (id, name, platform) is returned by the list/create endpoints.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Express (index.ts)                   │
│  GET /api/apps          POST /api/apps                      │
│  GET /api/apps/:id/reviews                                  │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
       services/apps/                  services/reviews/
               │                              │
               └──────────┬───────────────────┘
                          │
              services/ios/iosReviewSyncService
                          │
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
 appleReviewsClient  appleReviewsMapper  reviewRepository
         │                                 │
         └──────── Apple RSS ──────────────┴──► storage/*.json
```

### Layer responsibilities

| Layer | Role |
|-------|------|
| `database/` | File I/O (`fileStorage`), app and review repositories |
| `services/ios/` | External RSS integration: fetch, map, sync orchestration |
| `services/apps/` | App CRUD routes, validation, controller |
| `services/reviews/` | Review read routes, query parsing, filtering |
| `interfaces/` | Shared TypeScript types |
| `utils/` | Polling, date helpers, review window, query filters |
| `constants/` | Storage paths, 48h window constant |

### Multi-app design

- **One file per app** under `storage/reviews/` — avoids a monolithic store and scales linearly with app count.
- **`platform` field** on apps and reviews — file naming (`ios-{appId}.json`) leaves room for other platforms later.
- **Sequential sync** in `syncAllApps()` — simple and sufficient for a small number of apps.

## Project structure

```
src/
├── index.ts                         # Express bootstrap, CORS, polling start
├── constants/
│   ├── paths.ts                     # STORAGE_ROOT, APPS_FILE, review file paths
│   └── reviewWindow.ts              # RECENT_REVIEWS_WINDOW_HOURS
├── database/
│   ├── fileStorage.ts               # readJson / writeJson / ensureDir
│   ├── appRepository.ts             # getApps, getAppById, addApp
│   └── reviewRepository.ts          # loadReviews, upsertReviews (merge/dedup/window)
├── interfaces/
│   ├── app.ts
│   ├── review.ts
│   └── platform.ts
├── services/
│   ├── apps/
│   │   ├── routes.ts
│   │   ├── controller.ts
│   │   └── schema.ts                # Yup validation for POST /api/apps
│   ├── reviews/
│   │   ├── routes.ts
│   │   ├── controller.ts
│   │   └── schema.ts                # Yup validation for GET query params
│   └── ios/
│       ├── appleReviewsClient.ts    # Axios fetch + Apple RSS types
│       ├── appleReviewsMapper.ts    # RSS entry → Review
│       └── iosReviewSyncService.ts  # syncIosReviews, syncAllApps
└── utils/
    ├── date.ts
    ├── env.ts
    ├── iosSourceUrl.ts              # Build RSS URL from app id
    ├── polling.ts                   # 24h interval + startup sync
    ├── reviewFilters.ts             # username / reviewId / score filters
    └── reviewWindow.ts              # 48h cutoff helpers

test/
├── fixtures/
│   └── appleReviewsFeed.json        # Sample RSS payload for mapper tests
└── unitTests/                       # Mirrors src/ layout
    ├── database/reviewRepository.test.ts
    ├── services/ios/
    ├── utils/
    └── ...
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Nodemon + tsx — watches `src/`, restarts on change |
| `npm run build` | Compile TypeScript → `dist/` |
| `npm start` | Run production build (`node dist/index.js`) |
| `npm test` | Jest unit tests (ESM) |
| `npm run test:coverage` | Jest with coverage report |
| `npm run check:ts` | Type-check without emitting |

## Tests

```bash
npm test
```

**14 unit tests** across 6 suites:

| Suite | What it covers |
|-------|----------------|
| `appleReviewsMapper` | RSS → internal `Review` mapping; single vs array entries |
| `iosReviewSyncService` | Fetch → map → upsert orchestration (mocked) |
| `reviewRepository` | Merge, dedup, sort, 48h window, disk reload after restart |
| `reviewFilters` | Username, reviewId, score filters; newest-first sort |
| `reviewWindow` | Cutoff date and window filtering |
| `iosSourceUrl` | RSS URL construction |

Tests use temporary directories via `STORAGE_PATH` override — no writes to real `storage/` during test runs.

## Dependencies

| Package | Why |
|---------|-----|
| **express** | HTTP server and routing |
| **axios** | Fetch Apple RSS JSON with typed responses |
| **cors** | Allow frontend origin in development |
| **dotenv** | Load `.env` configuration |
| **yup** | Request validation (params, body, query) |

Dev: **typescript**, **tsx**, **nodemon**, **jest**, **ts-jest**.

## Limitations & design notes

| Topic | Current behavior |
|-------|------------------|
| RSS pagination | Only **page 1** is fetched. Very active apps may miss reviews beyond the first page within the 48h window. |
| Polling interval | **24 hours** between scheduled syncs (plus sync on startup and on app create). |
| Sync errors | If one app fails during `syncAllApps`, subsequent apps in the loop are skipped until the next run. |
| Atomic writes | JSON files are written directly; a crash mid-write could corrupt a file (acceptable for this scope). |
| GET date filter | No `?since=` query param — the 48h window is enforced at persistence time. |

These are intentional trade-offs for a 2–3 hour assignment; each has a straightforward upgrade path.

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| Empty reviews for an app | No reviews in the last 48h on page 1 of the RSS feed | Try a popular app, or increase `RECENT_REVIEWS_WINDOW_HOURS` |
| `ECONNREFUSED` from frontend | Backend not running | Start `npm run dev` in `runway-backend` |
| CORS error in browser | Frontend not on `:5173` | Update `cors` origin in `src/index.ts` or use the default Vite port |
| `App not found` (404) | App id not in `apps.json` | Add via `POST /api/apps` or edit `storage/apps.json` and restart |
| Reviews not updating | Waiting for next 24h poll | Restart backend to trigger immediate sync, or re-add won't help — restart is enough |
| `[IOS] Failed to fetch reviews` | Apple RSS unreachable or rate-limited | Check network; verify `sourceUrl` in `apps.json` |
