# Legal Copilot

**A Bangladesh-focused legal information and document assistance academic prototype**

Legal Copilot helps users explore a small curated set of Bangladesh lease-law materials, prepare for a legal consultation, extract text from sample documents, and manage their own saved question history. It also includes a fictional lawyer directory and an administrator-only tool for adding supplementary legal-source records.

> **Important:** This is an academic prototype, not legal advice or a production legal service. Its legal corpus is incomplete. The lawyer profiles and fees are fictional. Do not upload confidential client documents or rely on the output to make legal decisions.

## Features in the current prototype

- **Legal Q&A:** keyword-based retrieval over selected provisions of the Transfer of Property Act, 1882, with source metadata and an insufficient-source fallback.
- **Bangla Q&A:** limited Bangla term matching and prewritten Bangla notes for selected lease-law questions.
- **Document Assistant:** authenticated PDF, DOCX and TXT text extraction (5 MB maximum), an extractive overview, key text points and keyword-based review prompts.
- **Authentication and private history:** registration, login, JWT-protected endpoints, and owner-scoped question history.
- **Lawyer directory demo:** six fictional profiles, filters and comparison of up to three profiles.
- **Admin source management:** role-protected add, list, edit and deactivate operations for supplementary database records.
- **Preparation tools:** issue navigator, legal glossary and consultation checklist.

## Technology

| Component | Stack |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI, Pydantic |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT bearer tokens, Argon2 password hashing |
| Document extraction | pypdf, python-docx, python-multipart |
| Automated tests | pytest, FastAPI TestClient, httpx |

## Run locally on Windows

### 1. Configure the backend

Open PowerShell at the repository root:

```powershell
Copy-Item backend/.env.example backend/.env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Copy the generated value into `SECRET_KEY` in `backend/.env`. Never commit this file.

To enable the Admin Panel, set a unique admin email and a password of at least 12 characters in the same file:

```dotenv
ADMIN_FULL_NAME=Legal Copilot Admin
ADMIN_EMAIL=your-unique-admin@example.com
ADMIN_PASSWORD=replace-with-a-unique-password
```

Use an email that is not already registered as a normal user. Public registration cannot create admin accounts.

### 2. Start the backend

In the first PowerShell terminal:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend URLs:

- API: http://127.0.0.1:8000
- Swagger: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/api/health

### 3. Start the frontend

Open a second terminal at the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open the local Vite URL shown in the terminal (normally http://localhost:5173). Keep both terminals running. If Vite reports that another dev process is already running, use the existing browser tab instead of starting another instance.

## Automated verification

From the repository root:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
python -m pytest -q
```

The backend tests use a fresh in-memory SQLite database and cover authentication, user-role protection, private-history isolation, legal Q&A and fallback, lawyer search, PDF/DOCX/TXT extraction, upload validation, and admin source create/update/deactivate flows.

Build the frontend from a separate terminal:

```powershell
cd frontend
npm ci
npm run build
```

GitHub Actions runs the backend test suite and frontend production build for pushes and pull requests targeting `main` or `feature/lawyer-directory-privacy`.

## API overview

| Method | Route | Access |
|---|---|---|
| GET | `/api/health` | Public |
| GET | `/api/sources` | Public |
| POST | `/api/questions/ask` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/lawyers` | Public |
| GET | `/api/lawyers/{lawyer_id}` | Public |
| GET/POST/DELETE | `/api/history` | Signed in; owner-scoped |
| DELETE | `/api/history/{history_id}` | Signed in; owner-scoped |
| POST | `/api/documents/analyze` | Signed in |
| GET/POST | `/api/admin/sources` | Admin |
| PUT/DELETE | `/api/admin/sources/{source_id}` | Admin |

See the interactive Swagger documentation at http://127.0.0.1:8000/docs for request schemas and responses.

## Important limitations

- Legal Q&A uses keyword overlap and curated source notes. **No LLM generation, embedding model or vector database is integrated.**
- Bangla matching covers a small curated vocabulary and stored Bangla notes; it is not a general-purpose Bangla assistant.
- The legal corpus contains selected lease provisions only, not all Bangladesh laws. Source currency and legal applicability need independent review.
- Document processing is extractive and keyword-based, not legal advice, an AI legal opinion or a risk score. Scanned/image-only PDF OCR is not supported. Uploads are not stored permanently by the application, though temporary request buffering may occur.
- Lawyer profiles are fictional demo records; identity verification, lawyer onboarding, booking, chat and payments are not implemented.
- Admin tools manage supplementary database entries only. The bundled JSON seed corpus is read-only in the UI and there is no source-approval workflow.
- The project is for local academic demonstration. Production use would require HTTPS, managed secrets, hardened deployment configuration, monitoring, backups, retention rules, legal-source governance and an independent security review.

## Project documentation

- [Bangla Windows setup guide](START_HERE_BANGLA.md)
- [Detailed project documentation, data model, privacy design and QA checklist](PROJECT_DOCUMENTATION_v0.6.md)
