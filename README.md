# SmartDose Local System

SmartDose is a complete local system with:

1. Caregiver Web App (main dashboard)
2. Device Simulation Interface
3. Local backend API with persistent JSON database

## Project Structure

- `backend` -> Express API + scheduler + db.json persistence
- `apps/caregiver` -> React + Tailwind + Framer Motion UI
- `apps/device` -> React + Tailwind device simulation UI

## Core Features Included

- Local authentication from db.json (`admin@smartdose.com` / `1234`)
- Patient management (add/remove)
- Schedule management with strict compartment assignment (1-8)
- Daily timeline (morning/afternoon/night)
- Alerts panel for missed doses, low pills, and mocked environment alerts
- Stats (adherence % and pills remaining)
- Device status (online/offline + lid state)
- Device simulation with taken / not-taken actions
- Real-time feel via polling every 1.5 seconds
- Scheduler tick every second (time matching + duplicate prevention + timeout miss)
- Daily reset of schedule statuses

## API Endpoints

Mandatory:

- `GET /patients`
- `POST /patients`
- `GET /schedules`
- `POST /schedules`
- `PUT /schedules/:id`
- `GET /logs`
- `POST /logs`

Additional:

- `POST /auth/login`
- `GET /caregivers`
- `DELETE /patients/:id`
- `GET /device`
- `PUT /device`

## Run Locally

From project root:

1. Install root dependency
   - `npm install`
2. Install all app dependencies
   - `npm run install:all`
3. Start all three servers together
   - `npm run dev`

Ports:

- Backend: http://localhost:4000
- Caregiver App: http://localhost:5173
- Device Simulation: http://localhost:5174

## Demo Flow

1. Open caregiver app and click Demo Login (or use admin@smartdose.com / 1234)
2. Go to Profile and add a patient
3. Go to Schedule and add medicine with time, period, compartment, dosage
4. Open device simulation app
5. At schedule time, medicine alert appears
6. Select patient and click Medicine Taken or Medicine Not Taken
7. Dashboard updates in near real-time through polling

## Notes

- Database is local and persistent in `backend/db.json`
- No Firebase and no cloud services are used
- To test quickly, create schedules for the next minute
