# TCS Event AI

**Supabase has been disconnected.** The dashboard, FastAPI service, and worker share a local SQLite database at `backend/events.sqlite3`. It is created on first use. Historical cloud records were not imported. The alert and mitigation feeds refresh every three seconds.

This edition opens directly into one local SOC workspace. It includes alerts, cases, mitigation, posture, compliance, integrations, and settings.

Posture coverage comes from recorded control evaluations. Critical alerts and events marked with `target_criticality: "CRITICAL"` require human approval for mitigation.

## Run on Windows

From this folder, start the backend in one PowerShell terminal using Python 3.12.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python -m pip install -r backend\requirements.txt
.\.venv\Scripts\python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8011
```

In a second terminal, start the frontend using Node.js 22.12 or later.

```powershell
npm ci
npm run dev
```

Open [the SOC dashboard](http://localhost:5177/dashboard). Optional NVIDIA inference reads `NVIDIA_API_KEY` from the backend environment. Alerts, cases and settings work without an inference key.

The telemetry harness can submit sample events to the local ingest API. The root SQL files are PostgreSQL schema and seed references from the source project. The running app initializes SQLite itself. The original presentation and image files are historical project materials.
