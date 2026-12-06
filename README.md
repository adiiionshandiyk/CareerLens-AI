# CareerLens AI

**AI-Powered Resume Intelligence & Job Matching Platform**

![Python](https://img.shields.io/badge/Python-3.10-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-MVP%20%2F%20Prototype-orange)
![License](https://img.shields.io/badge/License-MIT-green)

> **Disclaimer:** CareerLens AI is an educational / portfolio MVP. Match scores are heuristic compatibility indicators, not hiring probabilities, and the tool must not be used to make real hiring decisions.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Match Score Methodology](#match-score-methodology)
- [Security Notes](#security-notes)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

CareerLens AI helps job seekers understand how well their resume aligns with a specific job description. Users upload a PDF resume, paste a job description, and receive an estimated compatibility score, a list of matched and missing skills, improvement recommendations, and personalized interview questions.

**Intended audience:** students, fresh graduates, job seekers, and early-career developers.

**Current status:** functional MVP. The main workflow runs end to end locally. It is not production-hardened.

---

## Key Features

**Implemented and tested locally**

- **Resume upload and extraction:** upload a PDF, extract its text with PyMuPDF, and use an LLM to produce structured data (name, email, phone, skills, education, experience, certifications, projects).
- **AI resume analysis:** Groq-hosted LLM inference, with output validated by Pydantic models.
- **Job description analyzer:** paste a job description and extract title, company, required and preferred skills, responsibilities, required experience, and education requirements.
- **Resume-job matching engine:** semantic similarity via Sentence Transformers (`all-MiniLM-L6-v2`) and cosine similarity, combined with exact, case-insensitive skill matching.
- **Match score:** an overall score with matched and missing skills (see [methodology](#match-score-methodology)).
- **Recommendations:** suggestions derived from missing required skills.
- **Interview preparation:** five personalized questions based on the resume and the selected job description.
- **Frontend dashboard:** Overview, Resume Analyzer, Job Matcher, Interview Prep, Analysis History, Settings, and a backend connection status indicator.

**Not currently implemented**

PostgreSQL-backed storage, authentication, persistent user-specific history, production deployment, skill synonym matching, interview difficulty levels with sample answers, and CI/CD. See the [roadmap](#roadmap).

---

## Screenshots

| Dashboard | Resume Analyzer |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Resume Analyzer](docs/screenshots/resume-analyzer.png) |

| Resume Analysis | Job Matcher |
|---|---|
| ![Resume Analysis](docs/screenshots/resume-analysis.png) | ![Job Matcher](docs/screenshots/job-matcher.png) |

| Match Results | Interview Prep |
|---|---|
| ![Match Results](docs/screenshots/match-results.png) | ![Interview Prep](docs/screenshots/interview-prep.png) |

No public live demo is available at this time.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Python 3.10, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React |
| LLM | Groq API, model `openai/gpt-oss-120b` |
| Embeddings and similarity | Sentence Transformers (`all-MiniLM-L6-v2`), scikit-learn (cosine similarity) |
| PDF processing | PyMuPDF |
| Other backend libraries | python-multipart, python-dotenv, httpx, pytest |
| Installed, not yet integrated | SQLAlchemy, Alembic, Psycopg |

> SQLAlchemy, Alembic, and Psycopg are installed in preparation for database support. A PostgreSQL integration is **not** active in the current MVP.

---

## Architecture Overview

```
React + TypeScript (Vite)
        |  Axios (REST)
        v
FastAPI  (app/api/v1)
        |
        v
Services layer (app/services)
   |- pdf_service        -> PyMuPDF text extraction
   |- llm_service        -> Groq LLM calls (structured output)
   |- job_service        -> job description analysis
   |- matching_service   -> embeddings + cosine similarity + skill matching
   |- interview_service  -> interview question generation
        |
        v
Pydantic schemas (app/schemas) validate requests and responses
```

---

## Project Structure

```
CareerLens-AI/
├── app/
│   ├── main.py
│   ├── api/v1/            # resume.py, jobs.py, matching.py, interview.py
│   ├── core/              # config.py
│   ├── schemas/           # resume.py, job.py, match.py, interview.py
│   ├── services/          # pdf, llm, job, matching, interview services
│   ├── models/            # reserved for database models
│   ├── repositories/      # reserved for data access logic
│   └── utils/
├── CareerLens-Frontend/
│   ├── src/               # components, context, lib, pages, services, types
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
├── docs/screenshots/
├── tests/
├── uploads/               # local upload storage (contents are git-ignored)
├── logs/                  # application logs (contents are git-ignored)
├── .env.example
├── requirements.txt
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.10
- Node.js and npm
- Git
- A [Groq API key](https://console.groq.com/)

### Backend (Windows PowerShell)

```powershell
git clone https://github.com/adiiionshandiyk/CareerLens-AI.git
cd CareerLens-AI

python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

Copy-Item .env.example .env
# Open .env and set GROQ_API_KEY to your real key

uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Swagger docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

On macOS / Linux, activate the environment with `source venv/bin/activate` and copy the env file with `cp .env.example .env`.

> The first run downloads the Sentence Transformers model, which may take a while.

### Frontend

In a separate terminal:

```powershell
cd CareerLens-Frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The app runs at http://localhost:5173. For a production build, run `npm run build`.

---

## Environment Variables

**Backend (`.env` in the project root)**

| Variable | Description |
|---|---|
| `APP_NAME` | Application name |
| `APP_VERSION` | Application version |
| `DEBUG` | Debug mode flag |
| `GROQ_API_KEY` | Groq API key used for LLM inference |
| `DATABASE_URL` | Reserved for future database support (unused in the current MVP) |

**Frontend (`CareerLens-Frontend/.env`)**

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend base URL, e.g. `http://127.0.0.1:8000` |

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Welcome message |
| GET | `/health` | Backend health check |
| POST | `/api/v1/resume/upload` | Upload a PDF and extract structured resume information |
| POST | `/api/v1/jobs/analyze` | Analyze a pasted job description |
| POST | `/api/v1/matching/analyze` | Compare a resume against a job description |
| POST | `/api/v1/interview/generate` | Generate personalized interview questions |

Interactive documentation is available at `/docs` while the backend is running.

---

## Match Score Methodology

```
Overall Match Score = (0.70 x Semantic Similarity) + (0.30 x Skill Match Percentage)
```

- **Semantic similarity:** cosine similarity between Sentence Transformers embeddings (`all-MiniLM-L6-v2`) of the resume and the job description.
- **Skill match percentage:** share of the job's skills found in the resume using exact, case-insensitive matching.

The weights are a heuristic chosen for this MVP. The score has not been scientifically validated and does not predict hiring outcomes.

---

## Security Notes

- Never commit `.env` or any real API key. Only `.env.example` with placeholders belongs in the repository.
- Uploaded resumes contain personal data. The `uploads/` directory is git-ignored; do not commit real resumes.
- Resume text is sent to a third-party LLM provider (Groq) for processing. Avoid uploading sensitive documents you are not comfortable sharing.

---

## Limitations

- Skill matching is exact and case-insensitive, so synonyms (for example "JS" and "JavaScript") are not recognized.
- Analysis history is not persisted per user; there is no authentication or database storage yet.
- Output quality depends on the LLM and on the quality of the PDF text extraction. Scanned or image-only PDFs are not supported.
- A comprehensive automated test suite has not been established.
- Not deployed and not production-hardened.

---

## Roadmap

- [ ] PostgreSQL persistence for analyses and history
- [ ] User authentication and authorization
- [ ] Skill synonym and taxonomy matching
- [ ] Interview difficulty levels and sample answers
- [ ] Automated test coverage
- [ ] CI/CD pipeline
- [ ] Deployment

---

## License

Released under the MIT License. See [LICENSE](LICENSE) for details.
