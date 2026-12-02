import { useEffect, useMemo, useState } from 'react';

const API = 'http://127.0.0.1:8000';
const issueGuides = [
  { id: 'rent', title: 'Rent and tenancy', subtitle: 'ভাড়া, চুক্তি, নোটিশ', description: 'Collect the rental agreement, payment receipts, written notices and key dates. The current legal corpus covers selected lease provisions only; this guide is an organiser, not a legal conclusion.', items: ['Written rental agreement', 'Rent receipts or payment records', 'Notices and messages with dates', 'Landlord/tenant names and property address'] },
  { id: 'family', title: 'Family matters', subtitle: 'বিয়ে, তালাক, ভরণপোষণ', description: 'Family matters may depend on applicable personal law and the facts. Collect relevant certificates, notices and dates, then seek advice from a qualified lawyer.', items: ['Marriage or relevant civil documents', 'Any notice or court document', 'Important dates and event timeline', 'Questions about children or financial support'] },
  { id: 'land', title: 'Land and property', subtitle: 'জমি, দলিল, মালিকানা', description: 'Keep copies of deeds, khatian/record information, mutation and tax receipts for professional review. Do not rely on a single photocopy or verbal statement.', items: ['Deed and registration details', 'Khatian / record-of-rights information', 'Mutation and land tax receipts', 'Timeline of possession and disputes'] },
  { id: 'work', title: 'Employment matters', subtitle: 'চাকরি, বেতন, বরখাস্ত', description: 'Preserve your appointment letter, payslips, attendance records and written communications. Deadlines and remedies depend on the applicable law and facts.', items: ['Appointment letter and job terms', 'Payslips and attendance records', 'Termination or warning letter', 'Emails/messages and key dates'] },
  { id: 'business', title: 'Business and contracts', subtitle: 'চুক্তি, পার্টনারশিপ, পাওনা', description: 'Keep the signed contract and every amendment, invoice, payment proof and relevant communication. Do not sign an unclear document under pressure.', items: ['Signed agreement and amendments', 'Invoices and payment records', 'Company or trade documents', 'Disputed clauses or obligations'] },
];
const glossary = [
  ['Affidavit', 'A written statement of facts sworn or affirmed before an authorised person.'],
  ['Bail', 'A legal arrangement allowing an accused person to remain out of custody subject to conditions while proceedings continue.'],
  ['Cause of action', 'The facts that give a person a legal basis to bring a claim.'],
  ['Deed', 'A formal legal document used to record or create certain rights or transactions.'],
  ['Jurisdiction', 'The legal authority of a court or body to hear and decide a matter.'],
  ['Mediation', 'A process where a neutral person helps parties try to reach an agreement.'],
  ['Plaintiff', 'The person who starts a civil case by filing a claim.'],
  ['Respondent', 'The person or party required to respond to an application or proceeding.'],
  ['Tenant', 'A person who occupies or rents property under an arrangement with a landlord.'],
  ['Affirmation', 'A solemn declaration made instead of taking an oath.'],
];
const preparation = [
  'Write a short timeline with dates and places.',
  'Bring original documents and keep a separate copy set.',
  'Arrange messages, emails, receipts and notices by date.',
  'Write down what outcome you are seeking.',
  'Ask about the lawyer’s relevant experience and professional status.',
  'Ask the exact fee, session length, extra charges and payment terms.',
  'Ask about possible next steps, risks and expected timelines.',
  'Do not share passwords, OTPs or unnecessary sensitive information.',
];

function Heading({ kicker, title, note }) {
  return <div className="section-heading"><div><div className="section-kicker">{kicker}</div><h2>{title}</h2></div>{note && <span className="section-note">{note}</span>}</div>;
}
function Feature({ number, title, description, status }) {
  return <article className="feature-card"><div className="feature-topline"><span className="feature-number">{number}</span><span className="status-pill">{status}</span></div><h3>{title}</h3><p>{description}</p></article>;
}

