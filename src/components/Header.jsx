import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'bi-house' },
  { to: '/project', label: 'Projects', icon: 'bi-folder' },
  { to: '/testimonials', label: 'Testimonials', icon: 'bi-chat-quote' },
  { to: '/contact', label: 'Contact', icon: 'bi-envelope' },
];

const SOCIALS = [
  { href: 'https://github.com/suyog123-hub', title: 'GitHub', label: 'GitHub profile', icon: 'bi-github' },
  { href: 'https://www.linkedin.com/in/suyog-khadka-018985323/', title: 'LinkedIn', label: 'LinkedIn profile', icon: 'bi-linkedin' },
  { href: 'mailto:ksuyog697@gmail.com', title: 'Email', label: 'Send email', icon: 'bi-envelope' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const innerRef = useRef(null);
  const navRef = useRef(null);
  const indicatorRef = useRef(null);
  const mobileRef = useRef(null);

  // Navbar scroll behaviour: compact when scrolled, hide on scroll down / show on up.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;
    let lastScroll = 0;
    const UP_THRESHOLD = 10;
    const DOWN_THRESHOLD = 10;

    function onScroll() {
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 60);
      if (y < 80) {
        header.classList.remove('hidden');
        lastScroll = y;
        return;
      }
      if (y - lastScroll > DOWN_THRESHOLD) {
        header.classList.add('hidden');
      } else if (lastScroll - y > UP_THRESHOLD) {
        header.classList.remove('hidden');
      }
      lastScroll = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sliding hover indicator + magnetic links + subtle tilt (desktop only).
  useEffect(() => {
    if (window.innerWidth < 950) return undefined;
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    const cleanups = [];

    if (nav && indicator) {
      const links = nav.querySelectorAll('.nx-link');
      function moveIndicator(el) {
        const navRect = nav.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        indicator.style.left = elRect.left - navRect.left + 'px';
        indicator.style.width = elRect.width + 'px';
        indicator.classList.add('visible');
      }
      function hideIndicator() {
        indicator.classList.remove('visible');
      }
      links.forEach((link) => {
        const enter = () => moveIndicator(link);
        link.addEventListener('mouseenter', enter);
        link.addEventListener('focus', enter);
        cleanups.push(() => {
          link.removeEventListener('mouseenter', enter);
          link.removeEventListener('focus', enter);
        });
      });
      nav.addEventListener('mouseleave', hideIndicator);
      cleanups.push(() => nav.removeEventListener('mouseleave', hideIndicator));
    }

    // Magnetic effect on desktop nav links + social icons.
    function attachMagnetic(selector, factorY) {
      document.querySelectorAll(selector).forEach((el) => {
        function onMove(e) {
          const r = el.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          el.style.transform = `translate(${x * 0.15}px, ${y * factorY - 3}px)`;
        }
        function onLeave() {
          el.style.transform = '';
        }
        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          el.removeEventListener('mousemove', onMove);
          el.removeEventListener('mouseleave', onLeave);
        });
      });
    }
    attachMagnetic('.nx-link', 0.15);
    attachMagnetic('.nx-social', 0.15);

    // Subtle navbar tilt on mouse.
    const inner = innerRef.current;
    function onTilt(e) {
      if (!inner) return;
      const cw = window.innerWidth / 2;
      const ch = window.innerHeight / 2;
      const rotY = ((e.clientX - cw) / cw) * 0.3;
      const rotX = ((e.clientY - ch) / ch) * -0.15;
      inner.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }
    document.addEventListener('mousemove', onTilt);
    cleanups.push(() => document.removeEventListener('mousemove', onTilt));

    return () => cleanups.forEach((fn) => fn());
  }, []);

  // Mobile menu: body scroll lock, Escape to close, close on desktop resize.
  useEffect(() => {
    document.body.classList.toggle('nx-menu-open', menuOpen);
    if (!menuOpen) return undefined;

    const firstLink = mobileRef.current
      ? mobileRef.current.querySelector('.nx-mobile-link')
      : null;
    let focusTimer = null;
    if (firstLink) focusTimer = setTimeout(() => firstLink.focus(), 350);

    function onKey(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    function onResize() {
      if (window.innerWidth > 950) setMenuOpen(false);
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.classList.remove('nx-menu-open');
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      if (focusTimer) clearTimeout(focusTimer);
    };
  }, [menuOpen]);

  return (
    <>
      <header id="header" className="nx-header" role="banner" ref={headerRef}>
        <div className="nx-header-inner" ref={innerRef}>
          <Link to="/" className="nx-logo" aria-label="Home — Suyog Khadka">
            <span className="nx-logo-text">
              <span className="nx-bracket">&lt;</span>Suyog<span className="nx-bracket">/&gt;</span>
              <span className="nx-cursor" aria-hidden="true" />
            </span>
          </Link>

          <nav className="nx-nav" role="navigation" aria-label="Main navigation" ref={navRef}>
            <ul className="nx-nav-list">
              {NAV_ITEMS.map((item) => (
                <li className="nx-nav-item" key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => 'nx-link' + (isActive ? ' active' : '')}
                    end={item.to === '/'}
                  >
                    <i className={`bi ${item.icon}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="nx-hover-indicator" aria-hidden="true" ref={indicatorRef} />
          </nav>

          <div className="nx-socials" aria-label="Social links">
            {SOCIALS.map((s) => (
              <a
                key={s.title}
                href={s.href}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel={s.href.startsWith('http') ? 'noopener' : undefined}
                className="nx-social"
                title={s.title}
                aria-label={s.label}
              >
                <i className={`bi ${s.icon}`} aria-hidden="true" />
              </a>
            ))}
          </div>

          <button
            className={'nx-hamburger' + (menuOpen ? ' open' : '')}
            id="nxHamburger"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        className={'nx-mobile' + (menuOpen ? ' open' : '')}
        id="nxMobile"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        ref={mobileRef}
      >
        <div className="nx-mobile-bg" id="nxMobileBg" onClick={() => setMenuOpen(false)} />
        <div className="nx-mobile-panel">
          <nav className="nx-mobile-links" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => 'nx-mobile-link' + (isActive ? ' active' : '')}
                onClick={() => setMenuOpen(false)}
              >
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            ))}
            <NavLink
              to="/"
              className={({ isActive }) => 'nx-mobile-link' + (isActive ? ' active' : '')}
              onClick={() => setMenuOpen(false)}
            >
              <i className="bi bi-person" aria-hidden="true" />
              <span>About</span>
            </NavLink>
          </nav>
          <div className="nx-mobile-socials">
            {SOCIALS.map((s) => (
              <a
                key={s.title}
                href={s.href}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel={s.href.startsWith('http') ? 'noopener' : undefined}
                aria-label={s.label}
              >
                <i className={`bi ${s.icon}`} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
