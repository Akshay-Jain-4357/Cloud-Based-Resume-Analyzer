# ResumeIQ AI – Cloud-Based AI Resume Analyzer

ResumeIQ AI is an end-to-end, production-ready **Cloud-Based Resume Analysis** platform. It extracts core resume structures, profiles matching keywords against custom job descriptions, evaluates alignment based on an ATS score, and suggests content optimizations.

---

## Technical Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Recharts (Strict Light Theme Only).
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, JWT, Local Upload Fallback.
- **ML / NLP Service**: Python (FastAPI), spaCy, Scikit-learn (Similarity mapping).
- **Database**: PostgreSQL (Prisma Client).
- **Deployment & Cloud**: Docker-Compose orchestration, AWS S3 Client integrations.

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.10+
- PostgreSQL or Docker installed

### Setup & Run (Local Development)

1. **Launch Python ML Service**:
   ```bash
   cd ml-service
   pip install -r requirements.txt
   python -m uvicorn app.main:app --port 8000 --reload
   ```

2. **Setup Node Backend**:
   ```bash
   cd backend
   npm install
   # Create a .env file and run migrations
   npx prisma db push
   npm run dev
   ```

3. **Launch React Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Setup using Docker Compose
```bash
docker-compose up --build
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Key Features

1. **Resume Parser**: PDF/DOCX text extraction to fetch names, email, phone, links, skills, and experience structures.
2. **ATS Matcher**: Compares resumes against job descriptions to extract missing keywords and compute alignment percentages.
3. **Compare Panel**: Evaluates side-by-side performance differences between multiple candidate resumes.
4. **Historical Reports**: Tracks progress history, score averages, and allows deleting old reports.
5. **Admin controls**: Global overview logs, user registries, and ML API status verification.
