# PollLive

Live polling and classroom quizzes — multiple-choice polls, timed quizzes, and
word-cloud questions — with real-time results, animated charts, and a host
dashboard built for a projector. **100% client-side**: no backend, no
database, no accounts. State lives in the browser (IndexedDB) and syncs
across tabs with the `BroadcastChannel` API, so a host tab and any number of
participant tabs in the same browser stay live-in-sync, and everyone can
refresh or close a tab and pick up exactly where they left off.

---

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL. Click **Start hosting** to create a session, or
**Try the demo room** (code `SPACE1`) to see a fully-populated live session —
seeded automatically on first load so the app never looks empty.

To try the real-time sync: open the host dashboard in one tab and
`/join/<code>` in another tab (or another browser window) in the **same
browser** — `BroadcastChannel` only bridges tabs within one browser, not
across devices or browsers, since there's no server relaying messages.

### Build & preview

```bash
npm run build     # tsc -b && vite build -> dist/
npm run preview   # serve the production build locally
```

### Lint & typecheck

```bash
npx oxlint     # fast lint pass
npx tsc -b     # type-check only
```

---

## Deploying

The app is a static single-page app — any static host works.

### Vercel

1. Push this repo to GitHub/GitLab/Bitbucket and import it in Vercel, **or**
   run `vercel` from this folder with the Vercel CLI.
2. Framework preset: **Vite** (auto-detected). Build command `npm run build`,
   output directory `dist` (Vercel infers both automatically).
3. `vercel.json` is already included and rewrites every path to
   `index.html` so deep links like `/host/ABCDE` or `/play/ABCDE` work on
   refresh and direct navigation (client-side routing via React Router).

### Netlify

1. Build command `npm run build`, publish directory `dist`.
2. `public/_redirects` is already included (`/* /index.html 200`) for the
   same SPA-routing reason as above.

### Any other static host

Run `npm run build`, upload the contents of `dist/`, and make sure your host
falls back to `index.html` for unknown paths (SPA rewrite). Because
everything — including "the database" — lives in the visitor's own browser,
there is nothing else to configure: no environment variables, no API keys,
no server process.

---

## How the "live" part works without a server

This is the core design constraint of the app, so it's worth spelling out:

1. **IndexedDB is the source of truth.** Every room, question, participant,
   and response is written to IndexedDB via [Dexie](https://dexie.org)
   (`src/lib/db.ts`). This is what makes refreshing or closing a tab safe —
   on reload, the app reads the same data straight back out.
2. **`BroadcastChannel` is the "network".** Each room gets its own channel,
   named after the room code (`src/lib/bus.ts`). Every mutation
   (`src/lib/actions.ts`) writes to IndexedDB first, then broadcasts a small
   `STATE_CHANGED` ping on that channel. Every other open tab for that room
   is listening, and on receiving a ping, re-reads the relevant IndexedDB
   tables. No actual data is sent over the channel — just "something
   changed, go re-read" — which keeps the sync logic simple and avoids
   ever having two divergent copies of the truth.
3. **`useRoomData` (`src/hooks/useRoomData.ts`)** is the glue: it wraps
   Dexie's `useLiveQuery` (which already auto-refreshes when *this* tab
   writes) and additionally bumps a `tick` counter whenever a
   `BroadcastChannel` message arrives from another tab, forcing a fresh
   IndexedDB read. This is how a host dashboard tab shows a participant's
   answer the instant it's submitted from a different tab, with no polling
   and no server round-trip.
4. **`localStorage` only holds small identity flags** — "this tab is a
   host/participant, attached to room X, and (if a participant) has
   identity Y" — plus the light/dark theme preference. This is what lets
   `/host` and `/join/:code` offer a "resume where you left off" prompt.

