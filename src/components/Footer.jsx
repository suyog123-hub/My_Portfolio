import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const FOOTER_SOCIALS = [
  { href: 'https://github.com/suyog123-hub', title: 'GitHub', label: 'GitHub profile', icon: 'bi-github' },
  { href: 'https://www.linkedin.com/in/suyog-khadka-018985323/', title: 'LinkedIn', label: 'LinkedIn profile', icon: 'bi-linkedin' },
  { href: 'mailto:ksuyog697@gmail.com', title: 'Email', label: 'Send email', icon: 'bi-envelope' },
  { href: 'https://www.instagram.com/', title: 'Instagram', label: 'Instagram profile', icon: 'bi-instagram' },
  { href: 'https://x.com/', title: 'X / Twitter', label: 'X profile', icon: 'bi-twitter-x' },
];

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/', label: 'About' },
  { to: '/project', label: 'Projects' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/contact', label: 'Contact' },
];

export default function Footer() {
  const footerRef = useRef(null);

  // Scroll reveal, mouse parallax tilt, and social-icon ripple (port of static script).
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;
    const cleanups = [];

    const items = footer.querySelectorAll('[data-nx-reveal]');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach((el) => obs.observe(el));
    cleanups.push(() => obs.disconnect());

    function onMove(e) {
      const r = footer.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      footer.style.setProperty('--mx', x + 'deg');
      footer.style.setProperty('--my', y + 'deg');
    }
    footer.addEventListener('mousemove', onMove);
    cleanups.push(() => footer.removeEventListener('mousemove', onMove));

    footer.querySelectorAll('.nx-footer-social').forEach((btn) => {
      function onClick(e) {
        const r = this.getBoundingClientRect();
        const rip = document.createElement('span');
        rip.className = 'nx-ripple';
        const size = Math.max(r.width, r.height);
        rip.style.width = rip.style.height = size + 'px';
        rip.style.left = (e.clientX - r.left - size / 2) + 'px';
        rip.style.top = (e.clientY - r.top - size / 2) + 'px';
        this.appendChild(rip);
        setTimeout(() => rip.remove(), 600);
      }
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const year = new Date().getFullYear();

  return (
    <footer id="footer" className="nx-footer" role="contentinfo" ref={footerRef}>
      <div className="nx-footer-inner">
        <div data-nx-reveal>
          <Link to="/" className="nx-footer-logo" aria-label="Back to top">
            <div className="nx-footer-logo-glow" aria-hidden="true" />
            <span className="nx-footer-logo-text">
              <span className="nx-footer-bracket">&lt;</span>Suyog<span className="nx-footer-bracket">/&gt;</span>
              <span className="nx-footer-cursor" aria-hidden="true" />
            </span>
          </Link>
        </div>

        <p className="nx-footer-subtitle" data-nx-reveal>
          Backend Developer <span>&bull;</span> Django <span>&bull;</span> DRF <span>&bull;</span> APIs
        </p>

        <p className="nx-footer-desc" data-nx-reveal>
          Building scalable backend systems,<br />
          REST APIs, authentication,<br />
          and modern web applications.<br /><br />
          <strong>Always learning. Always building.</strong>
        </p>

        <div className="nx-footer-socials" data-nx-reveal>
          {FOOTER_SOCIALS.map((s) => (
            <a
              key={s.title}
              href={s.href}
              target={s.href.startsWith('http') ? '_blank' : undefined}
              rel={s.href.startsWith('http') ? 'noopener' : undefined}
              className="nx-footer-social"
              title={s.title}
              aria-label={s.label}
            >
              <i className={`bi ${s.icon}`} aria-hidden="true" />
            </a>
          ))}
        </div>

        <nav className="nx-footer-links" data-nx-reveal aria-label="Footer navigation">
          {FOOTER_LINKS.map((l) => (
            <Link key={l.label} to={l.to} className="nx-footer-link">
              {l.label} <span className="nx-link-arrow" aria-hidden="true">&rarr;</span>
            </Link>
          ))}
        </nav>

        <div className="nx-footer-divider" data-nx-reveal aria-hidden="true" />

        <div className="nx-footer-copyright" data-nx-reveal>
          <p>&copy; {year} <strong>Suyog Khadka</strong></p>
          <p>Designed &amp; Developed with <span className="nx-footer-heart" aria-label="love">&hearts;</span></p>
          <span className="nx-tech">React + JavaScript</span>
        </div>
      </div>
    </footer>
  );
}

export function BackToTop() {
  const btnRef = useRef(null);
  const progRef = useRef(null);

  useEffect(() => {
    const btn = btnRef.current;
    const prog = progRef.current;
    if (!btn || !prog) return undefined;
    const circumference = 2 * Math.PI * 24;

    function onScroll() {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(y / docH, 1) : 0;
      prog.style.strokeDashoffset = circumference - pct * circumference;
      btn.classList.toggle('show', y > 400);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      className="nx-btt"
      id="nxBtt"
      aria-label="Back to top"
      ref={btnRef}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <defs>
          <linearGradient id="bttGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F7DFF" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <circle className="nx-btt-track" cx="26" cy="26" r="24" />
        <circle className="nx-btt-progress" id="nxBttProgress" cx="26" cy="26" r="24" ref={progRef} />
      </svg>
      <i className="bi bi-arrow-up nx-btt-arrow" aria-hidden="true" />
    </button>
  );
}
