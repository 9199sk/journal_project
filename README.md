# Academic Journal Management System (MERN)

Production-oriented MERN stack Academic Journal Management System with separate `frontend/` and `backend/` applications.

> **Placeholder Notice:** Journal titles, ISSNs, policies, and board details currently use `[PLACEHOLDER]` markers until verified publication information is configured by the Super Administrator.

## Prerequisites
- Node.js >= 20
- MongoDB Atlas connection string (or local MongoDB instance)
- S3-compatible private object storage credentials (Phase 4+)

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Verification Commands
- Backend tests: `cd backend && npm test`
- Frontend production build: `cd frontend && npm run build`