Because everything is scoped to `BroadcastChannel`, sync only works **within
one browser** (multiple tabs/windows on the same machine) — this is
explicitly how the assignment is scoped ("same-browser/multi-tab testing"),
and is the honest, correct behavior for a backend-free app. Cross-device sync
would require a real server or a hosted realtime service, which is outside
the "100% client-side" constraint.

---

## Architecture overview

```
src/
  types/            Domain types: Room, Question, Participant, Response, sync messages
  lib/
    db.ts             Dexie (IndexedDB) schema + query helpers
    bus.ts             BroadcastChannel wrapper, one channel per room code
    actions.ts         All state mutations (write to Dexie, then broadcast a ping)
    session.ts         localStorage: which role/room/participant this tab is
    seed.ts             Demo data (room "SPACE1") inserted once, idempotently
    export.ts           Client-side CSV / JSON generation + download
    id.ts                Room code + id generation
  hooks/
    useRoomData.ts     Live room state: Dexie liveQuery + BroadcastChannel-driven refresh
  store/
    useThemeStore.ts   Zustand: dark/light theme (persisted)
    useToastStore.ts   Zustand: toast notifications
  components/
    ui/                Design-system primitives: Button, Card, Input, Modal, Badge,
                        SplitFlap (departure-board room code), Avatar, ProgressBar,
                        Skeleton, EmptyState, ToastHost
    charts/            BarRaceChart (animated MCQ/quiz results), WordCloud,
                        ResponseDonut (Recharts)
    layout/            TopNav
  features/
    landing/           Marketing/entry page
    host/               Create session, dashboard, question editor/card, participant panel
    participant/        Join flow, answer screen, waiting screen, answer controls
  App.tsx              Route table (lazily-loaded per route)
  main.tsx             Boot: waits for seed data, mounts React + router
```

### State management

- **Server state substitute (IndexedDB via Dexie)** is the single source of
  truth for anything shared between host and participants — rooms,
  questions, participants, responses. Components read it through
  `useRoomData`, never by holding their own copies, so there's no manual
  synchronization or prop-drilling of live data.
- **Zustand** is used for genuinely local UI state that doesn't belong in
  the database: theme and toast notifications.
- **React state** handles ephemeral, component-local UI (form inputs, modal
  open/closed, accordion expand/collapse).

### Design system

Defined once in `src/index.css` as Tailwind v4 `@theme` tokens:

- **Color**: `ink` (deep navy — dark mode / the projector "stage"), `paper`
  (cool off-white light surface), `brand` (electric indigo — primary
  actions), `live` (coral/rose — anything happening *right now*: live
  badges, timers, incorrect answers), `success`, `warn`.
- **Type**: Space Grotesk for display/headings, Inter for body text, IBM
  Plex Mono for room codes and data-dense numbers.
- **Radius / shadow / motion** scales as CSS custom properties, reused
  everywhere instead of ad hoc values.
- **Dark mode** via a `.dark` class on `<html>`, toggled from the top nav
  and persisted to `localStorage`.
- The **split-flap room code** (`components/ui/SplitFlap.tsx`) is the
  signature visual motif — an airport-departure-board character flip used
  for the room code on both the host stage and join screen, and reusable
  anywhere a number/counter should feel like an event rather than a silent
  DOM update.

### Notable behavior

- Timed quizzes **auto-lock** a participant's screen the instant the clock
  hits zero (even if they never answered) and the host dashboard
  **auto-closes** the question when the timer runs out — no manual
  babysitting required, though the host can always end early.
- Quiz scoring rewards both correctness and speed (a response answered
  instantly earns more of the question's point pool than one submitted at
  the last second).
- Every list (participants joining/leaving, bar race re-ordering, word
  cloud entries, toasts) animates in/out with Framer Motion rather than
  snapping, per the brief's "nothing should feel static or instant" bar.

---

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · Recharts ·
Zustand · Dexie.js (IndexedDB) · React Router · lucide-react icons.

No paid or keyed external APIs are used anywhere (Google Fonts is loaded
from its free CDN for typography only).
