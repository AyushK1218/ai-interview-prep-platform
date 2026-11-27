# 🎯 AI Interview Prep Platform

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-Generative_AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-runtime-000000?style=for-the-badge&logo=bun&logoColor=white)

A full-stack interview-preparation app that turns a candidate's resume and a target job description into a personalized preparation report. It uses Google Gemini to generate role-specific interview questions, model answers, skill-gap insights, and a seven-day study plan. Reports can be revisited later, and the platform can generate a job-tailored resume PDF.

## ✨ Features

- **Account management:** Register and log in with email and password; authenticated sessions use an HTTP-only JWT cookie.
- **Resume and role analysis:** Submit a resume PDF, a job description, and an optional self-description to create a saved interview report.
- **Interview question practice:** Review five technical and five behavioral questions, each with the question's intent and a suggested answer.
- **Candidate-job match score:** View a generated score from 0 to 100 alongside the report.
- **Skill-gap insights:** See three to six identified skills and their low, medium, or high severity.
- **Seven-day preparation roadmap:** Follow a daily focus area and actionable study tasks.
- **Report history:** Browse recent plans and open a saved report.
- **Tailored resume export:** Request an ATS-friendly resume generated from the saved candidate/job information and download it as a PDF.
- **Structured AI output:** Gemini responses for interview reports are constrained and validated against a Zod schema before they are stored.

> **AI and privacy:** Resume text, self-description, and job description are sent to the configured Google Gemini API to generate content. Configure credentials for your own environment and avoid submitting information you do not want processed by that service.

## 🔄 How It Works

1. A user registers or signs in. The backend hashes passwords with `bcryptjs`, issues a one-day JWT in an HTTP-only cookie, and uses that cookie to authorize protected endpoints.
2. From the dashboard, the user provides a job description and resume PDF, with an optional self-description. The browser sends the form as `multipart/form-data`.
3. The backend extracts text from the PDF, combines it with the role and profile information, and asks Gemini for a structured report.
4. The response is validated and persisted in MongoDB with its source text and the owning user ID.
5. The dashboard lists saved reports. Opening a report loads the questions, match score, skill gaps, and preparation plan; a separate request generates a tailored resume PDF.

## 🧰 Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Axios, Sass/SCSS |
| Backend | Bun, Node.js-compatible CommonJS, Express 5 |
| Data | MongoDB, Mongoose 9 |
| Generative AI | Google GenAI SDK (`@google/genai`), Gemini 2.5 Flash for interview reports, Gemini 3 Flash Preview for resume content |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, HTTP-only cookies, token blacklist collection |
| Document and PDF processing | `pdf-parse` for resume text extraction; Puppeteer and Chromium for PDF output |
| Validation and upload | Zod, `zod-to-json-schema`, Multer |
| Deployment support | Docker and Docker Compose for the backend; Vercel rewrite configuration for the frontend |

## 🏗️ Architecture

The repository is split into two independently installable applications:

- **Frontend:** A Vite single-page app with authentication and interview features. Axios sends credentialed requests to the backend; the API URL can be configured with `VITE_API_URL`.
- **Backend:** An Express API that owns authentication, PDF text extraction, Gemini requests, report persistence, and resume PDF generation.
- **MongoDB:** Stores user accounts, blacklisted tokens, and interview reports. Each report is associated with its user.
- **Google Gemini:** Generates the report and resume content. Interview-report JSON is validated by both the model response schema and Zod before persistence.

## 📡 API Reference

The backend listens on `PORT` (default `3000`). Protected endpoints require the session cookie created during login or registration. The frontend is configured to send credentials with API requests.

### Authentication — `/api/auth`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create an account with `username`, `email`, and `password`. |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password`; sets the session cookie. |
| `GET` | `/api/auth/logout` | Public | Blacklist the current cookie token and clear the cookie. |
| `GET` | `/api/auth/get-me` | Authenticated | Return the current user's basic profile. |

### Interview reports — `/api/interview`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/interview/` | Authenticated | Generate and save a report. Send `jobDescription`, optional `selfDescription`, and a PDF file in the `resume` form field as `multipart/form-data`. |
| `GET` | `/api/interview/` | Authenticated | List the signed-in user's reports, newest first. |
| `GET` | `/api/interview/report/:interviewId` | Authenticated | Fetch one report belonging to the signed-in user. |
| `POST` | `/api/interview/resume/pdf/:interviewReportId` | Authenticated | Generate and return a PDF resume for a saved report. |

