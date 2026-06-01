# Runway Frontend

React + TypeScript SPA that displays recent iOS App Store reviews from the [Runway backend](../runway-backend). Browse reviews, filter by author or rating, and manage synced apps.

## Table of contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Routes & pages](#routes--pages)
- [Features](#features)
- [Backend integration](#backend-integration)
- [Project structure](#project-structure)
- [Scripts](#scripts)
- [Tests](#tests)
- [Tech stack](#tech-stack)
- [Troubleshooting](#troubleshooting)

## Requirements

- Node.js **20.x**
- npm
- [runway-backend](../runway-backend) running at `http://localhost:3001` (or your configured `VITE_API_BASE_URL`)

## Quick start

**1. Start the backend** (separate terminal)

```bash
cd ../runway-backend
cp example.env .env
npm install
npm run dev
```

**2. Start the frontend**

```bash
cp .env.example .env   # optional — defaults work out of the box
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Production build

```bash
npm run build
npm run preview   # serve dist/ locally on :4173
```

Static assets are emitted to `dist/`.

## Environment variables

Copy `.env.example` to `.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:3001` | Base URL for all API requests |

Read in `src/utils/constants.ts`. Must match the backend `PORT` and host.

## Routes & pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | `ReviewsPage` | Select an app, filter reviews, browse cards |
| `/synced-apps` | `SyncedAppsPage` | List configured apps and add new ones |
| `/about` | `AboutPage` | Project overview and author profile |

Navigation is handled by React Router v7 (`src/App.tsx`).

Deep link to a specific app on the reviews page:

```
http://localhost:5173/?appId=447188370
```

## Features

### Reviews page (`/`)

- **App selector** — dropdown of all apps from `GET /api/apps`; auto-selects first app or respects `?appId=` in the URL.
- **Review list** — cards sorted newest first (order comes from the backend).
- **Filters** (optional, sent as query params):
  - **Author** — partial, case-insensitive match (`username` query param)
  - **Stars** — exact rating 1–5 (`score` query param)
- **Loading & error states** — spinners while fetching; clear message if the backend is down.
- **Empty state** — prompt to add an app when none are configured.

Each review card shows:

| Field | Source |
|-------|--------|
| Author | `review.author` |
| Submission time | `review.submittedAt` (formatted with `Intl.DateTimeFormat`) |
| Star rating | `review.score` (visual stars via `StarRating`) |
| Content | `review.content` |

The page header states that reviews cover the **last 48 hours** — aligned with backend sync retention (`constants.reviews.recentWindow.hours`).

### Synced Apps page (`/synced-apps`)

- Lists all configured apps with id, name, and platform.
- **Add app form** — submits `POST /api/apps` with numeric App Store ID and display name.
- Client-side validation mirrors backend rules (numeric id, non-empty name, no duplicates).
- On success, invalidates React Query caches so the reviews page picks up the new app immediately.

### About page (`/about`)

Brief description of the project architecture and links to the author's GitHub/LinkedIn.

## Backend integration

All HTTP calls go through a single Axios client: `src/api/runway.ts`.

| Method | Endpoint | Used by |
|--------|----------|---------|
| `GET /api/apps` | List apps | `useApps` |
| `GET /api/apps/:appId/reviews` | List reviews (+ optional filters) | `useReviews` |
| `POST /api/apps` | Register app + trigger sync | `useAddApp` |

### React Query

Data fetching uses **TanStack React Query** (`src/lib/query-client.ts`):

| Setting | Value | Rationale |
|---------|-------|-----------|
| `staleTime` | 60s | Avoid refetching on every render |
| `retry` | 1 | Fail fast when backend is down |
| `refetchOnWindowFocus` | false | Reviews don't change that often in dev |

Query keys:

- `['apps']` — app list
- `['reviews', appId, filters]` — reviews per app + active filters

Mutations (`useAddApp`) invalidate both keys on success.

### Type alignment

Frontend types in `src/types/` mirror backend interfaces:

```typescript
// Review (src/types/review.ts)
{
  id, appId, platform, content, author, score, submittedAt, fetchedAt
}
```

## Project structure

```
src/
├── main.tsx                         # React root
├── App.tsx                          # Router + QueryClientProvider
├── index.css                        # Tailwind imports
├── api/
│   └── runway.ts                    # Axios client (getApps, getReviews, addApp)
├── hooks/
│   ├── useApps.ts                   # GET /api/apps
│   ├── useReviews.ts                # GET /api/apps/:id/reviews
│   └── useAddApp.ts                 # POST /api/apps + cache invalidation
├── lib/
│   └── query-client.ts              # React Query defaults
├── pages/
│   ├── ReviewsPage.tsx              # Main reviews browser
│   ├── SyncedAppsPage.tsx           # App management
│   └── AboutPage.tsx                # Project info
├── components/
│   ├── apps/
│   │   ├── AppSelector.tsx          # Dropdown to pick active app
│   │   ├── AddAppForm.tsx           # Form to register new app
│   │   └── SyncedAppsList.tsx       # Table/list of configured apps
│   ├── reviews/
│   │   ├── ReviewList.tsx           # Maps reviews → ReviewCard
│   │   ├── ReviewCard.tsx           # Single review display
│   │   └── StarRating.tsx           # 1–5 star visualization
│   ├── layout/
│   │   ├── AppLayout.tsx            # Shell with NavBar + outlet
│   │   └── NavBar.tsx               # Top navigation links
│   └── ui/
│       └── LoadingSpinner.tsx
├── types/
│   ├── app.ts                       # AppListItem, CreateAppInput
│   └── review.ts                    # Review, ReviewQueryParams
└── utils/
    ├── constants.ts                 # API base URL, 48h window label
    ├── format-date.ts               # submittedAt → locale string
    ├── error-message.ts             # Axios error → user string
    └── profile.ts                   # About page author info
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server on **:5173** with HMR |
| `npm run build` | Type-check + production bundle → `dist/` |
| `npm run preview` | Serve production build locally |
| `npm test` | Vitest — run all tests once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run lint` | ESLint across the project |

## Tests

```bash
npm test
```

**5 unit tests** in 2 suites (utility functions):

| File | Coverage |
|------|----------|
| `src/utils/format-date.test.ts` | `formatSubmittedAt` — valid ISO dates and invalid fallback |
| `src/utils/error-message.test.ts` | `getErrorMessage` — Axios and generic errors |

Component and integration tests are not included; the backend has broader unit test coverage for business logic.

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| UI | React 19 | Component model, ecosystem |
| Build | Vite 8 | Fast dev server and builds |
| Routing | React Router 7 | Declarative routes, URL params |
| Data | TanStack React Query 5 | Caching, loading/error states, mutations |
| HTTP | Axios | Typed requests, interceptors |
| Styling | Tailwind CSS 4 | Utility-first, consistent layout |
| Language | TypeScript 6 | Shared types with backend contracts |
| Tests | Vitest 4 | Fast unit tests, Vite-native |

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| "Could not load apps" | Backend not running | Start `npm run dev` in `runway-backend` |
| Wrong API host | Misconfigured env | Check `VITE_API_BASE_URL` in `.env`; restart Vite after changes |
| Empty review list | No reviews in 48h window for selected app | Pick another app or wait for backend sync |
| "App ID must be numeric" | Invalid id in add form | Use the number from the App Store URL (`…/id447188370`) |
| 409 on add app | App already exists | App is already in `apps.json` |
| Filters return nothing | No matching reviews | Clear author/score filters |
| CORS error | Backend CORS misconfigured | Backend allows `http://localhost:5173` by default |

### Verify backend connectivity

```bash
curl http://localhost:3001/api/apps
```

Should return a JSON array of apps. If this works but the UI does not, check the browser console and confirm `VITE_API_BASE_URL`.
