# Legal Copilot — Project Documentation

**Project title:** Legal Copilot: A Bangladesh-Focused Legal Information and Document Assistance System  
**Version:** 0.6.0 (academic prototype)  
**Technology:** React + Vite, FastAPI, SQLAlchemy, SQLite, pypdf, python-docx, python-multipart  
**Repository branch:** `feature/lawyer-directory-privacy`

---

## 1. Project overview

Legal Copilot is an academic software engineering prototype designed to make selected Bangladesh legal information easier to explore. The current implementation combines a small curated legal-question retrieval demo with account authentication, private question history, a searchable demonstration lawyer directory, preparation tools, basic Bangla query matching, authenticated document text review, and an administrator-only supplementary source manager.

The system is not a law firm, legal marketplace, or substitute for professional legal advice. The lawyer directory currently contains fictional sample profiles and illustrative fees only. It does not contain verified real lawyers and it does not support appointment booking or payment.

## 2. Goals

- Present selected legal-source information in a structured, understandable interface.
- Show source metadata for retrieved legal passages and avoid generating an answer when the corpus has no suitable match.
- Provide account registration and login for personal features.
- Keep saved question history private to the authenticated account owner.
- Demonstrate lawyer discovery filters, expertise tags, consultation modes, fee units, and profile comparison without misrepresenting sample data as real.
- Help users organise documents and questions before consulting a qualified legal professional.
- Demonstrate bounded document text extraction, a limited Bangla legal query workflow, and administrator-controlled supplementary source entries.

## 3. Technology architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite, JavaScript, CSS | Dashboard, legal Q&A form, lawyer directory, filters, comparison and preparation tools |
| Backend | Python, FastAPI, Pydantic | REST API, request validation, authentication and data access |
| ORM / database | SQLAlchemy, SQLite | Users, sample lawyer profiles, private question history and administrator-managed supplementary legal sources |
| Authentication | Argon2 password hashing, JWT bearer token | Registration, login and authenticated endpoints |
| Legal retrieval | Curated JSON corpus + keyword-overlap retrieval | Retrieve selected legal passages and metadata, including a small Bangla vocabulary and prewritten Bangla notes |
| Document processing | pypdf, python-docx, Python text processing | Extract text from supported files and create a rule-based overview |
| Admin source management | FastAPI role checks + SQLAlchemy | Add, edit and deactivate supplementary legal-source entries |

**Development URLs**
- Frontend: `http://localhost:5173`
- Backend: `http://127.0.0.1:8000`
- API documentation: `http://127.0.0.1:8000/docs`

## 4. Implemented features in v0.6

### 4.1 Legal question retrieval
- Accepts a legal question through `POST /api/questions/ask`.
- Validates question length and trims surrounding whitespace.
- Uses keyword-overlap retrieval over the curated JSON corpus.
- Returns matched section notes and source metadata when relevant passages are found.
- Returns an `insufficient_source` response when the current corpus has no adequate match.
- Displays a legal information disclaimer and prototype limitations.
- Accepts English questions and a limited set of Bangla legal expressions. For supported Bangla questions, it returns prewritten Bangla notes stored alongside the selected corpus entries.

**Important technical limitation:** this is not an LLM-generated answer system. The current answer is assembled from curated plain-language notes attached to retrieved passages. The retrieval method is keyword overlap, not embedding/vector search.

### 4.2 Source metadata
- `GET /api/sources` lists the metadata loaded from the local legal-source corpus.
- Source details are displayed only when available in the stored metadata.
- The current demonstration corpus contains selected lease-related provisions from the Transfer of Property Act, 1882. It is not a complete Bangladesh legal database.

### 4.3 User registration and authentication
- `POST /api/auth/register` creates a regular user account.
- `POST /api/auth/login` verifies credentials and returns a bearer token.
- `GET /api/auth/me` returns the authenticated user's profile.
- Passwords are stored as Argon2 hashes, not plaintext.
- Public registration does not allow a client to assign itself the admin role.
- Protected requests require a valid JWT bearer token.

### 4.4 Lawyer directory and fee transparency (demonstration)
- `GET /api/lawyers` returns active directory profiles.
- Supports query filters: `q`, `expertise`, `district`, `mode`, and `max_fee`.
- `GET /api/lawyers/{lawyer_id}` returns a selected profile.
- Profile fields include expertise, sample experience, district, court label, languages, consultation mode, fee amount, fee unit, fee note, and verification status.
- The frontend supports comparing up to three sample profiles. Selected comparison snapshots remain available while the user changes directory filters.
- The sample profiles are seeded with names such as “Demo Lawyer 01” and are fictional. All fees are illustrative BDT sample amounts; they are not real quotes.
- Verification status is `demo_unverified`. No professional registration or identity check has been performed.
- No booking, messaging, payment, or appointment confirmation is implemented.

