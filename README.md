# TCS Event AI

TCS Event AI is a local security operations dashboard. A user creates an account and workspace, connects an event source, and reviews alerts, cases, and proposed responses. React and Vite serve the browser interface. FastAPI handles authentication, event ingestion, and workspace queries. SQLite provides local persistence.

## Start the app on Windows

Use Python 3.12 and Node.js 22.12 or later. Run both terminals from the project root.

**Terminal 1 — backend**

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python -m pip install -r backend\requirements.txt
.\.venv\Scripts\python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8011
```

**Terminal 2 — frontend**

```powershell
npm ci
npm run dev
```

Open [the local app](http://localhost:5177). The [backend health endpoint](http://localhost:8011/) reports whether FastAPI is running. The [interactive API reference](http://localhost:8011/docs) lists request bodies and response formats.

## First use

1. Open **Create Account** and register with a name, email address, and password of at least eight characters.
2. Name your workspace. The app opens **Integrations**, where you can find the workspace ingestion key.
3. Send a security event to the local API using that key. Open **Threat Alerts** to see the event. Alert and mitigation feeds refresh approximately every three seconds.
4. On later visits, sign in to resume the dashboard page you requested. Use the profile menu to sign out.

For example, this PowerShell request creates one alert in the workspace that owns the key. Enter your local ingestion key when prompted.

```powershell
$workspaceKey = Read-Host 'Workspace ingestion key'
$event = @{ severity = 'HIGH'; description = 'Repeated sign-in failures'; agent_name = 'application-log' }
Invoke-RestMethod -Method Post -Uri 'http://localhost:8011/api/v1/ingest' `
  -Headers @{ 'X-API-Key' = $workspaceKey } -ContentType 'application/json' `
  -Body ($event | ConvertTo-Json)
```

## Dashboard features

| Section | Contents |
| --- | --- |
| SOC overview and threat alerts | Event counts, recent activity, alert details, status updates, threat intelligence, and detection rules. |
| Cases | Investigation queues, case details, timelines, evidence, and response playbooks. |
| Agentic mitigation | Proposed actions, human approval, decision history, simulations, rollback views, and autonomy settings. |
| Security posture | Findings, control evaluations, coverage, configuration drift, recommendations, and score trends. |
| Compliance | Frameworks, controls, evidence, audit views, policies, exceptions, and remediation tracking. |
| Integrations | Workspace credentials, browser SDK setup, webhooks, and integration activity. |
| Platform history and settings | Recorded changes, exports, appearance, notifications, and workspace preferences. |

The worker polls telemetry and pending actions roughly every five seconds. Optional NVIDIA inference reads `NVIDIA_API_KEY` from the backend environment. Account creation, event ingestion, and case management work without that key. Mitigation execution and verification include simulated steps. Some views display built-in examples when records are unavailable, so use ingested alerts and stored evaluations to verify live activity.

## Storage and authentication

SQLite initializes on first use. Setup requires no seed command, SQL import, or Supabase connection. The default storage layout is:

| Location | Contents |
| --- | --- |
| `backend/events.sqlite3` | Accounts, salted scrypt password hashes, session-token digests, workspace ownership, and workspace ingestion keys. |
| `backend/events-<workspace-id>.sqlite3` | Alerts, cases, settings, control evaluations, and other records for one workspace. |

Each account owns one workspace. The browser keeps its bearer token in session storage. Server sessions expire after 24 hours, and signing out invalidates the token. Workspace ingestion keys are accepted by the event ingestion endpoints. Local environment files and SQLite databases are excluded from Git. To back up accounts together with their records, stop the backend and copy the central database and its workspace databases together.

## Repository guide

| Path | Purpose |
| --- | --- |
| `src/` | React application, account and workspace flows, authenticated API client, dashboard modules, and styles. |
| `backend/` | Primary FastAPI service, authentication, SQLite access, detection and mitigation workers, and specialized APIs. Also contains the earlier Node server implementation. |
| `public/` | Browser integration SDK and static assets used by the application. |
| `agent/` | Optional Python host telemetry collector. Its separate dependencies include `psutil` and `requests`. |
| `soc-test-portal/`, `test-soc.html` | Optional manual test interfaces for sending sample events. The ingestion API requires a valid workspace credential. |
| `index.html`, `vite.config.js` | Browser entry point and local development/build configuration. |
| `package.json`, `package-lock.json` | Frontend scripts and dependency versions used by `npm ci`. |

## Development checks

Run `npm run lint` for static checks and `npm run build` to produce the frontend bundle in `dist/`. Keep the FastAPI process running when using the dashboard. If the dashboard cannot load workspace data, check the backend health endpoint, then sign in again if the session has expired.
