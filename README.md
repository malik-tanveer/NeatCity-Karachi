# NeatCity

**A civic waste management and AI-assisted recycling platform for Karachi.**

NeatCity connects citizens, district team leaders, staff, and administrators in one platform for reporting waste complaints, assigning cleaning tasks, tracking resolution, viewing operations data, and analyzing waste photographs with Gemini-powered AI.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query
- **Backend:** Python, FastAPI, Firebase Admin SDK
- **Database & Auth:** Firebase Authentication, Cloud Firestore
- **AI:** Gemini API with a separate image-detection service
- **Maps:** Google Maps JavaScript API
- **Hosting:** Firebase Hosting and Vercel

## Live Project

- Frontend: [neatcity1.web.app](https://neatcity1.web.app)
- Backend API: [backend-agm3.vercel.app](https://backend-agm3.vercel.app)
- API Documentation: [backend-agm3.vercel.app/docs](https://backend-agm3.vercel.app/docs)
- Image Detection: [image-detection-neat-city.vercel.app](https://image-detection-neat-city.vercel.app)

## How It Works

1. **Citizen Registration**
   - A citizen creates an account and verifies email.
   - The citizen profile is activated and the user can submit reports.

2. **Complaint Submission**
   - Citizens submit waste complaints with a description, location, district, category, priority, and optional photograph.
   - Complaints appear in the relevant operational workflow.

3. **Admin / Team Leader Review**
   - Reviewers inspect and update complaint status.
   - A complaint can move through submitted, under review, approved, in progress, resolved, rejected, or closed states.

4. **Cleaning Task Assignment**
   - Approved complaints can be converted into cleaning tasks.
   - Tasks can remain available or be assigned to active district staff.

5. **Field Execution**
   - Staff accept or update assigned tasks and submit before/after evidence.
   - Team leaders or administrators verify completion or request rework.

6. **AI Waste Assistance**
   - Authorized users upload a photograph to the waste scanner.
   - The separate image-detection service sends the image to Gemini for waste classification.
   - Results are advisory and require human review.

7. **Monitoring & Governance**
   - Dashboards, district maps, analytics, notifications, audit logs, invitations, and system settings support oversight.

## System Flow

```text
Citizen
   |
   | Register / Verify Email / Submit Complaint
   v
Firebase Authentication --------> NeatCity Frontend
                                      |
                                      | Firebase ID Token
                                      v
                               FastAPI Backend
                                      |
                      +---------------+---------------+
                      |                               |
                      v                               v
                 Cloud Firestore                 Image Detection Adapter
                 (profiles, reports, tasks,       |
                  notifications, audit logs)       | Gemini API
                                                      v
                                                AI Classification
                      |
                      v
Admin / Team Leader / Staff Reviews and Resolves
```

## Repository Structure

```text
frontend/          Public website and role-based portal
backend/           FastAPI REST API and Firebase integration
image-detection/   Gemini-powered image analysis service
Project-Brief/     Hackathon task briefs and project reference material
```

## Local Setup

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` and configure the Firebase web app, Google Maps key, and backend API URL.

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Copy `backend/.env.example` to `backend/.env` and configure Firebase Admin credentials and the AI adapter URL.

### Image Detection

```powershell
cd image-detection
npm install
npm run service
```

Copy `image-detection/.env.example` to `image-detection/.env` and configure `GEMINI_API_KEY`.

## Build

```powershell
cd frontend
npm run build

cd ..\backend
python -m pytest -q

cd ..\image-detection
npm run typecheck
```

## Collaborators

- [Malik Tanveer](https://github.com/malik-tanveer)
- [Sohail Ahmed](https://github.com/sohailahmed)

## Security

Do not commit Firebase service-account credentials, Gemini API keys, adapter secrets, or other environment secrets.