### 4.5 Private question history
- `POST /api/history` saves a question and short result summary for the authenticated user.
- `GET /api/history` returns the authenticated user's own latest history records.
- `DELETE /api/history/{history_id}` deletes one record owned by the authenticated user.
- `DELETE /api/history` deletes all history records owned by the authenticated user.
- Every history query filters by the current authenticated user's ID.
- A user cannot access another user's record by changing the record ID; a non-owned or unknown record returns 404.
- The frontend keeps the JWT in React memory for the current page session rather than writing it to local storage. Refreshing the page requires signing in again.

### 4.6 Legal issue navigator
Provides non-binding document preparation checklists for rent/tenancy, family, land/property, employment, and business/contract matters. The navigator helps organise information; it does not determine legal rights or assess a case.

### 4.7 Legal glossary
Provides searchable plain-language explanations of selected common legal terms for learning purposes. It is not a legal dictionary or an authoritative interpretation.

### 4.8 Lawyer consultation preparation checklist
Provides a tick-box checklist for arranging timelines, documents, evidence, questions about fees, professional status, and next steps before a consultation.


### 4.9 Document assistant (bounded academic demo)
- POST /api/documents/analyze accepts an authenticated upload in PDF, DOCX or TXT format, up to 5 MB.
- The endpoint extracts selectable text, returns an extractive overview, up to five text points, and keyword-based review prompts for common topics such as termination, payment, deposit, liability, renewal and dispute resolution.
- The application does not retain the upload after the request or save it to the database or permanent document storage. The multipart upload layer may use temporary spool storage while handling the request.
- Scanned/image-only PDFs are not supported because OCR is not integrated. Only the first 50 PDF pages and first 60,000 extracted characters are analysed.
- The output is not an AI summary, legal risk score, legal opinion or determination that a clause is unlawful. A matched term only prompts human review.

### 4.10 Bangla legal Q&A (limited corpus)
- POST /api/questions/ask accepts Bangla text as well as English text.
- A curated mapping translates selected Bangla words/phrases (for example, rental, tenant, agreement, notice and registration terms) into the English keyword vocabulary used by the demo corpus.
- For matched entries, the application returns stored Bangla plain-language notes. This is not machine translation, a general-purpose Bangla assistant or an LLM.
- The source corpus remains limited to selected provisions of the Transfer of Property Act, 1882. Source excerpts remain in the language stored in the corpus.

### 4.11 Administrator-only supplementary source management
- The Admin Panel is shown only when the signed-in account has the admin role.
- GET /api/admin/sources, POST /api/admin/sources, PUT /api/admin/sources/{source_id} and DELETE /api/admin/sources/{source_id} allow administrators to list, add, edit and deactivate database-managed supplementary entries.
- Every endpoint requires a valid JWT and an admin role. A normal user receives HTTP 403.
- The bundled JSON demonstration corpus is read-only in this version; the panel manages additional database entries and does not provide a source-review approval workflow.
- An initial administrator can be provisioned using ADMIN_EMAIL, ADMIN_PASSWORD and optional ADMIN_FULL_NAME values in backend/.env. The password must be at least 12 characters. Public registration cannot assign the admin role. Use a unique email that is not already registered as a normal user.

