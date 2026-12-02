# Legal Copilot — শুরু করার গাইড (Windows / PowerShell)

এই branch-এর prototype version হলো **v0.5.0**। এতে React/Vite frontend, FastAPI backend, SQLite database, user authentication, lawyer directory demo, private question history এবং legal preparation tools আছে।

সম্পূর্ণ feature scope, API list, privacy design, limitations এবং test checklist দেখতে [PROJECT_DOCUMENTATION_v0.5.md](./PROJECT_DOCUMENTATION_v0.5.md) পড়ো।

## ১) Project folder

VS Code-এ project root folder open করো। উদাহরণ:

```powershell
cd "D:\8 semester\Software Engineering Design Capstone Project\legal_copilot_starter\legal_copilot_starter"
```

## ২) Backend চালু করো

প্রথম terminal-এ:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Virtual environment আগে থেকেই থাকলে আবার `py -m venv .venv` চালানোর দরকার নেই; activate করে server চালাও।

PowerShell activation block করলে current terminal-এ:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Browser-এ check:
- Backend: http://127.0.0.1:8000
- Swagger API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health

Backend terminal বন্ধ কোরো না।

## ৩) Frontend চালু করো

দ্বিতীয় terminal-এ project root থেকে:

```powershell
cd frontend
npm install
npm run dev
```

Terminal-এ যে URL দেখাবে (সাধারণত http://localhost:5173), সেটি browser-এ খোলো। Frontend server আগে থেকেই চালু থাকলে নতুন করে আরেকটি Vite server চালাবে না; existing tab refresh করো।

## ৪) নতুন feature কীভাবে check করবে

1. **Check backend** চাপো; Connected দেখানো উচিত।
2. **Find a lawyer** section-এ sample profile load হওয়া উচিত।
3. Expertise, district, mode এবং maximum sample fee দিয়ে filter test করো।
4. সর্বোচ্চ তিনটি demo profile compare করো।
5. **My private question history** থেকে disposable account register/sign in করো।
6. Signed-in অবস্থায় legal question submit করলে সেটি নিজের history-তে save হওয়ার কথা।
7. একটি history item delete করো, তারপর test account-এর data দিয়ে Delete all পরীক্ষা করো।
8. Sign out করে অন্য disposable user দিয়ে sign in করে আগের user-এর history দেখা যায় কি না যাচাই করো—দেখা যাওয়ার কথা নয়।
9. Legal issue navigator, glossary এবং consultation checklist ব্যবহার করে দেখো।
10. Legal corpus-এর বাইরে প্রশ্ন করলে insufficient-source response আসা উচিত।

## ৫) API endpoint

- `POST /api/auth/register` — account তৈরি
- `POST /api/auth/login` — login / JWT
- `GET /api/auth/me` — current user
- `GET /api/lawyers` — lawyer directory search/filter
- `GET /api/lawyers/{lawyer_id}` — একটি profile
- `POST /api/history` — নিজের history save
- `GET /api/history` — নিজের history দেখা
- `DELETE /api/history/{history_id}` — নিজের একটি record delete
- `DELETE /api/history` — নিজের সব history delete
- `POST /api/questions/ask` — curated legal-source retrieval

API request/response দেখতে http://127.0.0.1:8000/docs খোলো।

## ৬) গুরুত্বপূর্ণ সতর্কতা

- Lawyer profiles ও fee সম্পূর্ণ fictional demo data; বাস্তব lawyer, credential, market fee বা available appointment হিসেবে দেখাবে না।
- Lawyer booking/payment এখনো implemented নয়।
- Q&A এখন keyword retrieval + curated source summary; LLM-generated answer বা vector RAG নয়।
- Legal corpus ছোট; এটি সম্পূর্ণ Bangladesh law database নয়।
- Real client secret, password, OTP, NID বা sensitive legal documents এই academic prototype-এ দেবে না।
- `.env`, `.venv`, `node_modules`, এবং SQLite `.db` file GitHub-এ push করবে না।
- সব feature local machine-এ test করার পরই presentation-এ verified বলবে।

## ৭) Production build check

Frontend terminal থেকে:

```powershell
npm run build
```

Detailed manual QA checklist ও architecture: [PROJECT_DOCUMENTATION_v0.5.md](./PROJECT_DOCUMENTATION_v0.5.md)
