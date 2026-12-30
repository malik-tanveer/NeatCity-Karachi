# NeatCity

**A Student-Developed Smart Civic Waste Management Platform**

NeatCity is a student-developed software project in civic technology and waste management. It brings citizen reporting, waste image analysis, district coordination, field task management, and evidence-based review into one digital platform. The current project is modeled around Karachi districts and is intended for academic demonstration and continued development.

## Problem Statement

Waste complaint reporting and follow-up can be fragmented. Citizens may have limited visibility into progress, while administrative and field teams need a consistent way to review reports, coordinate work, and confirm completion. NeatCity explores how a centralized application can connect these steps and retain a clear status history.

## Objectives

- Improve the structure of waste complaint reporting and tracking.
- Support waste identification using the existing AI/ML image analysis integration.
- Coordinate complaint review and work across districts.
- Streamline staff task assignment and progress updates.
- Keep before-and-after visual evidence with completed work.
- Support transparency and accountability through role-based access and human verification.

## Features

- Citizen accounts and waste complaint reporting with location and image information.
- Complaint review, status tracking, and citizen notifications.
- District-scoped administration and coordination.
- Role-based portals for Admin, Team Leader, Staff, and Citizen users.
- Staff task assignment, execution updates, and completion submission.
- Before-and-after photo evidence and authorized complaint verification.
- Administrative dashboards, maps, analytics, audit history, and system settings.
- Public information pages for project details, features, team, help, and contact.

## AI/ML Capabilities

NeatCity includes an image-detection service that integrates with Google Gemini. When configured with a valid API key and a reachable model, it analyzes submitted waste imagery and can return waste identification and related classification guidance. This output is advisory: it does not approve complaints, assign tasks, or verify completed work. Availability depends on the image service configuration and external model access.

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Recharts, and Framer Motion
- **Backend:** Python, FastAPI, Pydantic, Firebase Admin SDK
- **Authentication and data:** Firebase Authentication and Cloud Firestore
- **Image analysis:** Node.js, TypeScript, Google Gen AI SDK (Gemini)
- **Maps:** Google Maps JavaScript API integration
- **Hosting:** Firebase Hosting and Vercel

## Application Architecture

The React client provides the public website and role-based application portals. Firebase Authentication supplies user identity; authenticated requests are sent to the FastAPI backend, which applies server-side authorization and works with Cloud Firestore. The separate image-detection service provides AI-assisted image analysis when configured. Maps and Places features depend on a configured Google Maps key.

```text
Browser (React / TypeScript)
   |-- Firebase Authentication
   |-- FastAPI REST API (authenticated requests)
          |-- Firebase Admin SDK / Cloud Firestore
          |-- Image Detection service (Gemini, when configured)
   |-- Google Maps JavaScript API (when configured)
```

The application has role-specific Admin, Team Leader, Staff, and Citizen dashboards. Complaint review and field task execution use separate status workflows. Staff submit completion evidence, and authorized personnel perform verification.

## Project Structure

```text
frontend/          React public website and role-based application
Backend/           FastAPI REST API and Firebase integration
image-detection/   Gemini-powered image analysis service
Project-Brief/     Project requirements and reference material
README.md          Project overview and setup guide
```

## Installation Instructions

Install Node.js and npm, and Python 3.10 or later. Use a separate terminal for each service.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

### Backend

```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Image Detection Service

```powershell
cd image-detection
npm install
npm run service
```

## Environment Configuration

Copy each `.env.example` file to `.env` in its service directory and provide the values for your own development or deployment environment.

- `frontend/.env.example`: Firebase web configuration, backend API URL, and optional Google Maps API key.
- `Backend/.env.example`: Firebase Admin configuration and image-detection adapter URL/settings.
- `image-detection/.env.example`: Gemini API key and service configuration.

Keep credentials and API keys private. Do not commit populated `.env` files or service account credentials.

### Vercel Frontend Deployment

Deploy the `frontend` directory as the Vercel project root. Set the Firebase web app variables from `frontend/.env.example` in the Vercel project’s Environment Variables for Production, then redeploy. The frontend’s `vercel.json` sends `/api/v1/*` requests to the existing backend through a same-origin rewrite, so the browser does not need a new backend CORS origin. The Backend and image-detection deployments remain separate.

## Running and Build Commands

Run each service using the commands above. The frontend development server is provided by Vite; the FastAPI development server is available at `http://127.0.0.1:8000` (API documentation at `/docs`). Build the frontend with `npm run build` from `frontend`. The image service provides `npm run typecheck` and `npm run service` from `image-detection`.

## Team Information

NeatCity was developed by student developers Malik Tanveer and Sohail Ahmed. See the project website's Our Team page for the available member profiles and links.

## Future Improvements

Potential next steps include improving accessibility and usability through user feedback, expanding automated workflow and integration coverage, improving AI-assisted classification evaluation, and exploring additional notification and reporting options. These are future directions and are not represented as completed features.