## 5. API endpoint reference

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/` | No | Basic backend status |
| GET | `/api/health` | No | Health check and loaded corpus count |
| GET | `/api/sources` | No | List loaded legal-source metadata |
| POST | `/api/questions/ask` | No | Retrieve curated passages using English or limited Bangla term matching |
| POST | `/api/documents/analyze` | Bearer token | Extract and review PDF, DOCX or TXT content in memory |
| GET | `/api/admin/sources` | Admin bearer token | List supplementary source entries |
| POST | `/api/admin/sources` | Admin bearer token | Add a supplementary source entry |
| PUT | `/api/admin/sources/{source_id}` | Admin bearer token | Edit a supplementary source entry |
| DELETE | `/api/admin/sources/{source_id}` | Admin bearer token | Deactivate a supplementary source entry |
| POST | `/api/auth/register` | No | Register a user |
| POST | `/api/auth/login` | No | Login and obtain JWT |
| GET | `/api/auth/me` | Bearer token | Current user profile |
| GET | `/api/lawyers` | No | Search/filter directory profiles |
| GET | `/api/lawyers/{lawyer_id}` | No | Retrieve one profile |
| POST | `/api/history` | Bearer token | Save a question to own history |
| GET | `/api/history` | Bearer token | List own history |
| DELETE | `/api/history/{history_id}` | Bearer token | Delete one owned history item |
| DELETE | `/api/history` | Bearer token | Delete all own history |

## 6. Data model

### User
- `id`, `full_name`, `email`, `password_hash`, `role`, `is_active`, `created_at`

### LawyerProfile
- `id`, `display_name`, `headline`, `bio`, `expertise`, `experience_years`
- `district`, `court`, `languages`, `consultation_modes`
- `fee_amount`, `fee_currency`, `fee_unit`, `fee_note`
- `verification_status`, `is_demo`, `is_active`, `created_at`

### LegalQuestionHistory
- `id`, `user_id`, `question`, `answer_summary`, `result_status`, `created_at`
- `user_id` references `users.id`; application queries enforce owner-only access.

### AdminLegalSource
- `id`, `act_title`, `act_number`, `section`, `section_title`, `excerpt`
- `plain_language_note`, `plain_language_note_bn`, `keywords_json`, `source_url`, `source_publisher`, `source_status`, `accessed_on`, `is_active`, `created_at`
- Stores supplementary source records created by administrators. The built-in JSON corpus remains bundled and read-only through the Admin Panel.

The SQLite database is created at `backend/data/legal_copilot.db` at runtime. This database file is excluded from Git by `.gitignore`.

## 7. Privacy and security design

### Implemented controls
- Password hashing with Argon2.
- JWT bearer authentication for protected endpoints.
- Public registration always creates a `user` role.
- Private history endpoints require authentication.
- History read, single-delete and bulk-delete operations are scoped to the current user ID.
- The API does not expose a general admin endpoint for reading users' private question history.
- Supplementary source-management endpoints require both authentication and the admin role.
- The initial admin account is created only from explicit environment configuration; public registration cannot set the role.
- Document analysis requires authentication and processes upload content in memory without persisting it.
- The frontend holds the access token in React state for the current page session; it does not persist it in browser local storage.
- Signing out clears the current document file selection and document-analysis result from the interface.
- History question and result-status fields are trimmed and validated before storage; whitespace-only questions are rejected.
- The local database file and environment files are ignored by Git.

### Current limitations and safeguards
- Document content is not stored, so there is no document vault, document history, ownership-based document retrieval or document deletion workflow. The upload endpoint analyses each request and does not persist document contents; temporary upload buffering may occur during request handling.
- No encryption-at-rest feature has been added to the SQLite database; do not store real sensitive legal documents or confidential case details in this academic demo.
- Local development uses HTTP on localhost. A production deployment would require HTTPS, managed secrets, hardened CORS, monitoring, backups, data-retention rules, and a security review.
- User-account deletion and automated history-retention expiry are not implemented.
- The lawyer directory is public demo data, not a verified professional listing.
- Do not enter real client secrets, passwords, OTPs, national ID details, or sensitive case documents.

## 8. Legal and ethical limitations

- The software offers general learning information, not legal advice.
- The corpus is small and incomplete. An insufficient-source result means the system does not currently have a suitable stored source; it does not mean that no law applies.
- Legal provisions may be amended or interpreted by courts. Current applicability must be checked against official materials and a qualified legal professional.
- Lawyer sample profiles and fees are fictional and must never be presented as real people, market rates, verified credentials, or available services.
- No lawyer-client relationship is created by using the application.

## 9. Features not implemented yet

The following items remain planned/future work:
- OCR for scanned/image-only files, advanced table/layout extraction, durable private document vault, document history and deletion.
- Legal-source review/approval workflow, audit history and editing of the bundled JSON corpus from the UI.
- Lawyer onboarding, identity/Bar Council verification, lawyer consent and profile management.
- Real lawyer availability, appointment booking, chat, payment and refund workflows.
- LLM integration, embeddings/vector retrieval, broad Bangla coverage, conversational answer generation and formal quality evaluation.
- Production deployment, HTTPS, monitoring, backup and penetration/security testing.

## 10. Local setup (Windows / PowerShell)

### Backend
Before starting the backend, the optional administrator account can be configured in backend/.env (never commit this file):

```dotenv
ADMIN_FULL_NAME=Legal Copilot Admin
ADMIN_EMAIL=use-a-new-admin-email@example.com
ADMIN_PASSWORD=replace-with-a-unique-password-at-least-12-characters
```
Choose a unique email that is not already registered as a regular user. Restart the backend after changing .env. The application creates the admin account at startup if it does not already exist. These example values are placeholders, not credentials.

Open a terminal in the project root:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If PowerShell blocks activation, run this only in the current terminal and activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

### Frontend
Open a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local Vite address shown in the terminal (normally `http://localhost:5173`). Keep both terminals open.

