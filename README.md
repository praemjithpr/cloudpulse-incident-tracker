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
I used the **Code0 VS Code Extension** (`frigga.code0`) during development:
1. **Mongoose Models & Schema Validation (`Service.js`, `Incident.js`)**: Generated initial schemas with enums and `timestamps: true`. I independently verified workspace targeting, required fields, `unique` constraints, and `ObjectId` references.
2. **Express Controllers & Route Design**: Assisted in structuring `/api/services` and `/api/incidents` CRUD endpoints with query-parameter filtering and `service` population. I independently verified `resolvedAt` auto-timestamp logic.
3. **Centralized Error Handling & Testing**: Structured `400`/`404`/`409` JSON error formatting and verified responses with `server/tests/api.test.js` (`3/3` passing).
