# Legal Copilot — শুরু করার গাইড (Windows)

এটি Legal Copilot-এর প্রথম starter codebase। এতে React frontend এবং FastAPI backend-এর একটি ছোট working foundation আছে। এখনো AI/RAG, login, database, document analysis বা legal-source verification যোগ করা হয়নি।

## ১) আগে যা install থাকতে হবে

- **Python:** Python 3.12 বা নতুন stable version। Install করার সময় PATH/commands enable করার option থাকলে সেটি enable করো।
- **Node.js:** Node.js 22.12+ (LTS recommended)। Vite-এর বর্তমান গাইড অনুযায়ী Node.js 20.19+ অথবা 22.12+ প্রয়োজন।
- **VS Code:** Project folder open করার জন্য।

Install-এর পরে VS Code terminal খুলে version check করো:

```powershell
py --version
node --version
npm --version
```

কোনো command কাজ না করলে আগে Python/Node.js installation এবং PATH ঠিক করতে হবে।

## ২) Backend চালু করো

VS Code-এ `backend` folder open করে Terminal > New Terminal নির্বাচন করো। PowerShell-এ একটার পর একটা command চালাও:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

PowerShell যদি virtual environment activate করতে বাধা দেয়, শুধু ওই terminal window-তে এই command চালিয়ে আবার activation command দাও:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Backend ঠিকমতো চালু হলে terminal-এ server address দেখাবে। Browser-এ এই দুটো URL খুলো:

- http://127.0.0.1:8000 — backend message
- http://127.0.0.1:8000/docs — API documentation

Backend terminal বন্ধ কোরো না।

## ৩) Frontend চালু করো

VS Code-এ আরেকটি terminal খোলো। Project-এর `frontend` folder-এ যাও:

```powershell
cd frontend
npm install
npm run dev
```

Terminal-এ যে local address দেখাবে (সাধারণত http://localhost:5173), সেটি browser-এ খোলো।

## ৪) Frontend ও Backend connection test

দুটি terminal-ই চালু রাখো। Legal Copilot page-এ **Check backend** button চাপো।

- `Connected` দেখালে React frontend FastAPI backend-এ request পাঠাতে পারছে।
- `Not connected` দেখালে backend terminal চালু আছে কি না এবং `http://127.0.0.1:8000/api/health` খুলছে কি না দেখো।

## ৫) আজকের কাজ শেষ হলে

আজকের milestone হলো frontend page দেখা এবং backend connection `Connected` করা। এটি project skeleton মাত্র; AI answer বা legal citation এখনো কাজ করে না।

পরের ধাপে আমরা database, User/Admin authentication এবং প্রথম legal-source dataset তৈরি করব। তারপর RAG retrieval, source citations এবং insufficient-source fallback যোগ করব।

## ৬) GitHub-এ দেওয়ার আগে

- `node_modules` commit করবে না।
- `.venv` commit করবে না।
- API key বা password কখনো GitHub-এ push করবে না।
- এই starter-এ কোনো API key নেই।