export default function App() {
  const [connection, setConnection] = useState('not-checked');
  const [serverMessage, setServerMessage] = useState('The backend has not been checked yet.');
  const [checking, setChecking] = useState(false);
  const [question, setQuestion] = useState('');
  const [questionResult, setQuestionResult] = useState(null);
  const [questionError, setQuestionError] = useState('');
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [historySaveMessage, setHistorySaveMessage] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState('');
  const [lawyers, setLawyers] = useState([]);
  const [lawyerLoading, setLawyerLoading] = useState(true);
  const [lawyerError, setLawyerError] = useState('');
  const [searchLawyer, setSearchLawyer] = useState('');
  const [expertiseFilter, setExpertiseFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [compareIds, setCompareIds] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState('rent');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [checkedPrepItems, setCheckedPrepItems] = useState([]);

  async function checkBackend() {
    setChecking(true); setConnection('checking'); setServerMessage('Connecting to the backend...');
    try {
      const response = await fetch(API + '/api/health');
      if (!response.ok) throw new Error('Server returned ' + response.status);
      const data = await response.json();
      setConnection('connected'); setServerMessage(data.message || 'Backend connection successful.');
    } catch {
      setConnection('error'); setServerMessage('Could not connect. Make sure FastAPI is running on http://127.0.0.1:8000.');
    } finally { setChecking(false); }
  }

  async function loadHistory(token) {
    setHistoryError('');
    try {
      const response = await fetch(API + '/api/history', { headers: { Authorization: 'Bearer ' + token } });
      if (!response.ok) throw new Error(response.status === 401 ? 'Session expired. Please sign in again.' : 'Could not load your private history.');
      setHistory(await response.json());
    } catch (error) { setHistoryError(error.message); setHistory([]); }
  }
  useEffect(() => { if (authToken) loadHistory(authToken); else setHistory([]); }, [authToken]);

  async function submitAuth(event) {
    event.preventDefault(); setAuthError(''); setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const registerResponse = await fetch(API + '/api/auth/register', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ full_name: fullName.trim(), email: email.trim(), password }),
        });
        const registerData = await registerResponse.json();
        if (!registerResponse.ok) throw new Error(registerData.detail || 'Registration failed.');
      }
      const loginResponse = await fetch(API + '/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const loginData = await loginResponse.json();
      if (!loginResponse.ok) throw new Error(loginData.detail || 'Sign in failed.');
      setAuthToken(loginData.access_token); setCurrentUser(loginData.user); setPassword('');
    } catch (error) { setAuthError(error.message || 'Could not authenticate.'); }
    finally { setAuthBusy(false); }
  }
  function signOut() { setAuthToken(''); setCurrentUser(null); setHistory([]); setHistoryError(''); setHistorySaveMessage(''); }

  async function submitQuestion(event) {
    event.preventDefault(); setQuestionError(''); setQuestionResult(null); setHistorySaveMessage('');
    const cleaned = question.trim();
    if (cleaned.length < 5) { setQuestionError('Please enter a question with at least 5 characters.'); return; }
    setSubmittingQuestion(true);
    try {
      const response = await fetch(API + '/api/questions/ask', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ question: cleaned }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'The request could not be completed.');
      setQuestionResult(data);
      if (authToken) {
        try {
          const saved = await fetch(API + '/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + authToken },
            body: JSON.stringify({ question: cleaned, answer_summary: (data.answer || data.message || '').slice(0, 4000), result_status: data.status || 'unknown' }),
          });
          if (saved.ok) { setHistorySaveMessage('Saved to your private account history.'); await loadHistory(authToken); }
          else { const err = await saved.json(); setHistorySaveMessage(err.detail || 'Answer shown, but private history could not be saved.'); }
        } catch { setHistorySaveMessage('Answer shown, but private history could not be saved.'); }
      } else setHistorySaveMessage('Sign in to save this question. This answer has not been saved.');
    } catch (error) { setQuestionError(error.message || 'Could not send the question.'); }
    finally { setSubmittingQuestion(false); }
  }

  async function deleteHistoryItem(itemId) {
    if (!window.confirm('Delete this saved question from your account history?')) return;
    try {
      const response = await fetch(API + '/api/history/' + itemId, { method: 'DELETE', headers: { Authorization: 'Bearer ' + authToken } });
      if (!response.ok) throw new Error('Could not delete this history item.');
      setHistory((items) => items.filter((item) => item.id !== itemId));
    } catch (error) { setHistoryError(error.message); }
  }
  async function deleteAllHistory() {
    if (!window.confirm('Delete all your saved question history? This cannot be undone.')) return;
    try {
      const response = await fetch(API + '/api/history', { method: 'DELETE', headers: { Authorization: 'Bearer ' + authToken } });
      if (!response.ok) throw new Error('Could not delete your history.');
      setHistory([]); setHistorySaveMessage('Your saved question history has been deleted.');
    } catch (error) { setHistoryError(error.message); }
  }

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (searchLawyer.trim()) params.set('q', searchLawyer.trim());
    if (expertiseFilter) params.set('expertise', expertiseFilter);
    if (districtFilter) params.set('district', districtFilter);
    if (modeFilter) params.set('mode', modeFilter);
    if (maxFee !== '') params.set('max_fee', maxFee);
    setLawyerLoading(true); setLawyerError('');
    fetch(API + '/api/lawyers?' + params.toString(), { signal: controller.signal })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.detail || 'Could not load directory.'); setLawyers(data); })
      .catch((error) => { if (error.name !== 'AbortError') setLawyerError(error.message); })
      .finally(() => setLawyerLoading(false));
    return () => controller.abort();
  }, [searchLawyer, expertiseFilter, districtFilter, modeFilter, maxFee]);

  const comparedLawyers = useMemo(() => lawyers.filter((lawyer) => compareIds.includes(lawyer.id)), [lawyers, compareIds]);
  function toggleCompare(id) {
    setCompareIds((items) => items.includes(id) ? items.filter((item) => item !== id) : items.length < 3 ? [...items, id] : items);
  }
  const chosenIssue = issueGuides.find((issue) => issue.id === selectedIssue) || issueGuides[0];
  const filteredGlossary = glossary.filter((item) => (item[0] + ' ' + item[1]).toLowerCase().includes(glossarySearch.toLowerCase()));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark">LC</div><div><div className="brand-name">Legal Copilot</div><div className="brand-caption">LEGAL INFORMATION ASSISTANT</div></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          <a className="nav-link active" href="#overview"><span>▦</span> Overview</a>
          <a className="nav-link" href="#ask"><span>✳</span> Ask a legal question</a>
          <a className="nav-link" href="#lawyers"><span>⚖</span> Find a lawyer</a>
          <a className="nav-link" href="#navigator"><span>⌕</span> Issue navigator</a>
          <a className="nav-link" href="#history"><span>◷</span> My private history</a>
          <a className="nav-link" href="#glossary"><span>▤</span> Legal glossary</a>
          <a className="nav-link" href="#consultation"><span>✓</span> Consultation prep</a>
        </nav>
        <div className="sidebar-bottom"><div className="prototype-label">ACADEMIC PROJECT</div><p>Bangladesh-focused legal information and document assistance.</p><div className="version-label">Prototype v0.5</div></div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className="topbar-right"><span className="topbar-dot" /> Development environment</div></header>
        <section className="welcome-section">
          <div className="eyebrow">YOUR LEGAL INFORMATION WORKSPACE</div>
          <h1>Clarity begins with<br /><span>the right information.</span></h1>
          <p className="welcome-copy">Explore Bangladesh legal information, prepare for a lawyer consultation and review sample directory profiles with transparent prototype fee fields.</p>
          <div className="notice"><span className="notice-icon">i</span><p><strong>Important:</strong> This is an academic prototype. It does not provide legal advice. Lawyer profiles and fees are fictional sample data, not real recommendations, credentials or offers. Verify legal information with a qualified professional.</p></div>
        </section>
        <section className="connection-panel" aria-live="polite">
          <div className="connection-copy"><div className="section-kicker">DEVELOPMENT CHECK</div><h2>Backend connection</h2><p>{serverMessage}</p></div>
          <div className="connection-action"><div className={'connection-status ' + connection}><span className="status-dot" />{connection === 'connected' ? 'Connected' : connection === 'checking' ? 'Checking...' : connection === 'error' ? 'Not connected' : 'Not checked'}</div><button className="primary-button" onClick={checkBackend} disabled={checking}>{checking ? 'Checking...' : 'Check backend'} <span>→</span></button></div>
        </section>
        <section className="features-section">
          <Heading kicker="PRODUCT MODULES" title="What is included in this prototype" note="Current implementation scope" />
          <div className="feature-grid">
            <Feature number="01" title="Legal Q&A" description="Retrieve passages from the selected legal corpus with an insufficient-source fallback." status="Working demo" />
            <Feature number="02" title="Lawyer directory" description="Search demo profiles by legal expertise, district, mode and sample fee." status="Working demo" />
            <Feature number="03" title="Private history" description="Signed-in users can view and delete only their own saved question history." status="Working API" />
            <Feature number="04" title="Preparation tools" description="Issue navigator, glossary and consultation checklist organise information." status="Guidance tool" />
          </div>
        </section>

        <section id="ask" className="content-section">
          <Heading kicker="LEGAL QUESTION" title="Ask a legal question" note="Curated knowledge-base retrieval" />
          <form className="panel-form" onSubmit={submitQuestion}>
            <label htmlFor="legal-question">Your question about Bangladesh law</label>
            <textarea id="legal-question" value={question} onChange={(event) => setQuestion(event.target.value)} minLength={5} maxLength={1000} required rows={4} placeholder="Example: What should I check before signing a rental agreement in Bangladesh?" />
            <div className="form-footer"><span>{question.length}/1000 characters · Minimum 5</span><button className="primary-button" type="submit" disabled={submittingQuestion}>{submittingQuestion ? 'Sending...' : 'Submit question'} <span>→</span></button></div>
          </form>
          {questionError && <div role="alert" className="error-box">{questionError}</div>}
          {questionResult && <div aria-live="polite" className="result-panel">
            <div className="result-label">RESULT: {questionResult.status && questionResult.status.replaceAll('_', ' ').toUpperCase()}</div>
            <p className="result-answer">{questionResult.answer || questionResult.message}</p>
            {questionResult.answer_type && <p className="small-muted">Answer type: Curated source summary (not AI-generated)</p>}
            {questionResult.retrieval && <p className="small-muted">Retrieval: {questionResult.retrieval.method} · Matching passages: {questionResult.retrieval.matched_chunks}</p>}
            {questionResult.sources && questionResult.sources.map((source, index) => <article className="source-card" key={source.chunk_id || index}><strong>{source.title} · {source.section}</strong><p>{source.section_title}</p><p>{source.excerpt}</p><a href={source.source_url} target="_blank" rel="noreferrer">Open source ↗</a><div className="small-muted">{source.source_publisher} · Accessed {source.accessed_on}</div></article>)}
            {questionResult.limitations && <ul className="limitations-list">{questionResult.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul>}
            <p className="disclaimer-text">{questionResult.disclaimer}</p>
          </div>}
          {historySaveMessage && <p className="inline-notice">{historySaveMessage}</p>}
          <p className="small-muted">Current corpus: selected lease provisions from the Transfer of Property Act, 1882. The system uses keyword retrieval; it does not generate an LLM answer.</p>
        </section>

        <section id="lawyers" className="content-section">
          <Heading kicker="LAWYER DISCOVERY" title="Find a lawyer by expertise" note="Fictional demonstration profiles only" />
          <div className="directory-warning">Demo directory: every profile and fee below is fictional sample data. No real lawyer is listed or verified, and no appointment or payment can be made through this prototype.</div>
          <div className="filter-grid">
            <input aria-label="Search lawyer" value={searchLawyer} onChange={(event) => setSearchLawyer(event.target.value)} placeholder="Search name or legal topic" />
            <select aria-label="Expertise filter" value={expertiseFilter} onChange={(event) => setExpertiseFilter(event.target.value)}><option value="">All expertise</option><option>Family Law</option><option>Property Law</option><option>Criminal Law</option><option>Company Law</option><option>Employment Law</option><option>Consumer Rights</option><option>Tenancy</option></select>
            <select aria-label="District filter" value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)}><option value="">All districts</option><option>Dhaka</option><option>Chattogram</option><option>Rajshahi</option><option>Sylhet</option><option>Khulna</option></select>
            <select aria-label="Consultation mode filter" value={modeFilter} onChange={(event) => setModeFilter(event.target.value)}><option value="">Any mode</option><option>Online</option><option>In-person</option></select>
            <input aria-label="Maximum sample fee in BDT" type="number" min="0" max="1000000" value={maxFee} onChange={(event) => setMaxFee(event.target.value)} placeholder="Max sample fee (৳)" />
          </div>
          {lawyerLoading && <p className="small-muted">Loading directory…</p>}
          {lawyerError && <div className="error-box">{lawyerError} · Make sure the backend is running.</div>}
          {!lawyerLoading && !lawyerError && lawyers.length === 0 && <p className="empty-state">No sample profile matches these filters.</p>}
          <div className="lawyer-grid">
            {lawyers.map((lawyer) => <article className="lawyer-card" key={lawyer.id}>
              <div className="lawyer-card-top"><div className="avatar-placeholder">⚖</div><span className="demo-tag">DEMO PROFILE</span></div>
              <h3>{lawyer.display_name}</h3><p className="lawyer-headline">{lawyer.headline}</p><p className="lawyer-bio">{lawyer.bio}</p>
              <div className="lawyer-meta"><strong>Expertise</strong><span>{lawyer.expertise.join(' · ')}</span></div>
              <div className="lawyer-meta"><strong>Experience</strong><span>{lawyer.experience_years} years (sample)</span></div>
              <div className="lawyer-meta"><strong>Location</strong><span>{lawyer.district} · {lawyer.court}</span></div>
              <div className="lawyer-meta"><strong>Languages</strong><span>{lawyer.languages.join(', ')}</span></div>
              <div className="lawyer-meta"><strong>Mode</strong><span>{lawyer.consultation_modes.join(', ')}</span></div>
              <div className="fee-line"><strong>৳{lawyer.fee_amount.toLocaleString('en-BD')}</strong><span>{lawyer.fee_unit}</span></div>
              <p className="fee-note">{lawyer.fee_note}</p>
              <button className={'compare-button ' + (compareIds.includes(lawyer.id) ? 'selected' : '')} onClick={() => toggleCompare(lawyer.id)} disabled={!compareIds.includes(lawyer.id) && compareIds.length >= 3}>{compareIds.includes(lawyer.id) ? '✓ Added to compare' : '＋ Compare profile'}</button>
              <p className="verification-note">Status: {lawyer.verification_status.replaceAll('_', ' ')}</p>
            </article>)}
          </div>
          {comparedLawyers.length > 0 && <div className="comparison-panel"><div className="comparison-header"><h3>Compare selected sample profiles ({comparedLawyers.length}/3)</h3><button className="text-button" onClick={() => setCompareIds([])}>Clear</button></div><div className="comparison-grid">
            {comparedLawyers.map((lawyer) => <div className="comparison-item" key={lawyer.id}><strong>{lawyer.display_name}</strong><span>{lawyer.expertise.join(', ')}</span><span>{lawyer.experience_years} sample years</span><span>৳{lawyer.fee_amount.toLocaleString('en-BD')} / {lawyer.fee_unit}</span><span>{lawyer.district} · {lawyer.consultation_modes.join(', ')}</span></div>)}
          </div></div>}
        </section>

        <section id="navigator" className="content-section">
          <Heading kicker="LEGAL ISSUE NAVIGATOR" title="Start with the right documents" note="Preparation aid, not legal assessment" />
          <div className="issue-layout"><div className="issue-list">
            {issueGuides.map((issue) => <button className={'issue-choice ' + (selectedIssue === issue.id ? 'active' : '')} key={issue.id} onClick={() => setSelectedIssue(issue.id)}><strong>{issue.title}</strong><span>{issue.subtitle}</span></button>)}
          </div><div className="issue-detail"><h3>{chosenIssue.title}</h3><p>{chosenIssue.description}</p><h4>Documents and details to organise</h4><ul>{chosenIssue.items.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
        </section>

        <section id="history" className="content-section">
          <Heading kicker="PRIVACY CONTROLS" title="My private question history" note="Account-owned records" />
          <div className="privacy-note">History is available only after sign-in. The backend filters every history request by the authenticated user ID. Admins do not have a general endpoint to view private user history. The access token stays in React memory for this browser session and is not written to local storage.</div>
          {!currentUser ? <div className="auth-panel">
            <div className="auth-tabs"><button className={authMode === 'login' ? 'active' : ''} onClick={() => { setAuthMode('login'); setAuthError(''); }}>Sign in</button><button className={authMode === 'register' ? 'active' : ''} onClick={() => { setAuthMode('register'); setAuthError(''); }}>Create account</button></div>
            <form onSubmit={submitAuth}>
              {authMode === 'register' && <label>Full name<input required minLength={2} maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" /></label>}
              <label>Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
              <label>Password<input required type="password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /></label>
              <button className="primary-button" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'register' ? 'Create account and sign in' : 'Sign in'} →</button>
            </form>
            {authError && <div role="alert" className="error-box">{authError}</div>}
            <p className="small-muted">Your password is sent to the backend over the local development connection and is hashed server-side. Never use a real account password for this academic demo.</p>
          </div> : <div className="history-panel">
            <div className="history-header"><div><strong>{currentUser.full_name}</strong><span>{currentUser.email} · {currentUser.role}</span></div><div className="history-actions"><button className="text-button" onClick={() => loadHistory(authToken)}>Refresh</button><button className="text-button danger-text" onClick={deleteAllHistory}>Delete all</button><button className="text-button" onClick={signOut}>Sign out</button></div></div>
            {historyError && <div role="alert" className="error-box">{historyError}</div>}
            {history.length === 0 ? <p className="empty-state">No saved questions yet. Ask a question while signed in to save it here.</p> : history.map((item) => <article className="history-item" key={item.id}><div><strong>{item.question}</strong><span>{new Date(item.created_at).toLocaleString()} · {item.result_status}</span>{item.answer_summary && <p>{item.answer_summary}</p>}</div><button className="text-button danger-text" onClick={() => deleteHistoryItem(item.id)}>Delete</button></article>)}
          </div>}
        </section>

        <section id="glossary" className="content-section">
          <Heading kicker="LEGAL GLOSSARY" title="Understand common legal terms" note="Plain-language learning aid" />
          <input className="glossary-search" value={glossarySearch} onChange={(event) => setGlossarySearch(event.target.value)} placeholder="Search a legal term…" aria-label="Search legal glossary" />
          <div className="glossary-grid">{filteredGlossary.map((entry) => <article className="glossary-card" key={entry[0]}><h3>{entry[0]}</h3><p>{entry[1]}</p></article>)}</div>
          {filteredGlossary.length === 0 && <p className="empty-state">No matching term found.</p>}
        </section>

        <section id="consultation" className="content-section">
          <Heading kicker="CONSULTATION PREPARATION" title="Before you meet a lawyer" note="Tick off what you have prepared" />
          <div className="checklist-panel"><p>Use this list to prepare for a conversation. It does not replace advice or a lawyer’s document review.</p><div className="checklist-progress">{checkedPrepItems.length} of {preparation.length} prepared</div>
            {preparation.map((item, index) => <label className="checklist-row" key={item}><input type="checkbox" checked={checkedPrepItems.includes(index)} onChange={(event) => setCheckedPrepItems((items) => event.target.checked ? [...items, index] : items.filter((value) => value !== index))} /><span>{item}</span></label>)}
          </div>
        </section>
        <footer className="page-footer"><span>Legal Copilot · Academic prototype v0.5</span><span>Information support only · Not legal advice · Demo lawyer data only</span></footer>
      </main>
    </div>
  );
}
