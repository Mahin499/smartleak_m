# Smart Leak — Water Monitoring (Proposal Database App)

note that:
<a>solved - Copy.html</a> this is the html file to be used

This repository contains a React + TypeScript frontend (Vite) and a small optional Node backend for demo analysis.

Contents
- `src/` — Frontend application (React + TypeScript + Tailwind).
- `server/` — Minimal Node backend and lightweight algorithms (`server/index.js`, `server/algorithms.js`, `server/db.json`).
- `supabase/` — SQL migrations for the production Supabase/Postgres database.
- `.env` — Runtime environment variables (not committed).

Quickstart (development)
1. Install dependencies (from project root):

```powershell
npm install
```

2. Run the frontend dev server (Vite):

```powershell
npm run dev
```

Open the app at the Local URL printed by Vite (usually `http://localhost:5173` or the next available port).

Optional: start the lightweight backend (demo mode)

The repository includes a tiny HTTP backend for local demos. It stores data in `server/db.json` and exposes simple REST endpoints:

- `GET /api/sensors` — list sensors
- `GET /api/readings` — list readings (filter with `?sensor_id=...`)
- `POST /api/readings` — add a reading (server will run analysis and may create alerts)
- `GET /api/alerts` — list alerts
- `GET /api/analyze?sensor_id=...` — run analysis on the latest data

Start it with Node (requires Node installed):

```powershell
node server/index.js
# backend will run on http://localhost:4000 by default
```

Environment
- The frontend expects Supabase variables in `.env` (Vite) as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- If you want to use the local demo backend instead of Supabase, change usages in `src/lib/supabase.ts` or add a small wrapper to point the frontend to `http://localhost:4000` endpoints.

Key files
- `src/App.tsx` — application entry and demo-data seeding logic.
- `src/context/AuthContext.tsx` — simple session & auth helpers used by the UI.
- `src/hooks/useData.ts` — data loader and real-time subscriptions (uses `supabase`).
- `src/lib/ai.ts` — frontend AI helpers (anomaly detection).  
- `server/algorithms.js` — server-side lightweight algorithms used by the demo backend.

Debugging blank/white screen
- Ensure the dev server is running and note the port Vite prints. If Vite reports a different port (e.g. `5174`) open that URL.
- Check the browser devtools console (Ctrl+Shift+I) for runtime errors and paste them when asking for help.
- Confirm `.env` has the Supabase variables; missing `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` causes the app to throw during initialization.

Running tests / manual checks
- You can inspect the backend endpoints quickly using `curl` or PowerShell `Invoke-WebRequest`.

Example curl:

```bash
curl http://localhost:4000/api/sensors
curl -X POST http://localhost:4000/api/readings -H "Content-Type: application/json" -d '{"sensor_id":"SEN-DEM-1","flow_rate":45,"pressure":50}'
```

Notes & next steps
- The frontend currently expects to use Supabase for persistence; the included `server/` demo backend is optional and intended for easy local testing.
- If you'd like, I can:
  - Patch the frontend to optionally use the demo backend when `VITE_USE_LOCAL_BACKEND=1` is set, or
  - Wire specific components to the demo backend immediately.

If you want me to wire the frontend to the local backend or start the backend here, tell me which you prefer and I'll proceed.

— Smart Leak Dev