## 11. Automated tests and continuous integration

The repository includes an isolated backend regression suite in `backend/tests`. It creates a fresh in-memory SQLite database per test and does not use the developer's local `backend/data/legal_copilot.db`.

Install test dependencies and run the API suite from the project root:

```powershell
cd backend
.\\.venv\\Scripts\\Activate.ps1
python -m pip install -r requirements-dev.txt
python -m pytest -q
```

Automated coverage includes:
- Health endpoint and bundled legal corpus loading.
- English and supported Bangla Q&A plus insufficient-source fallback.
- Registration, login, current-user endpoint and prevention of public admin-role assignment.
- Private history owner isolation, cross-user deletion denial and whitespace validation.
- Lawyer directory search, filters and profile detail.
- Authenticated TXT, DOCX and PDF extraction, plus unsupported, empty and oversized upload validation.
- Admin bootstrap, role authorization, source create/list/update/deactivate and access-date validation.

GitHub Actions workflow `.github/workflows/ci.yml` runs the backend tests and the frontend production build on pushes and pull requests targeting `main` or `feature/lawyer-directory-privacy`. A workflow passing is the automated repository check; it does not replace manual testing in the Windows development environment or legal review of source content.

## 12. Manual verification checklist

1. Open `http://127.0.0.1:8000/docs` and confirm the API documentation loads.
2. Open the frontend and use **Check backend**.
3. Open **Find a lawyer** and confirm fictional profiles load.
4. Filter by expertise, district, consultation mode and maximum sample fee.
5. Select two or three sample profiles and confirm comparison updates.
6. Create a disposable test account, sign in, and ask a legal question.
7. Confirm the question is added to **My private question history**.
8. Delete one saved item and then test **Delete all** with disposable data.
9. Sign out, register/sign in as another disposable user, and confirm the first user's history is not shown.
10. Test a question outside the small legal corpus and confirm an insufficient-source response.
11. Run the frontend production build with npm run build.
12. Sign in and upload a disposable TXT, DOCX or PDF test file; confirm summary, key points and review prompts appear. Do not upload confidential documents.
13. Ask a supported Bangla lease-law question and confirm the response uses a Bangla curated note.
14. Configure a unique administrator in backend/.env, restart the API, sign in as that administrator and check the Admin Panel.
15. Add a clearly labelled sample source through the Admin Panel, ask a question that uses its keywords, then edit and deactivate the sample source.
16. Sign in as an ordinary user and confirm the admin endpoints return HTTP 403.

**Verification note:** The project owner has manually demonstrated backend health, English Q&A, supported Bangla Q&A, TXT document analysis, admin authentication, and creation/listing of a supplementary admin source. PDF/DOCX, update/deactivate, full lawyer filter/compare behavior, and user-to-user privacy isolation are covered by the automated suite and still need the CI result plus any desired local demonstration before being described as manually verified.

## 13. Version history

### v0.6.0 — Document, Bangla and admin tools
- Added authenticated PDF, DOCX and TXT text extraction with an extractive overview and keyword-based review prompts.
- Added limited Bangla keyword mapping and curated Bangla notes for the existing lease-law corpus.
- Added admin-only supplementary legal-source list/create/update/deactivate APIs and dashboard UI.
- Added optional environment-configured admin bootstrap; public registration still cannot assign the admin role.
- New v0.6 document, Bangla and admin flows require local Windows runtime validation.

### v0.5.0 — Lawyer directory and privacy prototype
- Added lawyer profile and private question-history data models.
- Added searchable lawyer directory API and fictional demo data.
- Added owner-scoped private history API.
- Added lawyer search filters and profile comparison UI.
- Added sign-in/register UI and private history controls.
- Added legal issue navigator, glossary and consultation checklist.
- Updated prototype scope, privacy and limitation documentation.

### Earlier foundation
- FastAPI backend and React/Vite frontend.
- Curated legal-source retrieval for selected lease provisions.
- Source metadata, legal disclaimer and insufficient-source fallback.
- User registration and JWT-based login.
