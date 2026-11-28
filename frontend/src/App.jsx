import { useState } from 'react';

const API_BASE_URL = 'http://127.0.0.1:8000';

function FeatureCard({ number, title, description, status }) {
  return (
    <article className="feature-card">
      <div className="feature-topline">
        <span className="feature-number">{number}</span>
        <span className="status-pill">{status}</span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

export default function App() {
  const [connection, setConnection] = useState('not-checked');
  const [serverMessage, setServerMessage] = useState('The backend has not been checked yet.');
  const [checking, setChecking] = useState(false);

  // State for the Legal Question form.
  const [question, setQuestion] = useState('');
  const [questionResult, setQuestionResult] = useState(null);
  const [questionError, setQuestionError] = useState('');
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  async function checkBackend() {
    setChecking(true);
    setConnection('checking');
    setServerMessage('Connecting to the backend...');

    try {
      const response = await fetch(`${API_BASE_URL}/api/health`);
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      const data = await response.json();
      setConnection('connected');
      setServerMessage(data.message || 'Backend connection successful.');
    } catch (error) {
      setConnection('error');
      setServerMessage(
        'Could not connect. Make sure the FastAPI backend is running on http://127.0.0.1:8000.',
      );
    } finally {
      setChecking(false);
    }
  }

  async function submitQuestion(event) {
    event.preventDefault();
    setQuestionError('');
    setQuestionResult(null);

    const cleanedQuestion = question.trim();
    if (cleanedQuestion.length < 5) {
      setQuestionError('Please enter a question with at least 5 characters.');
      return;
    }

    setSubmittingQuestion(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/questions/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ question: cleanedQuestion }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((item) => item.msg).join(', ')
          : 'The request could not be completed.';
        throw new Error(detail);
      }

      setQuestionResult(data);
    } catch (error) {
      setQuestionError(
        error.message || 'Could not send the question. Check that the backend is running.',
      );
    } finally {
      setSubmittingQuestion(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">LC</div>
          <div>
            <div className="brand-name">Legal Copilot</div>
            <div className="brand-caption">LEGAL INFORMATION ASSISTANT</div>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          <a className="nav-link active" href="#overview"><span>▦</span> Overview</a>
          <a className="nav-link" href="#ask"><span>✳</span> Ask a legal question</a>
          <a className="nav-link disabled" href="#documents"><span>▤</span> Documents <small>Next</small></a>
          <a className="nav-link disabled" href="#history"><span>◷</span> My history <small>Next</small></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="prototype-label">ACADEMIC PROJECT</div>
          <p>Bangladesh-focused legal information and document assistance.</p>
          <div className="version-label">Prototype v0.3</div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className="topbar-right"><span className="topbar-dot" /> Development environment</div>
        </header>

        <section className="welcome-section">
          <div className="eyebrow">YOUR LEGAL INFORMATION WORKSPACE</div>
          <h1>Clarity begins with<br /><span>the right information.</span></h1>
          <p className="welcome-copy">
            Legal Copilot is being built to help people explore Bangladesh legal information
            through source-grounded answers and basic document assistance.
          </p>
          <div className="notice">
            <span className="notice-icon">i</span>
            <p><strong>Important:</strong> This is an academic prototype in development. It does not provide legal advice and its outputs must be checked with a qualified legal professional.</p>
          </div>
        </section>

        <section className="connection-panel" aria-live="polite">
          <div className="connection-copy">
            <div className="section-kicker">DEVELOPMENT CHECK</div>
            <h2>Backend connection</h2>
            <p>{serverMessage}</p>
          </div>
          <div className="connection-action">
            <div className={`connection-status ${connection}`}>
              <span className="status-dot" />
              {connection === 'connected' ? 'Connected' : connection === 'checking' ? 'Checking...' : connection === 'error' ? 'Not connected' : 'Not checked'}
            </div>
            <button className="primary-button" onClick={checkBackend} disabled={checking}>
              {checking ? 'Checking...' : 'Check backend'} <span>→</span>
            </button>
          </div>
        </section>

        <section className="features-section">
          <div className="section-heading">
            <div>
              <div className="section-kicker">PRODUCT MODULES</div>
              <h2>What we are building</h2>
            </div>
            <span className="section-note">Planned core features</span>
          </div>
          <div className="feature-grid">
            <FeatureCard number="01" title="Legal Q&A" description="Ask a question and retrieve relevant passages from the curated legal knowledge base." status="Retrieval demo" />
            <FeatureCard number="02" title="Source citations" description="Show source details from stored metadata, not references invented by the AI." status="Source metadata" />
            <FeatureCard number="03" title="Document analysis" description="Upload a readable document to view a summary, key points and items to review." status="Planned" />
            <FeatureCard number="04" title="Personal history" description="Reopen and delete your own saved questions and document analyses." status="Planned" />
          </div>
        </section>

        <section id="ask" style={{ padding: '34px 0 42px', borderTop: '1px solid #202b3d' }}>
          <div className="section-heading">
            <div>
              <div className="section-kicker">LEGAL QUESTION</div>
              <h2>Ask a legal question</h2>
            </div>
            <span className="section-note">Knowledge base retrieval demo</span>
          </div>

          <form onSubmit={submitQuestion} style={{ background: '#151f30', border: '1px solid #29384e', borderRadius: 10, padding: 20 }}>
            <label htmlFor="legal-question" style={{ display: 'block', color: '#e8edf5', fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
              Your question about Bangladesh law
            </label>
            <textarea
              id="legal-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              minLength={5}
              maxLength={1000}
              required
              rows={4}
              placeholder="Example: What should I check before signing a rental agreement in Bangladesh?"
              style={{ display: 'block', width: '100%', resize: 'vertical', background: '#0d1421', color: '#e8edf5', border: '1px solid #35445a', borderRadius: 7, padding: 13, font: '12px DM Sans, sans-serif', lineHeight: 1.6, marginBottom: 12 }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ color: '#8290a5', fontSize: 10 }}>{question.length}/1000 characters · Minimum 5</span>
              <button className="primary-button" type="submit" disabled={submittingQuestion}>
                {submittingQuestion ? 'Sending...' : 'Submit question'} <span>→</span>
              </button>
            </div>
          </form>

          {questionError && (
            <div role="alert" style={{ marginTop: 14, padding: 14, borderRadius: 8, border: '1px solid #8b4444', background: '#2a1b20', color: '#f2b8b5', fontSize: 12 }}>
              {questionError}
            </div>
          )}

          {questionResult && (
            <div aria-live="polite" style={{ marginTop: 14, padding: 18, borderRadius: 8, border: '1px solid #6b5635', background: '#211e1a' }}>
              <div style={{ color: '#d9b781', fontSize: 10, fontWeight: 700, letterSpacing: 1, marginBottom: 10 }}>
                RESULT: {questionResult.status?.replaceAll('_', ' ').toUpperCase()}
              </div>
              <p style={{ color: '#e8edf5', fontSize: 12, lineHeight: 1.7, margin: '0 0 10px' }}>
                {questionResult.answer || questionResult.message}
              </p>
              {questionResult.answer_type && (
                <p style={{ color: '#d9b781', fontSize: 10, margin: '0 0 12px' }}>
                  Answer type: Curated source summary (not AI-generated)
                </p>
              )}
              {questionResult.retrieval && (
                <p style={{ color: '#9eabc0', fontSize: 10, margin: '0 0 12px' }}>
                  Retrieval method: {questionResult.retrieval.method} · Matching passages: {questionResult.retrieval.matched_chunks}
                </p>
              )}
              {questionResult.sources?.length > 0 && (
                <div style={{ color: '#c9d3e0', fontSize: 11, marginBottom: 12 }}>
                  <strong>Retrieved legal sources</strong>
                  {questionResult.sources.map((source, index) => (
                    <article key={source.chunk_id || index} style={{ marginTop: 10, padding: 12, border: '1px solid #4b4539', borderRadius: 7, background: '#191b1e' }}>
                      <div style={{ color: '#e5d3b5', fontWeight: 700, marginBottom: 5 }}>
                        {source.title} · {source.section}
                      </div>
                      <div style={{ color: '#c5bba9', marginBottom: 7 }}>{source.section_title}</div>
                      <p style={{ color: '#b7c2d1', lineHeight: 1.65, margin: '0 0 8px' }}>{source.excerpt}</p>
                      <a href={source.source_url} target="_blank" rel="noreferrer" style={{ color: '#d9b781' }}>
                        Open official source ↗
                      </a>
                      <div style={{ color: '#8290a5', fontSize: 9, marginTop: 6 }}>
                        {source.source_publisher} · Accessed {source.accessed_on} · Retrieval score {source.relevance_score}
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {questionResult.limitations?.length > 0 && (
                <div style={{ color: '#c5bba9', fontSize: 10, lineHeight: 1.6, marginBottom: 10 }}>
                  <strong>Prototype limitations</strong>
                  <ul style={{ marginTop: 5 }}>
                    {questionResult.limitations.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </div>
              )}
              <p style={{ color: '#c5bba9', fontSize: 10, lineHeight: 1.7, margin: 0, borderTop: '1px solid #5c4b31', paddingTop: 10 }}>
                {questionResult.disclaimer}
              </p>
            </div>
          )}

          <p style={{ color: '#8290a5', fontSize: 10, lineHeight: 1.6, marginTop: 12 }}>
            Demo scope: the current knowledge base contains selected lease provisions from the Transfer of Property Act, 1882. Questions outside this small corpus should receive an insufficient-source response.
          </p>
        </section>

        <footer className="page-footer">
          <span>Legal Copilot · Project development workspace</span>
          <span>Built for learning, transparency and responsible use.</span>
        </footer>
      </main>
    </div>
  );
}
