import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { SKILLS as SKILL_DATA, SKILL_ICONS, SKILL_COLORS, TIMELINE } from '../data/skills';
import '../styles/home.css';

const SOCIALS = [
  { href: 'https://github.com/suyog123-hub', icon: 'bi-github', label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/suyog-khadka-018985323/', icon: 'bi-linkedin', label: 'LinkedIn' },
  { href: 'mailto:ksuyog697@gmail.com', icon: 'bi-envelope', label: 'Email' },
];

function calcAge() {
  const birth = new Date(2005, 3, 16);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return String(age);
}

export default function Home() {
  const rootRef = useRef(null);
  const terminalWrapRef = useRef(null);
  const terminalBodyRef = useRef(null);
  const wheelRef = useRef(null);
  const iconsWrapRef = useRef(null);
  const arc1Ref = useRef(null);
  const arc2Ref = useRef(null);
  const tabsWrapRef = useRef(null);

  // About terminal typewriter (port of the static script; age computed
  // client-side with the same logic the Django view used).
  useEffect(() => {
    const terminalBody = terminalBodyRef.current;
    const terminalEl = terminalWrapRef.current;
    if (!terminalBody || !terminalEl) return undefined;

    const timers = [];
    const intervals = [];
    let cancelled = false;

    const lines = [
      { type: 'cmd', prompt: '$', text: 'whoami' },
      { type: 'output', text: 'django-developer · python · backend', delay: 100 },
      { type: 'cmd', prompt: '$', text: 'ls projects/' },
      { type: 'output', text: 'portfolio/  ecommerce/  api/  automation/', delay: 100 },
      { type: 'cmd', prompt: '$', text: 'cat status.txt' },
      { type: 'output', text: 'Building things that work.', delay: 100 },
      { type: 'cmd', prompt: '$', text: 'cat info.json' },
      { type: 'json-open' },
      { type: 'json', key: 'name', val: '"Suyog Khadka"' },
      { type: 'json', key: 'age', val: calcAge() },
      { type: 'json', key: 'email', val: '"ksuyog697@gmail.com"' },
      { type: 'json', key: 'phone', val: '"+977 9766387873"' },
      { type: 'json', key: 'location', val: '"Lalitpur, Imadol"' },
      { type: 'json', key: 'status', val: '"Seeking Internship"' },
      { type: 'json-close' },
      { type: 'cmd', prompt: '$', cursor: true },
    ];

    function typeText(el, text, speed, callback) {
      const safeText = text || '';
      let i = 0;
      const interval = setInterval(() => {
        if (cancelled) {
          clearInterval(interval);
          return;
        }
        if (i >= safeText.length) {
          clearInterval(interval);
          if (callback) callback();
          return;
        }
        el.textContent += safeText[i];
        i += 1;
      }, speed);
      intervals.push(interval);
    }

    function renderLine(line, callback) {
      if (cancelled) return;
      const div = document.createElement('div');
      div.className = 'about-terminal-line';

      if (line.type === 'cmd') {
        const prompt = document.createElement('span');
        prompt.className = 'about-terminal-prompt';
        prompt.textContent = line.prompt + ' ';
        div.appendChild(prompt);

        const cmd = document.createElement('span');
        cmd.className = 'about-terminal-cmd';
        div.appendChild(cmd);
        terminalBody.appendChild(div);

        if (line.cursor) {
          timers.push(setTimeout(() => {
            if (cancelled) return;
            div.classList.add('visible');
            typeText(cmd, line.text || '', 50, () => {
              if (cancelled) return;
              const cursor = document.createElement('span');
              cursor.className = 'about-cursor';
              div.appendChild(cursor);
            });
          }, 80));
          return;
        }

        timers.push(setTimeout(() => {
          if (cancelled) return;
          div.classList.add('visible');
          typeText(cmd, line.text, 40, callback);
        }, 80));
      } else if (line.type === 'output') {
        div.className = 'about-terminal-line about-terminal-output';
        div.textContent = line.text;
        terminalBody.appendChild(div);
        timers.push(setTimeout(() => {
          if (!cancelled) div.classList.add('visible');
        }, 50));
        timers.push(setTimeout(callback, line.delay || 80));
      } else if (line.type === 'json-open') {
        const out = document.createElement('div');
        out.className = 'about-terminal-line about-terminal-output about-terminal-output visible';
        out.innerHTML = '<span class="about-json-brace">{</span>';
        terminalBody.appendChild(out);
        timers.push(setTimeout(callback, 40));
      } else if (line.type === 'json') {
        const out = document.createElement('div');
        out.className = 'about-terminal-line about-terminal-output';
        out.innerHTML = '&nbsp;&nbsp;<span class="about-json-key">"' + line.key + '"</span>: <span class="about-json-str">' + line.val + '</span>';
        terminalBody.appendChild(out);
        timers.push(setTimeout(() => {
          if (cancelled) return;
          div.classList.add('visible');
          out.classList.add('visible');
        }, 30));
        timers.push(setTimeout(callback, 60));
      } else if (line.type === 'json-close') {
        const out = document.createElement('div');
        out.className = 'about-terminal-line about-terminal-output about-terminal-output visible';
        out.innerHTML = '<span class="about-json-brace">}</span>';
        terminalBody.appendChild(out);
        timers.push(setTimeout(callback, 40));
      }
    }

    let started = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !started) {
          started = true;
          let idx = 0;
          function nextLine() {
            if (cancelled || idx >= lines.length) return;
            renderLine(lines[idx], () => {
              idx += 1;
              nextLine();
            });
          }
          timers.push(setTimeout(nextLine, 600));
        }
      });
    }, { threshold: 0.3 });
    observer.observe(terminalEl);

    return () => {
      cancelled = true;
      observer.disconnect();
      timers.forEach(clearTimeout);
      intervals.forEach(clearInterval);
    };
  }, []);

  // Scroll reveals for [data-anim] elements + bio list items.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const observers = [];

    const animEls = root.querySelectorAll('[data-anim]');
    const animObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseFloat(el.dataset.delay) || 0;
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        el.style.transitionDelay = delay * 1000 + 'ms';
        el.style.opacity = '1';
        el.style.transform = 'none';
        animObserver.unobserve(el);
      });
    }, { threshold: 0.15 });

    animEls.forEach((el) => {
      const anim = el.dataset.anim;
      el.style.opacity = '0';
      if (anim === 'fade-up') el.style.transform = 'translateY(30px)';
      if (anim === 'fade-left') el.style.transform = 'translateX(-30px)';
      if (anim === 'fade-right') el.style.transform = 'translateX(30px)';
      animObserver.observe(el);
    });
    observers.push(animObserver);

    const bioItems = root.querySelectorAll('.about-bio-item');
    const bioObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          bioObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    bioItems.forEach((item, i) => {
      item.style.transitionDelay = (i * 0.15) + 's';
      bioObserver.observe(item);
    });
    observers.push(bioObserver);

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Skills wheel (port of the static GSAP wheel script, behavior unchanged).
  useEffect(() => {
    const wheel = wheelRef.current;
    const iconsWrap = iconsWrapRef.current;
    const arc1 = arc1Ref.current;
    const arc2 = arc2Ref.current;
    const tabsWrap = tabsWrapRef.current;
    if (!wheel || !iconsWrap) return undefined;

    const SKILLS = SKILL_DATA.map((s) => ({
      ...s,
      color: SKILL_COLORS[s.key],
      icon: SKILL_ICONS[s.key] || 'bi-star',
    }));

    Object.keys(SKILL_ICONS).forEach((k) => {
      if (SKILL_ICONS[k].indexOf('img:') === 0) {
        const img = new Image();
        img.src = SKILL_ICONS[k].slice(4);
      }
    });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMob = window.innerWidth <= 760;
    const CATS = {
      Backend: ['Backend', 'Database', 'Other'],
      Frontend: ['Frontend'],
      DevOps: ['DevOps'],
      Cloud: ['Cloud'],
    };
    let DATA = [];
    let N = 0;
    let STEP = Math.PI * 2;

    let items = [];
    let R = 0;
    let peakY = 0;
    let cx = 0;
    let cy = 0;
    let W = 0;
    const SPREAD = 1.42;
    let pinned = false;
    let stepEff = 0;
    let rot = 0;
    let targetRot = 0;
    let activeIndex = 0;
    const proxy = { v: 0 };
    let tween = null;

    function layout() {
      const rect = wheel.getBoundingClientRect();
      W = rect.width || 900;
      R = Math.max(210, Math.min(W * 0.38, isMob ? 260 : 360));
      peakY = 72;
      cy = R + peakY;
      cx = W / 2;
      wheel.style.height = (peakY + R + 54) + 'px';
      iconsWrap.style.height = wheel.style.height;
      setArc(arc1, R);
      setArc(arc2, R + 34);

      const gapPx = isMob ? 92 : 150;
      const maxAngle = Math.asin(Math.min(1, Math.max(0.3, (W / 2 - 70) / R)));
      const fit = Math.min(2 * SPREAD, 2 * maxAngle) / Math.max(N - 1, 1);
      pinned = (gapPx / R) <= fit;
      stepEff = pinned ? (gapPx / R) : STEP;
    }
    function setArc(el, r) {
      if (!el) return;
      el.style.width = (r * 2) + 'px';
      el.style.height = (r * 2) + 'px';
      el.style.left = (cx - r) + 'px';
      el.style.top = (peakY - (r - R)) + 'px';
    }

    function buildWheel(cat) {
      const allowed = CATS[cat] || null;
      DATA = SKILLS.filter((s) => !allowed || allowed.indexOf(s.cat) !== -1);
      if (isMob) DATA = DATA.slice(0, 9);
      N = DATA.length;
      STEP = (Math.PI * 2) / Math.max(N, 1);

      iconsWrap.innerHTML = '';
      items = [];

      DATA.forEach((s, i) => {
        const it = document.createElement('div');
        it.className = 'sk-item';
        it.dataset.i = i;
        it.style.setProperty('--cc', s.color);
        it.setAttribute('tabindex', '0');
        it.setAttribute('role', 'button');
        it.setAttribute('aria-label', s.name);
        const iconHTML = s.icon.indexOf('img:') === 0
          ? '<img class="sk-item-img" src="' + s.icon.slice(4) + '" alt="">'
          : '<i class="bi ' + s.icon + '"></i>';
        it.innerHTML =
          '<div class="sk-item-pill">' + iconHTML + '</div>' +
          '<span class="sk-item-label">' + s.name + '</span>';
        it.addEventListener('click', () => bringToCenter(i));
        it.addEventListener('focus', () => bringToCenter(i));
        iconsWrap.appendChild(it);
        items.push(it);
      });

      rot = 0;
      targetRot = 0;
      if (tween) tween.kill();
      layout();
      activeIndex = pinned ? Math.floor((N - 1) / 2) : 0;
      place();
      refreshActive();
    }

    function place() {
      items.forEach((it, i) => {
        const a = pinned
          ? (i - (N - 1) / 2) * stepEff
          : norm(i * STEP - rot);
        const abs = Math.abs(a);
        const visible = abs <= SPREAD + 0.02;
        if (!visible) {
          it.style.opacity = '0';
          it.style.pointerEvents = 'none';
          it.style.transform = 'translate(-50%, -50%) scale(0.4)';
          it.classList.remove('active');
          return;
        }
        const x = cx + Math.sin(a) * R;
        const y = cy - Math.cos(a) * R;
        const depth = Math.cos(a);
        const scale = 0.55 + 0.45 * depth;
        const pillSize = (isMob ? 66 : 96) * scale;
        it.style.pointerEvents = 'auto';
        it.style.opacity = String(0.35 + 0.65 * depth);
        it.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%, -50%) scale(' + scale + ')';
        const pill = it.querySelector('.sk-item-pill');
        pill.style.width = pillSize + 'px';
        pill.style.height = pillSize + 'px';
        pill.style.fontSize = (isMob ? 30 : 46) * scale + 'px';

        if (pinned ? i === activeIndex : abs <= STEP * 0.5) it.classList.add('active');
        else it.classList.remove('active');
      });
    }
    function norm(a) {
      let v = a;
      while (v > Math.PI) v -= Math.PI * 2;
      while (v < -Math.PI) v += Math.PI * 2;
      return v;
    }

    function refreshActive() {
      if (pinned) return;
      let best = 0;
      let bd = Infinity;
      items.forEach((it, i) => {
        const a = Math.abs(norm(i * STEP - rot));
        if (a < bd) {
          bd = a;
          best = i;
        }
      });
      activeIndex = best;
    }

    function animateTo(r) {
      targetRot = r;
      if (tween) tween.kill();
      proxy.v = rot;
      tween = gsap.to(proxy, {
        v: targetRot, duration: reduce ? 0 : 0.7, ease: 'power2.inOut',
        onUpdate: () => {
          rot = proxy.v;
          place();
          refreshActive();
        },
      });
    }
    function bringToCenter(i) {
      if (pinned) {
        activeIndex = i;
        place();
        return;
      }
      const a = norm(i * STEP - rot);
      animateTo(rot + a);
    }
    function move(dir) {
      const nextIdx = (activeIndex + dir + N) % N;
      if (pinned) {
        activeIndex = nextIdx;
        place();
      } else {
        bringToCenter(nextIdx);
      }
      const it = items[nextIdx];
      if (it) it.focus({ preventScroll: true });
    }

    function onKeyDown(e) {
      if (e.key === 'ArrowRight') {
        move(1);
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        move(-1);
        e.preventDefault();
      }
    }
    function onResize() {
      layout();
      place();
      refreshActive();
    }
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    const headerEl = rootRef.current;
    const introTweens = [];
    if (headerEl) {
      introTweens.push(gsap.from(headerEl.querySelector('.sk-badge'), { y: 20, opacity: 0, duration: 0.7, delay: 0.1, ease: 'power3.out' }));
      introTweens.push(gsap.from(headerEl.querySelector('.sk-title'), { y: 30, opacity: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' }));
      introTweens.push(gsap.from(headerEl.querySelector('.sk-desc'), { y: 24, opacity: 0, duration: 0.8, delay: 0.32, ease: 'power3.out' }));
      introTweens.push(gsap.from(headerEl.querySelector('.sk-actions'), { y: 20, opacity: 0, duration: 0.8, delay: 0.42, ease: 'power3.out' }));
      introTweens.push(gsap.from(headerEl.querySelector('.sk-tabs'), { y: 16, opacity: 0, duration: 0.7, delay: 0.5, ease: 'power3.out' }));
    }

    // Category tabs.
    const tabBtns = tabsWrap ? [...tabsWrap.querySelectorAll('.sk-tab')] : [];
    let currentCat = 'Backend';
    const tabHandlers = [];
    tabBtns.forEach((btn) => {
      function onClick() {
        if (btn.dataset.cat === currentCat) return;
        currentCat = btn.dataset.cat;
        tabBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        buildWheel(currentCat);
        if (!reduce) {
          gsap.fromTo(iconsWrap, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.out' });
        }
      }
      btn.addEventListener('click', onClick);
      tabHandlers.push([btn, onClick]);
    });

    buildWheel(currentCat);

    const itemsTween = gsap.from(items, {
      opacity: 0, duration: 0.7, stagger: 0.045, delay: 0.7, ease: 'power2.out',
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      tabHandlers.forEach(([btn, handler]) => btn.removeEventListener('click', handler));
      if (tween) tween.kill();
      introTweens.forEach((t) => t && t.kill());
      if (itemsTween) itemsTween.kill();
    };
  }, []);

  return (
    <div ref={rootRef}>
      <section id="hero" className="page-section" style={{ minHeight: 'auto', display: 'flex', alignItems: 'center', padding: '125px 0 60px' }}>
        <div className="container">
          <div className="row gy-5 align-items-center">
            <div className="col-lg-6 order-2 order-lg-1">
              <div data-aos="fade-up" data-aos-delay="50">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(61,99,255,0.1)', border: '1px solid rgba(61,99,255,0.25)', color: 'var(--accent-light)', fontSize: 13, fontWeight: 600, padding: '7px 16px', borderRadius: 20, marginBottom: 20 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 8px rgba(61,99,255,0.7)', animation: 'hpulse 2s infinite' }} />
                  Available for work
                </div>
              </div>

              <h1 data-aos="fade-up" data-aos-delay="100" style={{ fontFamily: 'var(--font-display)', fontSize: 52, fontWeight: 700, lineHeight: 1.15, marginBottom: 12, color: 'var(--text-secondary)' }}>
                Hello, I&apos;m<br />
                <span style={{ background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block', fontSize: 58, marginTop: 4 }}>Suyog Khadka</span>
              </h1>

              <h2 data-aos="fade-up" data-aos-delay="150" style={{ fontFamily: 'var(--font-body)', fontSize: 22, fontWeight: 500, marginBottom: 24, color: 'var(--text-muted)' }}>
                <span>Django</span> <span style={{ color: 'var(--accent-light)', fontWeight: 700 }}>Developer</span>
              </h2>

              <div data-aos="fade-up" data-aos-delay="200" style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 28 }}>
                <div style={{ width: 3, borderRadius: 2, flexShrink: 0, background: 'linear-gradient(to bottom,var(--accent),transparent)', minHeight: '100%', alignSelf: 'stretch' }} />
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text-secondary)', margin: 0 }}>
                  Aspiring Django developer with{' '}
                  <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>hands-on experience</span>{' '}
                  in building web applications using Django&apos;s{' '}
                  <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>MVT architecture</span>.
                  Proficient in{' '}
                  <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>CRUD operations</span>,{' '}
                  <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>DRF APIs</span>, and{' '}
                  <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>database models</span>.
                </p>
              </div>

              <div data-aos="fade-up" data-aos-delay="250" style={{ display: 'flex', alignItems: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px 24px', marginBottom: 28, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ flex: 1, textAlign: 'center', minWidth: 70 }}>
                  <strong style={{ display: 'block', fontSize: 22, fontWeight: 800, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>Jr</strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, display: 'block' }}>Backend developer</span>
                </div>
                <div style={{ width: 1, height: 32, background: 'var(--border-light)' }} />
                <div style={{ flex: 1, textAlign: 'center', minWidth: 70 }}>
                  <strong style={{ display: 'block', fontSize: 22, fontWeight: 800, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>10+</strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, display: 'block' }}>Projects</span>
                </div>
                <div style={{ width: 1, height: 32, background: 'var(--border-light)' }} />
                <div style={{ flex: 1, textAlign: 'center', minWidth: 70 }}>
                  <strong style={{ display: 'block', fontSize: 22, fontWeight: 800, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>5+</strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, display: 'block' }}>Technologies</span>
                </div>
              </div>

              <div data-aos="fade-up" data-aos-delay="300" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
                <Link to="/project" className="btn-glow"><i className="bi bi-folder2-open" />View My Work</Link>
                <Link to="/contact" className="btn-ghost"><i className="bi bi-chat-dots" />Get In Touch</Link>
              </div>

              <div data-aos="fade-up" data-aos-delay="350" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--surface-solid)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 16, textDecoration: 'none', transition: 'all 0.3s' }}
                  >
                    <i className={`bi ${s.icon}`} />
                  </a>
                ))}
                <div style={{ width: 1, height: 20, background: 'var(--border-light)', margin: '0 4px' }} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Follow me</span>
              </div>
            </div>

            <div className="col-lg-6 order-1 order-lg-2">
              <div data-aos="fade-left" data-aos-delay="300" data-aos-duration="1000" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                <div style={{ position: 'absolute', width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle,rgba(61,99,255,0.12) 0%,transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />

                <div className="terminal-window" data-aos="zoom-in" data-aos-delay="500" style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 2 }}>
                  <div className="terminal-bar">
                    <span className="dot red" />
                    <span className="dot yellow" />
                    <span className="dot green" />
                    <span className="terminal-label">suyog@portfolio</span>
                  </div>
                  <div className="terminal-body">
                    <div className="terminal-line"><span className="prompt">$</span><span className="cmd">whoami</span></div>
                    <div className="terminal-line output">Suyog Khadka</div>
                    <div className="terminal-line"><span className="prompt">$</span><span className="cmd">cat role.txt</span></div>
                    <div className="terminal-line output">Django Developer</div>
                    <div className="terminal-line"><span className="prompt">$</span><span className="cmd">echo $STACK</span></div>
                    <div className="terminal-line output">Python &middot; Django &middot; PostgreSQL &middot; DRF</div>
                    <div className="terminal-line"><span className="prompt">$</span><span className="cmd">cat skills.json</span></div>
                    <div className="terminal-line output">{'{'}</div>
                    <div className="terminal-line output" style={{ paddingLeft: 36 }}>&quot;django&quot;: &quot;expert&quot;,</div>
                    <div className="terminal-line output" style={{ paddingLeft: 36 }}>&quot;python&quot;: &quot;advanced&quot;,</div>
                    <div className="terminal-line output" style={{ paddingLeft: 36 }}>&quot;postgresql&quot;: &quot;proficient&quot;,</div>
                    <div className="terminal-line output" style={{ paddingLeft: 36 }}>&quot;docker&quot;: &quot;learning&quot;</div>
                    <div className="terminal-line output">{'}'}</div>
                    <div className="terminal-line">
                      <span className="prompt">$</span>
                      <span style={{ color: 'var(--accent)', animation: 'blink 1s step-end infinite' }}>_</span>
                    </div>
                  </div>
                </div>

                <div style={{ position: 'absolute', zIndex: 3, top: '5%', left: '-8%', background: 'var(--surface)', border: '1px solid rgba(61,99,255,0.2)', borderRadius: 14, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, backdropFilter: 'blur(10px)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', animation: 'fud 4s ease-in-out infinite' }} data-aos="fade-down" data-aos-delay="700">
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(61,99,255,0.1)', border: '1px solid rgba(61,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: 'var(--accent-light)', flexShrink: 0 }}><i className="bi bi-hurricane" /></div>
                  <div><strong style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>Framework</strong><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Django &amp; DRF</span></div>
                </div>

                <div style={{ position: 'absolute', zIndex: 3, bottom: '18%', left: '-12%', background: 'var(--surface)', border: '1px solid rgba(61,99,255,0.2)', borderRadius: 14, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, backdropFilter: 'blur(10px)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', animation: 'fud 4s ease-in-out infinite 1.5s' }} data-aos="fade-up" data-aos-delay="800">
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(61,99,255,0.1)', border: '1px solid rgba(61,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: 'var(--accent-light)', flexShrink: 0 }}><i className="bi bi-database" /></div>
                  <div><strong style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>Database</strong><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>PostgreSQL</span></div>
                </div>

                <div style={{ position: 'absolute', zIndex: 3, bottom: '10%', right: '-6%', background: 'var(--surface)', border: '1px solid rgba(61,99,255,0.2)', borderRadius: 14, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, backdropFilter: 'blur(10px)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', animation: 'fud 4s ease-in-out infinite 3s' }} data-aos="fade-left" data-aos-delay="900">
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(61,99,255,0.1)', border: '1px solid rgba(61,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: 'var(--accent-light)', flexShrink: 0 }}><i className="bi bi-box" /></div>
                  <div><strong style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>DevOps</strong><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Docker &amp; Linux</span></div>
                </div>

                <div style={{ position: 'absolute', top: '5%', right: '-3%', zIndex: 3, background: 'var(--gradient)', borderRadius: 16, padding: '14px 18px', textAlign: 'center', boxShadow: '0 8px 24px rgba(61,99,255,0.4)', animation: 'fud 5s ease-in-out infinite 0.5s' }} data-aos="zoom-in" data-aos-delay="1000">
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1 }}>10+</div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>Projects</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-cyber" id="aboutSection">
        <div className="about-orb about-orb-1" />
        <div className="about-orb about-orb-2" />
        <div className="about-orb about-orb-3" />

        <div className="about-container">
          <div className="about-header" data-anim="fade-up">
            <div className="about-header-label">
              <span className="about-header-tag">01</span>
              <span className="about-header-text">About</span>
              <div className="about-header-line" />
            </div>
            <div className="about-header-prompt">
              <span className="about-prompt-dollar">$</span>
              <span className="about-prompt-cmd">cat about.py</span>
            </div>
          </div>

          <div className="about-split">
            <div className="about-terminal-wrap" data-anim="fade-right" data-delay="0.2">
              <div className="about-terminal" id="aboutTerminal" ref={terminalWrapRef}>
                <div className="about-terminal-glow" />
                <div className="about-terminal-bar">
                  <div className="about-terminal-dots">
                    <span className="about-dot about-dot-red" />
                    <span className="about-dot about-dot-yellow" />
                    <span className="about-dot about-dot-green" />
                  </div>
                  <span className="about-terminal-label">about.py</span>
                  <div className="about-terminal-actions">
                    <i className="bi bi-dash" />
                    <i className="bi bi-square" />
                    <i className="bi bi-x" />
                  </div>
                </div>
                <div className="about-terminal-body" id="terminalBody" ref={terminalBodyRef} />
                <div className="about-terminal-scanlines" />
              </div>
            </div>

            <div className="about-bio" data-anim="fade-left" data-delay="0.4">
              <div className="about-bio-label">About</div>

              <h2 className="about-bio-heading" data-anim="fade-up" data-delay="0.5">
                I build and ship Django applications that survive real users, real servers, and real deadlines.
              </h2>

              <ul className="about-bio-list">
                {[
                  'I own the full delivery lifecycle — from database schema design to production deployment — including the server infrastructure underneath.',
                  'I work with Django, Django REST Framework, and PostgreSQL — building robust backend systems and RESTful APIs.',
                  'I handle deployment, SSL configuration, and server management so the code actually stays running.',
                ].map((text, i) => (
                  <li key={i} className="about-bio-item" data-anim="fade-up" data-delay={String(0.6 + i * 0.1)}>
                    <span className="about-bio-arrow">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M7 5l6 5-6 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>

              <div className="about-bio-stats" data-anim="fade-up" data-delay="0.9">
                <div className="about-stat-card">
                  <div className="about-stat-value">1<span className="about-stat-plus">+</span></div>
                  <div className="about-stat-label">Year Training</div>
                </div>
                <span className="about-stat-dot">·</span>
                <span className="about-stat-pill">Django Developer</span>
                <span className="about-stat-pill">Python Backend</span>
                <span className="about-stat-pill">REST APIs</span>
              </div>

              <div className="about-bio-actions" data-anim="fade-up" data-delay="1.0">
                <a href="/images/resume.png" target="_blank" rel="noopener noreferrer" className="about-btn about-btn-primary">
                  <span className="about-btn-glow" />
                  <i className="bi bi-download" />
                  <span>Download CV</span>
                </a>
                <Link to="/contact" className="about-btn about-btn-ghost">
                  <i className="bi bi-chat-dots" />
                  <span>Contact Me</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="skills-section" className="sk">
        <div className="sk-bg" aria-hidden="true">
          <div className="sk-glow sk-glow-tl" />
          <div className="sk-glow sk-glow-br" />
          <div className="sk-grid" />
          <div className="sk-noise" />
          <div className="sk-stars" id="skStars" />
          <div className="sk-floats" aria-hidden="true">
            <span className="sk-float sk-f1" />
            <span className="sk-float sk-f2" />
            <span className="sk-float sk-f3" />
            <span className="sk-float sk-f4" />
            <span className="sk-float sk-f5" />
            <span className="sk-float sk-f6" />
          </div>
        </div>

        <div className="sk-inner">
          <header className="sk-header">
            <span className="sk-badge"><span className="sk-badge-dot" />Tech &amp; Tools</span>
            <h1 className="sk-title">My <span className="sk-title-accent">Skills</span></h1>
            <p className="sk-desc">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
              tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,
              quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </p>
            <div className="sk-actions">
              <Link to="/contact" className="sk-btn-contact">contact me</Link>
              <Link to="/project" className="sk-link">
                see more <i className="bi bi-arrow-right" />
              </Link>
            </div>
            <div className="sk-tabs" id="skTabs" role="tablist" aria-label="Skill categories" ref={tabsWrapRef}>
              <button className="sk-tab is-active" type="button" role="tab" aria-selected="true" data-cat="Backend">Backend</button>
              <button className="sk-tab" type="button" role="tab" aria-selected="false" data-cat="Frontend">Frontend</button>
              <button className="sk-tab" type="button" role="tab" aria-selected="false" data-cat="DevOps">DevOps</button>
              <button className="sk-tab" type="button" role="tab" aria-selected="false" data-cat="Cloud">Cloud</button>
            </div>
          </header>

          <div className="sk-stage" id="skStage">
            <div className="sk-wheel" id="skWheel" ref={wheelRef}>
              <div className="sk-arc sk-arc-2" id="skArc2" aria-hidden="true" ref={arc2Ref} />
              <div className="sk-arc sk-arc-1" id="skArc1" aria-hidden="true" ref={arc1Ref} />
              <div className="sk-wheel-icons" id="skWheelIcons" ref={iconsWrapRef} />
              <div className="sk-wheel-hint" id="skWheelHint">
                <i className="bi bi-arrow-left" /> click a skill or use &larr; &rarr; keys <i className="bi bi-arrow-right" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-timeline-section">
        <div className="about-container">
          <div className="about-header" data-anim="fade-up">
            <div className="about-header-label">
              <span className="about-header-tag">02</span>
              <span className="about-header-text">Experience</span>
              <div className="about-header-line" />
            </div>
            <div className="about-header-prompt">
              <span className="about-prompt-dollar">$</span>
              <span className="about-prompt-cmd">ls experience/</span>
            </div>
          </div>

          <h2 className="about-section-title" data-anim="fade-up" data-delay="0.15">The Timeline</h2>
          <p className="about-section-subtitle" data-anim="fade-up" data-delay="0.25">
            Where the learning happened and the skills were built.
          </p>

          <div className="timeline-wrap">
            <div className="timeline-line" />
            {TIMELINE.map((entry) => (
              <div
                key={entry.title + entry.company}
                className={`timeline-entry ${entry.side}`}
                data-anim={entry.anim}
                data-delay={entry.delay}
              >
                <div className={`timeline-node ${entry.node}`} />
                <div className="timeline-card" data-tilt-mini>
                  <div className="timeline-card-glow" style={{ '--glow': entry.color }} />
                  <div className="timeline-card-accent" style={{ background: entry.color }} />
                  <div className="timeline-card-meta">
                    <span className="timeline-card-date"><i className="bi bi-calendar3" />{entry.date}</span>
                    <span className="timeline-card-sep">|</span>
                    <span className="timeline-card-loc"><i className="bi bi-geo-alt" />{entry.loc}</span>
                  </div>
                  <h3 className="timeline-card-title">{entry.title}</h3>
                  <p className="timeline-card-company" style={{ color: entry.color }}>{entry.company}</p>
                  <p className="timeline-card-desc">{entry.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
