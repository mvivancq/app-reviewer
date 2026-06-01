# Runway — Recent iOS App Store Reviews Viewer

Monorepo for a take-home assignment: poll Apple's App Store RSS feed, persist reviews to disk, and display recent reviews in a React app.

| Package | Description | Default URL |
|---------|-------------|-------------|
| [runway-backend](./runway-backend) | Express API + RSS polling + file persistence | `http://localhost:3001` |
| [runway-frontend](./runway-frontend) | React UI to browse and manage synced apps | `http://localhost:5173` |

## What it does

1. **Backend** fetches customer reviews from Apple's public RSS JSON feed for one or more iOS apps.
2. Reviews are **merged, deduplicated, and persisted** to JSON files on disk (survives restarts).
3. Only reviews from the **last 48 hours** are kept after each sync.
4. **Frontend** calls the REST API to list apps and display reviews (newest first), with optional filters.

## Requirements

- Node.js **20.x**
- npm

## Quick start (full stack)

Open two terminals from the repo root.

**Terminal 1 — backend**

```bash
cd runway-backend
cp example.env .env
npm install
npm run dev
```

**Terminal 2 — frontend**

```bash
cd runway-frontend
cp .env.example .env   # optional
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

On first backend startup, every app in `runway-backend/storage/apps.json` is synced immediately. The backend polls again every **24 hours**.

## End-to-end flow

```
Apple RSS (JSON)
      │
      ▼
runway-backend  ──persist──►  storage/reviews/ios-{appId}.json
      │
      ▼ REST API
runway-frontend  ──display──►  Reviews page (48h window, newest first)
```

## Sample apps

The backend ships with two preconfigured apps in `storage/apps.json`:

| App | App Store ID |
|-----|--------------|
| Snapchat | `447188370` |
| Facebook | `284882215` |

To find any app's ID, open its App Store page and copy the numeric `id` from the URL:

`https://apps.apple.com/us/app/snapchat/id447188370` → `447188370`

Example RSS URL:

`https://itunes.apple.com/us/rss/customerreviews/id=447188370/sortBy=mostRecent/page=1/json`

## Documentation

- [Backend README](./runway-backend/README.md) — API reference, persistence schema, sync behavior, tests
- [Frontend README](./runway-frontend/README.md) — routes, components, hooks, UI features

## Scripts (summary)

| Location | Command | Purpose |
|----------|---------|---------|
| `runway-backend` | `npm run dev` | Dev server with hot reload |
| `runway-backend` | `npm test` | Jest unit tests |
| `runway-frontend` | `npm run dev` | Vite dev server |
| `runway-frontend` | `npm test` | Vitest unit tests |

## Assignment checklist

| Requirement | Status |
|-------------|--------|
| Poll App Store RSS and store reviews | ✅ |
| Restart without losing data | ✅ (JSON on disk) |
| React app shows reviews from last 48 hours | ✅ |
| Each review: content, author, score, submitted time | ✅ |
| Ordered newest first | ✅ |
| Support multiple apps | ✅ |
