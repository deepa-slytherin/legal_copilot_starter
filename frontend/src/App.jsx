import { useEffect, useState } from 'react';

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
  const [loginRole, setLoginRole] = useState('user');
  const [activeSection, setActiveSection] = useState('overview');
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
  const [comparedLawyers, setComparedLawyers] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState('rent');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [checkedPrepItems, setCheckedPrepItems] = useState([]);
  const [documentFile, setDocumentFile] = useState(null);
  const [documentResult, setDocumentResult] = useState(null);
  const [documentError, setDocumentError] = useState('');
  const [documentBusy, setDocumentBusy] = useState(false);
  const [documentInputKey, setDocumentInputKey] = useState(0);
  const [adminSources, setAdminSources] = useState([]);
  const [adminError, setAdminError] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const [adminBusy, setAdminBusy] = useState(false);
  const [editingSourceId, setEditingSourceId] = useState(null);
  const [adminSourceForm, setAdminSourceForm] = useState({
    act_title: '', act_number: '', section: '', section_title: '',
    excerpt: '', plain_language_note: '', plain_language_note_bn: '',
    keywords: '', source_url: '', source_publisher: '', accessed_on: new Date().toISOString().slice(0, 10),
  });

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

  useEffect(() => {
    // Run the development health check automatically after a page refresh.
    checkBackend();
  }, []);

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
      if (loginData.user.role !== loginRole) {
        throw new Error(loginRole === 'admin'
          ? 'This account does not have administrator access. Use User sign-in or contact the project administrator.'
          : 'This is an administrator account. Choose Admin sign-in.');
      }
      setAuthToken(loginData.access_token);
      setCurrentUser(loginData.user);
      setPassword('');
      setAuthMode('login');
      setActiveSection('overview');
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (error) { setAuthError(error.message || 'Could not authenticate.'); }
    finally { setAuthBusy(false); }
  }
  function signOut() {
    setAuthToken('');
    setCurrentUser(null);
    setLoginRole('user');
    setAuthMode('login');
    setActiveSection('overview');
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setHistory([]);
    setHistoryError('');
    setHistorySaveMessage('');
    setAdminSources([]);
    setAdminError('');
    setAdminMessage('');
    resetAdminSourceForm();
    setDocumentFile(null);
    setDocumentResult(null);
    setDocumentError('');
    setDocumentInputKey((value) => value + 1);
  }

  async function analyzeDocument(event) {
    event.preventDefault();
    setDocumentError('');
    setDocumentResult(null);
    if (!authToken) { setDocumentError('Sign in first to use the private document assistant.'); return; }
    if (!documentFile) { setDocumentError('Choose a PDF, DOCX or TXT file first.'); return; }
    setDocumentBusy(true);
    try {
      const formData = new FormData();
      formData.append('file', documentFile);
      const response = await fetch(API + '/api/documents/analyze', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + authToken },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Document analysis failed.');
      setDocumentResult(data);
    } catch (error) {
      setDocumentError(error.message || 'Could not analyse this document.');
    } finally {
      setDocumentBusy(false);
    }
  }

  async function loadAdminSources(token = authToken) {
    if (!token) return;
    setAdminError('');
    try {
      const response = await fetch(API + '/api/admin/sources', {
        headers: { Authorization: 'Bearer ' + token },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Could not load managed legal sources.');
      setAdminSources(data);
    } catch (error) {
      setAdminError(error.message || 'Could not load managed legal sources.');
    }
  }

  useEffect(() => {
    if (authToken && currentUser?.role === 'admin') loadAdminSources(authToken);
    else setAdminSources([]);
  }, [authToken, currentUser]);

  function resetAdminSourceForm() {
    setEditingSourceId(null);
    setAdminSourceForm({
      act_title: '', act_number: '', section: '', section_title: '',
      excerpt: '', plain_language_note: '', plain_language_note_bn: '',
      keywords: '', source_url: '', source_publisher: '', accessed_on: new Date().toISOString().slice(0, 10),
    });
  }

  async function saveAdminSource(event) {
    event.preventDefault();
    setAdminBusy(true); setAdminError(''); setAdminMessage('');
    const payload = {
      ...adminSourceForm,
      keywords: adminSourceForm.keywords.split(',').map((item) => item.trim()).filter(Boolean),
    };
    try {
      const url = API + (editingSourceId ? '/api/admin/sources/' + editingSourceId : '/api/admin/sources');
      const response = await fetch(url, {
        method: editingSourceId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + authToken },
        body: JSON.stringify(payload),
      });
      const data = response.status === 204 ? null : await response.json();
      if (!response.ok) throw new Error(data?.detail || 'Could not save this source.');
      const wasEditing = Boolean(editingSourceId);
      resetAdminSourceForm();
      setAdminMessage(wasEditing ? 'Source updated.' : 'Source added to the supplementary corpus.');
      await loadAdminSources(authToken);
    } catch (error) {
      setAdminError(error.message || 'Could not save this source.');
    } finally {
      setAdminBusy(false);
    }
  }

  function editAdminSource(source) {
    setEditingSourceId(source.id);
    setAdminSourceForm({
      act_title: source.act_title || '', act_number: source.act_number || '',
      section: source.section || '', section_title: source.section_title || '',
      excerpt: source.excerpt || '', plain_language_note: source.plain_language_note || '',
      plain_language_note_bn: source.plain_language_note_bn || '',
      keywords: (source.keywords || []).join(', '), source_url: source.source_url || '',
      source_publisher: source.source_publisher || '', accessed_on: source.accessed_on || '',
    });
    setAdminMessage('Editing source #' + source.id + '.');
  }

  async function deleteAdminSource(sourceId) {
    if (!window.confirm('Remove this administrator-added source from the active corpus?')) return;
    setAdminError(''); setAdminMessage('');
    try {
      const response = await fetch(API + '/api/admin/sources/' + sourceId, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + authToken },
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Could not remove this source.');
      }
      setAdminMessage('Source removed from the active corpus.');
      await loadAdminSources(authToken);
    } catch (error) {
      setAdminError(error.message || 'Could not remove this source.');
    }
  }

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

  function resetLawyerFilters() {
    setSearchLawyer('');
    setExpertiseFilter('');
    setDistrictFilter('');
    setModeFilter('');
    setMaxFee('');
    setComparedLawyers([]);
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
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'Could not load directory.');
        setLawyers(data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setLawyerError(error.message || 'Could not load directory.');
          setLawyers([]);
        }
      })
      .finally(() => {
        // An older aborted request must not hide the loading state of a newer search.
        if (!controller.signal.aborted) setLawyerLoading(false);
      });
    return () => controller.abort();
  }, [searchLawyer, expertiseFilter, districtFilter, modeFilter, maxFee]);

  useEffect(() => {
    if (!currentUser || !authToken) return undefined;
    const sectionIds = ['overview', 'ask', 'documents', 'lawyers', 'navigator', 'history', 'admin', 'glossary', 'consultation'];
    const updateActiveSection = () => {
      let current = 'overview';
      sectionIds.forEach((id) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 170) current = id;
      });
      setActiveSection(current);
    };
    const updateFromHash = () => {
      const id = window.location.hash.replace(/^#/, '');
      if (sectionIds.includes(id)) setActiveSection(id);
    };
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('hashchange', updateFromHash);
    updateFromHash();
    updateActiveSection();
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('hashchange', updateFromHash);
    };
  }, [currentUser, authToken]);

  function navClass(section) {
    return 'nav-link' + (activeSection === section ? ' active' : '');
  }

  const sectionTitles = {
    overview: 'Overview', ask: 'Ask in English / বাংলা', documents: 'Document assistant',
    lawyers: 'Find a lawyer', navigator: 'Issue navigator', history: 'My private history',
    admin: 'Admin panel', glossary: 'Legal glossary', consultation: 'Consultation prep',
  };
  const activeSectionTitle = sectionTitles[activeSection] || 'Overview';

  function toggleCompare(lawyer) {
    setComparedLawyers((items) => items.some((item) => item.id === lawyer.id)
      ? items.filter((item) => item.id !== lawyer.id)
      : items.length < 3 ? [...items, lawyer] : items);
  }
  const chosenIssue = issueGuides.find((issue) => issue.id === selectedIssue) || issueGuides[0];
  const filteredGlossary = glossary.filter((item) => (item[0] + ' ' + item[1]).toLowerCase().includes(glossarySearch.toLowerCase()));

  if (!currentUser || !authToken) {
    return (
      <div className="auth-gate">
        <div className="auth-gate-shell">
          <section className="auth-gate-brand-panel">
            <div>
              <div className="auth-gate-brand-lockup">
                <div className="brand-mark">LC</div>
                <div><div className="brand-name">Legal Copilot</div><div className="brand-caption">LEGAL INFORMATION ASSISTANT</div></div>
              </div>
              <div className="auth-gate-eyebrow">BANGLADESH-FOCUSED LEGAL INFORMATION</div>
              <h1>Clarity begins with <span>the right information.</span></h1>
              <p className="auth-gate-intro">Sign in to your workspace to explore selected legal materials, review documents and prepare for a professional consultation.</p>
            </div>
            <div className="auth-gate-footnote">
              <strong>Academic prototype v0.6</strong>
              <span>Information support only · Not legal advice · Fictional demo lawyer profiles</span>
            </div>
          </section>

          <section className="auth-gate-card" aria-labelledby="auth-gate-title">
            <div className="auth-gate-card-heading">
              <div className="section-kicker">SECURE WORKSPACE ACCESS</div>
              <h2 id="auth-gate-title">Welcome back</h2>
              <p>Choose your account type to continue.</p>
            </div>
            <div className="auth-role-tabs" role="group" aria-label="Choose account type">
              <button type="button" className={'auth-role-tab' + (loginRole === 'user' ? ' active' : '')} aria-pressed={loginRole === 'user'} onClick={() => { setLoginRole('user'); setAuthMode('login'); setAuthError(''); setPassword(''); }}>User</button>
              <button type="button" className={'auth-role-tab' + (loginRole === 'admin' ? ' active' : '')} aria-pressed={loginRole === 'admin'} onClick={() => { setLoginRole('admin'); setAuthMode('login'); setAuthError(''); setPassword(''); }}>Admin</button>
            </div>
            {loginRole === 'user' && <div className="auth-gate-mode-tabs" role="group" aria-label="User account action">
              <button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => { setAuthMode('login'); setAuthError(''); }}>Sign in</button>
              <button type="button" className={authMode === 'register' ? 'active' : ''} onClick={() => { setAuthMode('register'); setAuthError(''); }}>Create account</button>
            </div>}
            <form className="auth-gate-form" onSubmit={submitAuth}>
              {authMode === 'register' && loginRole === 'user' && <label>Full name<input required minLength={2} maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" autoComplete="name" /></label>}
              <label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="username" /></label>
              <label>Password<input required type="password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} /></label>
              <button className="primary-button auth-gate-submit" type="submit" disabled={authBusy}>
                {authBusy ? 'Please wait…' : authMode === 'register' ? 'Create user account' : loginRole === 'admin' ? 'Sign in as administrator' : 'Sign in to workspace'} <span>→</span>
              </button>
            </form>
            {authError && <div role="alert" className="error-box auth-gate-error">{authError}</div>}
            {loginRole === 'admin' ? (
              <div className="auth-gate-security-note"><strong>Administrator access</strong><p>Admin accounts are provisioned by the project administrator through the backend environment configuration. Public sign-up cannot create an admin account.</p></div>
            ) : (
              <div className="auth-gate-security-note"><strong>Your account stays protected</strong><p>Passwords are hashed by the backend. Use a disposable academic-demo account and never enter a personal password.</p></div>
            )}
            <div className="auth-gate-connection">
              <span className={'status-dot ' + connection} />
              <span>{connection === 'connected' ? 'Backend connected' : connection === 'checking' ? 'Checking backend…' : connection === 'error' ? 'Backend not connected' : 'Backend not checked'}</span>
              <button type="button" className="text-button" onClick={checkBackend} disabled={checking}>{checking ? 'Checking…' : 'Check connection'}</button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark">LC</div><div><div className="brand-name">Legal Copilot</div><div className="brand-caption">LEGAL INFORMATION ASSISTANT</div></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          <a className={navClass('overview')} href="#overview" onClick={() => setActiveSection('overview')} aria-current={activeSection === 'overview' ? 'page' : undefined}><span>▦</span> Overview</a>
          <a className={navClass('ask')} href="#ask" onClick={() => setActiveSection('ask')} aria-current={activeSection === 'ask' ? 'page' : undefined}><span>✳</span> Ask in English / বাংলা</a>
          <a className={navClass('documents')} href="#documents" onClick={() => setActiveSection('documents')} aria-current={activeSection === 'documents' ? 'page' : undefined}><span>▤</span> Document assistant</a>
          {currentUser?.role === 'admin' && <a className={navClass('admin')} href="#admin" onClick={() => setActiveSection('admin')} aria-current={activeSection === 'admin' ? 'page' : undefined}><span>⚙</span> Admin panel</a>}
          <a className={navClass('lawyers')} href="#lawyers" onClick={() => setActiveSection('lawyers')} aria-current={activeSection === 'lawyers' ? 'page' : undefined}><span>⚖</span> Find a lawyer</a>
          <a className={navClass('navigator')} href="#navigator" onClick={() => setActiveSection('navigator')} aria-current={activeSection === 'navigator' ? 'page' : undefined}><span>⌕</span> Issue navigator</a>
          <a className={navClass('history')} href="#history" onClick={() => setActiveSection('history')} aria-current={activeSection === 'history' ? 'page' : undefined}><span>◷</span> My private history</a>
          <a className={navClass('glossary')} href="#glossary" onClick={() => setActiveSection('glossary')} aria-current={activeSection === 'glossary' ? 'page' : undefined}><span>▤</span> Legal glossary</a>
          <a className={navClass('consultation')} href="#consultation" onClick={() => setActiveSection('consultation')} aria-current={activeSection === 'consultation' ? 'page' : undefined}><span>✓</span> Consultation prep</a>
        </nav>
        <div className="sidebar-bottom"><div className="prototype-label">ACADEMIC PROJECT</div><p>Bangladesh-focused legal information and document assistance.</p><div className="version-label">Prototype v0.6</div></div>
      </aside>

      <main className="main-content">
        <div id="overview" className="overview-content">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> {activeSectionTitle}</div><div className="topbar-right"><span className="topbar-dot" /> Development environment <span className="topbar-user">{currentUser.full_name} · {currentUser.role}</span><button type="button" className="text-button topbar-signout" onClick={signOut}>Sign out</button></div></header>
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
            <Feature number="05" title="Document assistant" description="Extract text from PDF, DOCX and TXT files, produce an extractive overview and highlight clauses for human review." status="Working demo" />
            <Feature number="06" title="Bangla legal Q&A" description="Match a limited set of Bangla legal terms to curated Bangla notes in the lease-law corpus." status="Limited corpus" />
            <Feature number="07" title="Admin source tools" description="Administrators can add, edit and deactivate supplementary legal-source entries." status="Admin only" />
          </div>
        </section>
        </div>

        <section id="ask" className="content-section">
          <Heading kicker="LEGAL QUESTION" title="Ask a legal question" note="Curated knowledge-base retrieval" />
          <form className="panel-form" onSubmit={submitQuestion}>
            <label htmlFor="legal-question">Your question about Bangladesh law / বাংলাদেশে আইন সম্পর্কিত প্রশ্ন</label>
            <textarea id="legal-question" value={question} onChange={(event) => setQuestion(event.target.value)} minLength={5} maxLength={1000} required rows={4} placeholder="English or বাংলা: ভাড়ার চুক্তি বাতিল করতে কত দিনের নোটিশ দিতে হয়?" />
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
          <p className="small-muted">Current corpus: selected lease provisions from the Transfer of Property Act, 1882. Bangla matching uses a small curated vocabulary and stored Bangla notes; no LLM translation or answer generation is used.</p>
        </section>

        <section id="documents" className="content-section">
          <Heading kicker="DOCUMENT ASSISTANT" title="Review a document's text" note="PDF · DOCX · TXT · 5 MB maximum" />
          <div className="privacy-note">Sign in before uploading. The application does not retain the upload after the request or save it to permanent document storage. The upload parser may use temporary spool storage while handling the request. Do not upload confidential client documents. This tool extracts text and flags terms for review; it does not provide legal advice.</div>
          <form className="document-form" onSubmit={analyzeDocument}>
            <label htmlFor="document-file">Choose a document</label>
            <input key={documentInputKey} id="document-file" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={(event) => { setDocumentFile(event.target.files?.[0] || null); setDocumentResult(null); setDocumentError(''); }} />
            <div className="form-footer"><span>{documentFile ? documentFile.name + ' · ' + Math.ceil(documentFile.size / 1024) + ' KB' : 'Supported formats: PDF, DOCX and TXT'}</span><button className="primary-button" type="submit" disabled={documentBusy || !documentFile}>{documentBusy ? 'Analysing...' : 'Analyse document'} <span>→</span></button></div>
          </form>
          {!authToken && <p className="small-muted">Sign in from the private history section before using this tool.</p>}
          {documentError && <div role="alert" className="error-box">{documentError}</div>}
          {documentResult && <div className="document-result" aria-live="polite">
            <div className="result-label">DOCUMENT TEXT REVIEW · {documentResult.file_type}</div>
            <p className="small-muted">{documentResult.filename} · {documentResult.extracted_characters.toLocaleString()} extracted characters</p>
            <h3>Extractive overview</h3><p>{documentResult.summary}</p>
            <h3>Key text points</h3><ul>{documentResult.key_points.map((point, index) => <li key={index}>{point}</li>)}</ul>
            <h3>Terms to review</h3>
            {documentResult.review_flags.length === 0 ? <p>No configured review terms were found in the extracted text. This does not mean the document is risk-free.</p> : <ul>{documentResult.review_flags.map((flag, index) => <li key={index}><strong>{flag.topic}</strong> · matched “{flag.matched_term}” — {flag.note}</li>)}</ul>}
            <p className="small-muted">{documentResult.processing_note}</p>
            <ul className="limitations-list">{documentResult.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul>
            <p className="disclaimer-text">{documentResult.disclaimer}</p>
          </div>}
        </section>

        <section id="lawyers" className="content-section">
          <Heading kicker="LAWYER DISCOVERY" title="Find a lawyer by expertise" note="Fictional demonstration profiles only" />
          <div className="directory-warning">Demo directory: every profile and fee below is fictional sample data. No real lawyer is listed or verified, and no appointment or payment can be made through this prototype.</div>
          <div className="filter-grid">
            <div className="lawyer-search-control">
              <input
                type="search"
                aria-label="Search lawyer by name or legal topic"
                value={searchLawyer}
                onChange={(event) => setSearchLawyer(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Escape') setSearchLawyer(''); }}
                placeholder="Search lawyer name (e.g. Demo Lawyer 01)"
                autoComplete="off"
              />
              {searchLawyer && <button className="search-clear-button" type="button" aria-label="Clear lawyer search" onClick={() => setSearchLawyer('')}>×</button>}
            </div>
            <select aria-label="Expertise filter" value={expertiseFilter} onChange={(event) => setExpertiseFilter(event.target.value)}><option value="">All expertise</option><option>Family Law</option><option>Property Law</option><option>Criminal Law</option><option>Company Law</option><option>Employment Law</option><option>Consumer Rights</option><option>Tenancy</option></select>
            <select aria-label="District filter" value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)}><option value="">All districts</option><option>Dhaka</option><option>Chattogram</option><option>Rajshahi</option><option>Sylhet</option><option>Khulna</option></select>
            <select aria-label="Consultation mode filter" value={modeFilter} onChange={(event) => setModeFilter(event.target.value)}><option value="">Any mode</option><option>Online</option><option>In-person</option></select>
            <input aria-label="Maximum sample fee in BDT" type="number" min="0" max="1000000" value={maxFee} onChange={(event) => setMaxFee(event.target.value)} placeholder="Max sample fee (৳)" />
          </div>
          <div className="lawyer-results-toolbar">
            <p className="lawyer-results-count" aria-live="polite">
              {lawyerLoading ? 'Searching the directory…' : lawyerError ? 'Directory unavailable' : lawyers.length + ' matching ' + (lawyers.length === 1 ? 'profile' : 'profiles')}
            </p>
            {(searchLawyer.trim() || expertiseFilter || districtFilter || modeFilter || maxFee !== '') &&
              <button className="text-button" type="button" onClick={resetLawyerFilters}>Clear all filters</button>}
          </div>
          {lawyerError && <div role="alert" className="error-box">{lawyerError} · Make sure the backend is running.</div>}
          {!lawyerLoading && !lawyerError && lawyers.length === 0 && (
            <div className="lawyer-empty-state" role="status">
              <div className="lawyer-empty-icon">⌕</div>
              <h3>{searchLawyer.trim() ? 'Could not find a lawyer matching "' + searchLawyer.trim() + '".' : 'No lawyer profiles match these filters.'}</h3>
              <p>{searchLawyer.trim()
                ? 'No demo profile matches that name or search term. Check the spelling, try part of the name, or search by legal expertise.'
                : 'Try changing your filters or clear them to see all available demo profiles.'}</p>
              <button className="primary-button" type="button" onClick={resetLawyerFilters}>Clear search and filters <span>→</span></button>
            </div>
          )}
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
              <button className={'compare-button ' + (comparedLawyers.some((item) => item.id === lawyer.id) ? 'selected' : '')} onClick={() => toggleCompare(lawyer)} disabled={!comparedLawyers.some((item) => item.id === lawyer.id) && comparedLawyers.length >= 3}>{comparedLawyers.some((item) => item.id === lawyer.id) ? '✓ Added to compare' : '＋ Compare profile'}</button>
              <p className="verification-note">Status: {lawyer.verification_status.replaceAll('_', ' ')}</p>
            </article>)}
          </div>
          {comparedLawyers.length > 0 && <div className="comparison-panel"><div className="comparison-header"><h3>Compare selected sample profiles ({comparedLawyers.length}/3)</h3><button className="text-button" onClick={() => setComparedLawyers([])}>Clear</button></div><div className="comparison-grid">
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
            <p className="small-muted">Sign in to view your private question history.</p>
          </div> : <div className="history-panel">
            <div className="history-header"><div><strong>{currentUser.full_name}</strong><span>{currentUser.email} · {currentUser.role}</span></div><div className="history-actions"><button className="text-button" onClick={() => loadHistory(authToken)}>Refresh</button><button className="text-button danger-text" onClick={deleteAllHistory}>Delete all</button><button className="text-button" onClick={signOut}>Sign out</button></div></div>
            {historyError && <div role="alert" className="error-box">{historyError}</div>}
            {history.length === 0 ? <p className="empty-state">No saved questions yet. Ask a question while signed in to save it here.</p> : history.map((item) => <article className="history-item" key={item.id}><div><strong>{item.question}</strong><span>{new Date(item.created_at).toLocaleString()} · {item.result_status}</span>{item.answer_summary && <p>{item.answer_summary}</p>}</div><button className="text-button danger-text" onClick={() => deleteHistoryItem(item.id)}>Delete</button></article>)}
          </div>}
        </section>

        {currentUser?.role === 'admin' && <section id="admin" className="content-section">
          <Heading kicker="ADMINISTRATION" title="Legal source management" note="Administrator account required" />
          <div className="privacy-note">This panel manages supplementary source records stored in the database. The original bundled demo corpus remains a read-only seed file. Only an account provisioned with ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env can use these controls.</div>
          <form className="admin-source-form" onSubmit={saveAdminSource}>
            <div className="admin-form-grid">
              <label>Act / source title<input required minLength={3} maxLength={180} value={adminSourceForm.act_title} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, act_title: event.target.value })} /></label>
              <label>Act number<input value={adminSourceForm.act_number} maxLength={100} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, act_number: event.target.value })} /></label>
              <label>Section / clause<input required value={adminSourceForm.section} maxLength={100} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, section: event.target.value })} /></label>
              <label>Section title<input required value={adminSourceForm.section_title} maxLength={220} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, section_title: event.target.value })} /></label>
              <label>Source URL<input required type="url" value={adminSourceForm.source_url} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, source_url: event.target.value })} /></label>
              <label>Publisher<input required value={adminSourceForm.source_publisher} maxLength={220} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, source_publisher: event.target.value })} /></label>
              <label>Accessed on<input type="date" value={adminSourceForm.accessed_on} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, accessed_on: event.target.value })} /></label>
              <label>Keywords (comma separated)<input value={adminSourceForm.keywords} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, keywords: event.target.value })} placeholder="lease, notice, tenant" /></label>
            </div>
            <label>Source excerpt<textarea required minLength={20} maxLength={12000} rows={4} value={adminSourceForm.excerpt} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, excerpt: event.target.value })} /></label>
            <label>Plain-language note (English)<textarea required minLength={20} maxLength={3000} rows={3} value={adminSourceForm.plain_language_note} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, plain_language_note: event.target.value })} /></label>
            <label>Plain-language note (Bangla)<textarea maxLength={3000} rows={3} value={adminSourceForm.plain_language_note_bn} onChange={(event) => setAdminSourceForm({ ...adminSourceForm, plain_language_note_bn: event.target.value })} /></label>
            <div className="form-footer"><span>{editingSourceId ? 'Editing source #' + editingSourceId : 'New supplementary source entry'}</span><div className="admin-form-actions"><button className="primary-button" type="submit" disabled={adminBusy}>{adminBusy ? 'Saving...' : editingSourceId ? 'Update source' : 'Add source'}</button>{editingSourceId && <button className="text-button" type="button" onClick={resetAdminSourceForm}>Cancel edit</button>}</div></div>
          </form>
          {adminError && <div role="alert" className="error-box">{adminError}</div>}
          {adminMessage && <p className="inline-notice">{adminMessage}</p>}
          <div className="admin-source-list"><div className="comparison-header"><h3>Managed supplementary sources ({adminSources.length})</h3><button className="text-button" type="button" onClick={() => loadAdminSources(authToken)}>Refresh</button></div>
            {adminSources.length === 0 ? <p className="empty-state">No administrator-added sources yet.</p> : adminSources.map((source) => <article className="admin-source-item" key={source.id}><div><strong>{source.act_title} · {source.section}</strong><p>{source.section_title}</p><span>{source.source_publisher} · {source.accessed_on}</span></div><div className="admin-source-actions"><button className="text-button" type="button" onClick={() => editAdminSource(source)}>Edit</button><button className="text-button danger-text" type="button" onClick={() => deleteAdminSource(source.id)}>Deactivate</button></div></article>)}
          </div>
        </section>}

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
        <footer className="page-footer"><span>Legal Copilot · Academic prototype v0.6</span><span>Information support only · Not legal advice · Demo lawyer data only</span></footer>
      </main>
    </div>
  );
}
