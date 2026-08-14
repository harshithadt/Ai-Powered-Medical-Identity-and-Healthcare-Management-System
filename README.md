# MediID AI

AI-Powered Medical Health Identity & Healthcare Management System.

## MVP Scope

This scaffold targets a working MVP for:
- Digital Health ID registration and retrieval
- Basic EHR record timeline
- Appointment booking
- AI symptom triage stub
- React patient portal + Express backend

## Project structure

- `backend/` - Express.js API server
- `frontend/` - React web app

## Getting started

1. Install dependencies
   - `npm install`
2. Start both apps
   - `npm run dev`

## Available scripts

- `npm run dev` - starts frontend and backend concurrently
- `npm run backend` - starts backend server on `http://localhost:4000`
- `npm run frontend` - starts frontend app on `http://localhost:3000`

## Architecture

This project uses a monorepo-style layout:
- Root `package.json` manages workspaces
- Backend has standalone Express APIs for health identity, records, appointments, AI, and emergency data
- Frontend is a React app with patient dashboard screens

## Notes

This scaffold is designed as a minimum viable product for Phase 1–3 of the MediID project.
