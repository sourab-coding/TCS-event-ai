# TCS Event AI

**Supabase has been disconnected.** Accounts, salted password hashes, sessions and workspace ownership are stored in `backend/events.sqlite3`. Workspace records use separate SQLite files beside it. It is created on first use. Historical cloud records were not imported. The alert and mitigation feeds refresh every three seconds.

Register, create a named workspace, and open Integrations. Returning users can sign in and resume a dashboard link. Existing pre-login demo data stays in its original database. It includes alerts, cases, mitigation, posture, compliance, integrations, and settings.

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
