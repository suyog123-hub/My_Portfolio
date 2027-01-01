import { Link } from 'react-router-dom';
import '../styles/main-page.css';

export default function MainPage() {
  return (
    <section className="page-section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
      <div className="container text-center">
        <div className="terminal-window" style={{ maxWidth: 700, margin: '0 auto' }} data-aos="zoom-in" data-aos-delay="200">
          <div className="terminal-bar">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
            <span className="terminal-label">main.py</span>
          </div>
          <div className="terminal-body" style={{ padding: '40px 30px' }}>
            <div className="terminal-line">
              <span className="prompt">$</span><span className="cmd">python main.py</span>
            </div>
            <div
              className="terminal-line output"
              style={{
                paddingLeft: 20, fontSize: '1.5rem', fontWeight: 800,
                background: 'var(--gradient)', WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent', fontFamily: 'var(--font-display)',
                lineHeight: 1.5,
              }}
            >
              Welcome to Suyog&apos;s Portfolio
            </div>
            <div className="terminal-line output" style={{ paddingLeft: 20, marginTop: 12 }}>
              Django Developer &middot; Python Enthusiast &middot; Backend Architect
            </div>
            <div className="terminal-line" style={{ marginTop: 24, justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Link to="/" className="btn-glow"><i className="bi bi-house" /> Home</Link>
              <Link to="/project" className="btn-ghost"><i className="bi bi-folder" /> Projects</Link>
              <Link to="/contact" className="btn-ghost"><i className="bi bi-envelope" /> Contact</Link>
            </div>
            <div className="terminal-line" style={{ marginTop: 24 }}>
              <span className="prompt">$</span>
              <span style={{ color: 'var(--accent)', animation: 'blink 1s step-end infinite' }}>_</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