A generated interview report contains a job title, match score, five technical questions, five behavioral questions, three to six skill gaps, and a seven-day preparation plan with three to five tasks per day.

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed (the project scripts and lockfiles use Bun).
- A MongoDB connection string, either a local MongoDB instance or a hosted deployment.
- A Google AI Studio API key with access to the configured Gemini models.
- Chromium/Chrome available to Puppeteer when generating resume PDFs. Docker deployment includes Chromium configuration.

### 1. Clone the repository

```bash
git clone https://github.com/AyushK1218/ai-interview-prep-platform.git
cd ai-interview-prep-platform
```

### 2. Configure and run the backend

```bash
cd Backend
cp .env.example .env
```

Set the following values in `Backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ai-interview-prep
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_GENAI_API_KEY=your-google-ai-studio-api-key
FRONTEND_URL=http://localhost:5173
PORT=3000

# Optional: use a system-installed Chrome/Chromium for PDF generation
PUPPETEER_EXECUTABLE_PATH=/path/to/chrome-or-chromium
# Optional: skip Puppeteer's bundled Chromium download when using system Chromium
PUPPETEER_SKIP_DOWNLOAD=true
```

Install dependencies and start the API:

```bash
bun install
bun run dev
```

The API is available at `http://localhost:3000`; `GET /` returns a basic service status message. `FRONTEND_URL` is used by the backend CORS allowlist. The backend also allows the local development origins `http://localhost:5173` and `http://localhost:3000`.

### 3. Configure and run the frontend

In a second terminal:

```bash
cd Frontend
bun install
```

The frontend defaults to `http://localhost:3000` for the API. To use a different backend URL, create `Frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Start the Vite development server:

```bash
bun run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`), then register or log in to create an interview plan.

### Production build and lint

From `Frontend/`:

```bash
bun run build
bun run lint
bun run preview
```

### Run the backend with Docker Compose

Configure `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, and `GOOGLE_GENAI_API_KEY` in the environment (or a Compose-compatible `.env` file), then run from `Backend/`:

```bash
docker compose up --build
```

The Compose configuration publishes the API on port `3000` and configures the Chromium executable path used by Puppeteer.

## 📂 Project Structure

```text
ai-interview-prep-platform/
├── Backend/
│   ├── server.js                         # Loads environment, connects MongoDB, starts Express
│   ├── package.json                      # Backend scripts and dependencies
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── src/
│       ├── app.js                        # Express setup, CORS, and route mounting
│       ├── config/database.js            # MongoDB connection
│       ├── controllers/
│       │   ├── auth.controller.js        # Registration, login, logout, current user
│       │   └── inteview.controller.js    # Report and resume-PDF request handlers
│       ├── middlewares/
│       │   ├── auth.middleware.js        # JWT authentication and blacklist checks
│       │   └── file.middleware.js         # Resume file upload handling
│       ├── models/
│       │   ├── user.model.js             # User account model
│       │   │   ├── blacklist.model.js    # Revoked JWT records
│       │   │   └── interviewReport.model.js # Saved interview reports
│       ├── routes/
│       │   ├── auth.routes.js             # /api/auth endpoints
│       │   └── inteview.routes.js         # /api/interview endpoints
│       └── services/
│           └── ai.service.js              # Gemini generation, schema checks, and PDF rendering
└── Frontend/
    ├── package.json                      # Frontend scripts and dependencies
    ├── vite.config.js
    ├── vercel.json                       # Frontend deployment rewrites
    └── src/
        ├── App.jsx                       # Application root
        ├── app.routes.jsx                # Login, registration, dashboard, report routes
        ├── main.jsx                      # React entry point
        ├── features/
        │   ├── auth/                     # Auth context, pages, hooks, and API services
        │   └── interview/                # Dashboard, report views, hooks, and API services
        └── style/                        # Shared styling
```

## 🔐 Security and Configuration Notes

- Keep `.env` files and API credentials out of version control; `.env.example` lists the backend variables.
- Passwords are stored as bcrypt hashes. Authentication cookies are HTTP-only and configured as secure, cross-site cookies; deployments must use HTTPS and configure `FRONTEND_URL` to the exact frontend origin.
- CORS is restricted to the configured frontend URL plus the local development origins.
- Report retrieval is scoped to the authenticated user. Treat generated interview content as AI-generated suggestions and verify it against the candidate's actual experience.

## 📄 License

No license file is currently included in this repository. Add a `LICENSE` file if you intend to distribute the project under a specific license.
