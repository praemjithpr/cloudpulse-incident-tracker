# CloudPulse — Service Health & Incident Status Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for Cloud and DevOps teams to monitor service health, manage operational incidents, and track resolution metrics with real-time MongoDB persistence and Google Sign-In.

## Live Demo
- **Frontend (Vercel):** https://cloudpulse-incident-tracker.vercel.app
- **Backend API (Render):** https://cloudpulse-incident-tracker.onrender.com
- **API Health Check:** https://cloudpulse-incident-tracker.onrender.com/api/health

## Problem Statement
Engineering and DevOps teams often track outages and service degradations across scattered Slack threads or spreadsheets. **CloudPulse** provides a unified, lightweight operations console to register services, log incidents with severity levels, track resolution lifecycles, and analyze reliability metrics.

## Features & Functionality
- **Authentication & Landing Page**: Split-screen onboarding page supporting **Google Sign-In** (Google Identity Services) and Email/Password login, with user profiles persisted to MongoDB (`/api/auth/login`).
- **Sidebar Navigation (6 Tabs)**:
  - **Overview**: Real-time KPI cards (Total Services, Operational %, Active Incidents, Critical Active, Resolved, **Avg MTTR**), **Incidents by Severity** bar chart, and **Service Health Snapshot**.
  - **Services**: Register, search, inline status switcher (`Operational`, `Degraded`, `Outage`), and delete services.
  - **Incidents**: Log incidents linked to services, search, filter by status/severity, **Clear Filters**, inline lifecycle workflow (`Investigating` → `Identified` → `Monitoring` → `Resolved` with auto `resolvedAt`), **One-Click Copy Summary**, and **Export CSV**.
  - **Analytics**: Live status distribution chart, **Resolution Rate %**, and **Avg MTTR** computed from MongoDB timestamps.
  - **Runbooks**: Standard operating procedures for Critical Service Outage and Database Connection Failure.
  - **Settings**: Account profile, auth provider badge, API endpoint status, **Dark / Light Mode** toggle, and Sign Out.
- **Validation & Error Handling**: Mongoose schema validation, centralized Express error middleware (`400` CastError/ValidationError, `404` Not Found, `409` duplicate key), and user-friendly UI error banners.
- **One-Click Refresh & Sync Timestamp**: Manually refresh live MongoDB data anytime with last-synced display.

## Application Architecture
```mermaid
flowchart LR
    User[User Browser] -->|HTTPS| Vercel["React + Vite Frontend (Vercel)"]
    User -->|OAuth 2.0| Google["Google Identity Services"]
    Vercel -->|REST API / JSON| Render["Node.js + Express API (Render)"]
    Render -->|Mongoose ODM| Atlas["MongoDB Atlas (Cloud DB)"]
```

```text
cloudpulse-incident-tracker/
├── client/                     # React.js (Vite) frontend
│   └── src/
│       ├── services/api.js     # Centralized API client (VITE_API_URL)
│       ├── App.jsx             # Auth page, sidebar layout & all 6 views
│       └── index.css           # Responsive SaaS styling
├── server/                     # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB Atlas connection (MONGODB_URI)
│   │   ├── models/             # Mongoose schemas (User, Service, Incident)
│   │   ├── controllers/        # Service & Incident CRUD handlers
│   │   ├── routes/             # /api/auth, /api/services, /api/incidents
│   │   ├── middleware/         # Centralized 404 & error handler
│   │   └── server.js           # Express entry point
│   └── tests/api.test.js       # Node built-in test runner (node --test)
└── docs/dashboard.png          # Application screenshot
```

## Technologies Used
- **Frontend**: React.js (Vite), CSS3, Google Identity Services
- **Backend**: Node.js, Express.js, CORS, dotenv
- **Database**: MongoDB Atlas, Mongoose ODM
- **Testing**: Node.js built-in test runner (`node --test`)
- **Hosting**: Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## Environment Variables & Setup

### Backend (`server/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cloudpulse?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
```

### Run Locally
```bash
# Terminal 1 - Backend
cd server
npm install
npm run dev

# Terminal 2 - Frontend
cd client
npm install
npm run dev
```

### Run Tests
```bash
cd server
npm test
```

## Screenshots

### Landing & Google Sign-In
![CloudPulse Login](docs/login.jpg)

### Operations Overview
![CloudPulse Overview](docs/overview.png)

### Service Registry
![CloudPulse Services](docs/services.png)

### Incident Management
![CloudPulse Incidents](docs/incidents.png)

### Reliability Analytics
![CloudPulse Analytics](docs/analytics.png)

### DevOps Runbooks
![CloudPulse Runbooks](docs/runbooks.png)

### Workspace Settings & API Connectivity
![CloudPulse Settings](docs/settings.png)

## Known Limitations
- **RBAC**: Single workspace view in v1; role-based permissions (`Admin` / `Viewer`) are planned for v2.
- **Unit Tests Without Live DB**: `npm test` validates `/api/health`, `404` handling, and `CastError` (`400`) formatting without requiring a live MongoDB connection.

## AI Development Experience (Code0)
I used the **Code0 VS Code Extension** (`frigga.code0`) throughout the development lifecycle to accelerate scaffolding, API design, debugging, and verification. Below are **5 structured development activities** documenting how Code0 assisted, what I independently verified, and the final outcome:

| # | Development Activity | How Code0 Helped | What I Independently Verified | Final Outcome |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Mongoose Models & Schema Validation** (`Service.js`, `Incident.js`) | Generated initial Mongoose schemas with enums (`Operational`/`Degraded`/`Outage`; `Low`/`Medium`/`High`/`Critical`), default statuses, and `timestamps: true`. | Caught that Code0 initially targeted a previously opened folder in VS Code, moved the models into `server/src/models/`, and validated required fields, `trim`, `unique`, and `ObjectId` references. | Clean, validated schemas supporting relational `.populate()` queries. |
| **2** | **Express Controllers & REST Route Design** (`serviceController.js`, `incidentController.js`) | Assisted in structuring CRUD endpoints for `/api/services` and `/api/incidents` with query-parameter filtering (`status`, `severity`, `service`) and `service` population. | Verified that `resolvedAt` is automatically set to `new Date()` when an incident transitions to `Resolved`, cleared if reopened, and confirmed routes mount cleanly in `server/src/server.js`. | Consistent REST API returning structured `{ success, data }` JSON payloads. |
| **3** | **Centralized Error Handling** (`errorMiddleware.js`) | Helped design the centralized Express error middleware covering Mongoose `CastError`, `ValidationError`, and duplicate key (`11000`) errors. | Verified every HTTP status code (`400`, `404`, `409`) and message format via automated tests in `server/tests/api.test.js` (`node --test`). | Predictable, user-friendly API error handling across all endpoints. |
| **4** | **Frontend Component & State Review** (`App.jsx`) | Reviewed React state flow for loading/error banners, filter queries, and live metric aggregation (`Avg MTTR`, severity breakdown). | Independently tested production builds (`vite build`), CORS connectivity between Vercel and Render, and verified Google OAuth `origin_mismatch` resolution. | Responsive 6-tab SaaS dashboard connected to live MongoDB Atlas data. |
| **5** | **API Testing & Debugging** (`api.test.js`) | Suggested test scenarios covering `/api/health`, unknown route `404` responses, and invalid ObjectId (`CastError`) handling. | Executed `npm test` locally and confirmed all **3/3** automated tests pass with zero failures; documented known limitations in this README. | Reliable, regression-tested backend ready for cloud deployment. |
