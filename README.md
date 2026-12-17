# CloudPulse — Service & Incident Status Tracker

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for tracking cloud service health, logging operational incidents, and managing resolution workflows.

## Problem Statement
Engineering and DevOps teams need a lightweight, centralized way to track the operational status of their services, log incidents with severity levels, and monitor resolution progress without heavy enterprise overhead.

## Features & Functionality
- **Service Registry**: Create, view, update, and delete monitored cloud services (e.g., Auth API, Payment Gateway, Object Storage).
- **Incident Management**: Log incidents linked to a service with severity (`Low`, `Medium`, `High`, `Critical`) and status (`Investigating`, `Identified`, `Monitoring`, `Resolved`).
- **Filtering & Search**: Filter incidents by status, severity, or service.
- **Dashboard Metrics**: Real-time summary of active incidents, resolved incidents, and service health.
- **Validation & Error Handling**: Schema-level validation, centralized Express error middleware, and user-friendly frontend error states.

## Technologies Used
- **Frontend**: React.js (Vite), CSS / Tailwind
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose
- **Testing**: Node.js built-in test runner (`node --test`) / Supertest

## Application Architecture
```text
Frigga-SDE/
├── client/                 # React.js frontend
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Dashboard & detail views
│       ├── services/       # API client (fetch/axios)
│       └── App.jsx
├── server/                 # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── models/         # Mongoose schemas (Service, Incident)
│   │   ├── controllers/    # Route handlers
│   │   ├── routes/         # Express routers
│   │   ├── middleware/     # Error handling & validation
│   │   └── server.js       # App entry point
│   └── tests/              # API & integration tests
└── README.md
```

## Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Local instance or MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Update MONGODB_URI in .env if needed
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

## Running Tests
```bash
cd server
npm test
```

## Screenshots / Demo
> _Add screenshots or a short demo GIF/link here before submission._

## Known Limitations
- **No Authentication / RBAC**: In v1, all users share a single workspace without login or role-based access control.
- **Single-Tenant**: Designed for a single engineering team; multi-organization isolation is not included.
- **Unit Tests Without Live DB**: The automated `npm test` suite validates `/api/health`, `404` handling, and `CastError` (`400`) formatting without requiring a live MongoDB instance; full CRUD is verified manually against MongoDB.

## AI Development Experience (Code0)
I used the **Code0 VS Code Extension** (`frigga.code0`) during development. Below are the specific tasks where Code0 assisted, what I independently verified, and the final outcome:

1. **Task 1 — Mongoose Models & Schema Validation (`Service.js`, `Incident.js`)**:
   - *How Code0 helped*: Generated the initial Mongoose schemas with enums (`Operational`/`Degraded`/`Outage` for services; `Low`/`Medium`/`High`/`Critical` and `Investigating`/`Identified`/`Monitoring`/`Resolved` for incidents) and `timestamps: true`.
   - *What I independently verified*: Caught that Code0 initially targeted a different open folder in VS Code, moved the models into `server/src/models/`, and verified all required fields, `trim`, `unique`, and `ObjectId` references.
   - *Outcome*: Clean, validated data models ready for controller integration.
2. **Task 2 — Express Controllers & Route Design**:
   - *How Code0 helped*: Assisted in designing the CRUD controller structure for `/api/services` and `/api/incidents`, including query-parameter filtering (`status`, `severity`, `service`) and populating `service` details.
   - *What I independently verified*: Verified that `resolvedAt` is automatically set when an incident's status becomes `Resolved` and cleared if reopened, and confirmed all routes are mounted in `server/src/server.js`.
   - *Outcome*: Full RESTful API with consistent `{ success, data }` JSON responses.
3. **Task 3 — Centralized Error Handling & Edge Cases**:
   - *How Code0 helped*: Helped structure the error-handling strategy for Mongoose `CastError`, `ValidationError`, and duplicate key (`11000`) errors.
   - *What I independently verified*: Tested invalid ObjectId (`400`) and unknown route (`404`) responses via `server/tests/api.test.js` (`npm test`).
   - *Outcome*: Predictable, user-friendly API error responses across all endpoints.
