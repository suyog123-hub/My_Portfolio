import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { showFlash } from '../components/Flash';
import '../styles/contact.css';

// NOTE: the static site's base CSS hides #contactBg and the .cst-cursor-*/orb
// layers (display:none !important) to keep the minimal global background, so
// the Three.js particle canvas was never visible. The elements are kept for
// parity, but the invisible WebGL scene is not initialised in React.
export default function Contact() {
  const rootRef = useRef(null);
  const formRef = useRef(null);
  const titleRef = useRef(null);
  const underlineRef = useRef(null);
  const [submitState, setSubmitState] = useState(''); // '', 'loading', 'success'
  const timersRef = useRef([]);

  // Intro animations (port of the static page script): title letter reveal,
  // badge/sub fades, cards slide in, staggered fields, magnetic buttons.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const cleanups = [];
    const timers = [];
    timersRef.current = timers;

    gsap.registerPlugin(ScrollTrigger);

    const titleInner = titleRef.current;
    if (titleInner) {
      const text = titleInner.textContent;
      titleInner.innerHTML = '';
      [...text].forEach((ch, i) => {
        const span = document.createElement('span');
        span.textContent = ch === ' ' ? '\u00a0' : ch;
        span.style.cssText =
          'display:inline-block;opacity:0;filter:blur(12px);transform:translateY(24px) rotateX(20deg);transition:all 0.6s cubic-bezier(0.16,1,0.3,1);transition-delay:' + (i * 35) + 'ms;';
        titleInner.appendChild(span);
      });
      timers.push(setTimeout(() => {
        titleInner.querySelectorAll('span').forEach((s) => {
          s.style.opacity = '1';
          s.style.filter = 'blur(0)';
          s.style.transform = 'translateY(0) rotateX(0)';
        });
        timers.push(setTimeout(() => {
          if (underlineRef.current) underlineRef.current.classList.add('grown');
        }, text.length * 35 + 400));
      }, 500));
    }

    const tweens = [
      gsap.from(root.querySelector('.cst-hero-badge'), { y: 20, opacity: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' }),
      gsap.from(root.querySelector('.cst-hero-sub'), { y: 20, opacity: 0, duration: 0.8, delay: 0.6, ease: 'power3.out' }),
      gsap.from(root.querySelector('.cst-card-info'), { x: -80, opacity: 0, duration: 0.9, delay: 0.4, ease: 'power3.out' }),
      gsap.from(root.querySelector('.cst-card-form'), { x: 80, opacity: 0, duration: 0.9, delay: 0.6, ease: 'power3.out' }),
      gsap.from(root.querySelectorAll('.cst-field'), { y: 20, opacity: 0, duration: 0.5, stagger: 0.08, delay: 1, ease: 'power2.out' }),
    ];

    root.querySelectorAll('.magnetic').forEach((btn) => {
      function onMove(e) {
        const r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.15 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.15 + 'px)';
      }
      function onLeave() {
        btn.style.transform = 'translate(0,0)';
      }
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      timers.forEach(clearTimeout);
      tweens.forEach((t) => t && t.kill());
      cleanups.forEach((fn) => fn());
    };
  }, []);

  useEffect(() => () => {
    (timersRef.current || []).forEach(clearTimeout);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const form = formRef.current;
    const fd = new FormData(form);
    const name = (fd.get('name') || '').toString().trim();
    const email = (fd.get('email') || '').toString().trim();
    const subject = (fd.get('subject') || '').toString().trim();
    const message = (fd.get('message') || '').toString().trim();
    if (!name || !email || !subject || !message) {
      showFlash('Please fill in name, email, subject and message.', false);
      return;
    }
    setSubmitState('loading');

    // Frontend-only (no backend): keep the submission in this browser.
    const record = {
      name,
      email,
      subject,
      message,
      phone: (fd.get('phone') || '').toString().trim() || null,
      address: (fd.get('address') || '').toString().trim() || null,
      created_at: new Date().toISOString(),
    };
    try {
      const saved = JSON.parse(localStorage.getItem('contactMessages') || '[]');
      saved.push(record);
      localStorage.setItem('contactMessages', JSON.stringify(saved));
    } catch (err) {
      // Storage unavailable (private mode) — still show success, as before.
    }

    timersRef.current.push(setTimeout(() => {
      setSubmitState('success');
      showFlash(`Hi ${name}, your form is submitted! Thank you for contacting.`, true);
      form.reset();
      timersRef.current.push(setTimeout(() => setSubmitState(''), 3000));
    }, 700));
  }

  function handleRipple(e) {
    const btn = e.currentTarget;
    const r = btn.getBoundingClientRect();
    const rip = btn.querySelector('.cst-submit-ripple');
    if (rip) {
      rip.style.setProperty('--rx', ((e.clientX - r.left) / r.width) * 100 + '%');
      rip.style.setProperty('--ry', ((e.clientY - r.top) / r.height) * 100 + '%');
    }
  }

  return (
    <div ref={rootRef}>
      <canvas id="contactBg" />
      <div className="cst-cursor-dot" id="cstDot" />
      <div className="cst-cursor-ring" id="cstRing" />
      <div className="cst-cursor-glow" id="cstGlow" />
      <div className="cst-orb cst-orb-1" />
      <div className="cst-orb cst-orb-2" />
      <div className="cst-orb cst-orb-3" />
      <div className="cst-grid" />

      <section className="cst" id="contactSection">
        <div className="cst-wrap">
          <div className="cst-hero">
            <div className="cst-hero-badge" data-cst-a="fade">
              <span className="cst-hero-badge-dot" />
              <span className="cst-hero-badge-num">06</span>
              <span className="cst-hero-badge-text">Contact</span>
              <span className="cst-hero-badge-line" />
            </div>
            <h1 className="cst-hero-title" id="cstTitle">
              <span className="cst-hero-title-inner" ref={titleRef}>Get In Touch</span>
            </h1>
            <div className="cst-hero-underline" id="cstUnderline" ref={underlineRef} />
            <p className="cst-hero-sub" data-cst-a="fade">
              Have a project in mind? Let&apos;s build something extraordinary together.
            </p>
          </div>

          <div className="cst-grid-2">
            <div className="cst-card cst-card-info" data-cst-a="slide-left">
              <div className="cst-card-glow" />
              <div className="cst-card-inner">
                <div className="cst-info-header">
                  <span className="cst-info-badge">
                    <i className="fa-solid fa-paper-plane" />
                    Contact Info
                  </span>
                  <h2 className="cst-info-title">Let&apos;s Work Together</h2>
                  <p className="cst-info-desc">
                    Always open to freelance projects, full-time opportunities, and exciting collaborations.
                  </p>
                </div>

                <div className="cst-info-divider" />

                <div className="cst-info-items">
                  <a href="mailto:ksuyog697@gmail.com" className="cst-info-item">
                    <div className="cst-info-icon"><i className="fa-solid fa-envelope" /></div>
                    <div>
                      <span className="cst-info-label">Email</span>
                      <span className="cst-info-value">ksuyog697@gmail.com</span>
                    </div>
                  </a>
                  <a href="tel:9766387873" className="cst-info-item">
                    <div className="cst-info-icon"><i className="fa-solid fa-phone" /></div>
                    <div>
                      <span className="cst-info-label">Phone</span>
                      <span className="cst-info-value">+977 9766387873</span>
                    </div>
                  </a>
                  <div className="cst-info-item">
                    <div className="cst-info-icon"><i className="fa-solid fa-location-dot" /></div>
                    <div>
                      <span className="cst-info-label">Location</span>
                      <span className="cst-info-value">Lalitpur, Imadol, Nepal</span>
                    </div>
                  </div>
                </div>

                <div className="cst-availability">
                  <span className="cst-avail-dot" />
                  <span className="cst-avail-text">Available for new projects</span>
                </div>

                <div className="cst-socials">
                  <a href="https://github.com/suyog123-hub" target="_blank" rel="noopener noreferrer" className="cst-social magnetic" aria-label="GitHub"><i className="fa-brands fa-github" /></a>
                  <a href="https://www.linkedin.com/in/suyog-khadka-018985323/" target="_blank" rel="noopener noreferrer" className="cst-social magnetic" aria-label="LinkedIn"><i className="fa-brands fa-linkedin-in" /></a>
                  <a href="mailto:ksuyog697@gmail.com" className="cst-social magnetic" aria-label="Email"><i className="fa-solid fa-envelope" /></a>
                </div>
              </div>
            </div>

            <div className="cst-card cst-card-form" data-cst-a="slide-right">
              <div className="cst-card-glow" />
              <div className="cst-card-inner">
                <div className="cst-form-header">
                  <span className="cst-form-badge">
                    <i className="fa-solid fa-pen-nib" />
                    Send Message
                  </span>
                  <h2 className="cst-form-title">Drop Me a Line</h2>
                  <p className="cst-form-sub">I&apos;ll get back to you within 24 hours.</p>
                </div>

                <form ref={formRef} onSubmit={handleSubmit} id="cstForm" className="cst-form" noValidate>
                  <div className="cst-form-row">
                    <div className="cst-field" data-cst-a="field">
                      <label htmlFor="cst-name">Name</label>
                      <div className="cst-input-wrap">
                        <i className="fa-solid fa-user" />
                        <input id="cst-name" type="text" name="name" required placeholder="John Doe" />
                      </div>
                    </div>
                    <div className="cst-field" data-cst-a="field">
                      <label htmlFor="cst-email">Email</label>
                      <div className="cst-input-wrap">
                        <i className="fa-solid fa-envelope" />
                        <input id="cst-email" type="email" name="email" required placeholder="john@example.com" />
                      </div>
                    </div>
                  </div>

                  <div className="cst-field" data-cst-a="field">
                    <label htmlFor="cst-subject">Subject</label>
                    <div className="cst-input-wrap">
                      <i className="fa-solid fa-tag" />
                      <input id="cst-subject" type="text" name="subject" required placeholder="Project Inquiry" />
                    </div>
                  </div>

                  <div className="cst-field" data-cst-a="field">
                    <label htmlFor="cst-message">Message</label>
                    <div className="cst-input-wrap cst-textarea-wrap">
                      <i className="fa-solid fa-comment" />
                      <textarea id="cst-message" name="message" required rows="4" placeholder="Tell me about your project..." />
                    </div>
                  </div>

                  <div className="cst-form-row">
                    <div className="cst-field" data-cst-a="field">
                      <label htmlFor="cst-phone">Phone</label>
                      <div className="cst-input-wrap">
                        <i className="fa-solid fa-phone" />
                        <input id="cst-phone" type="tel" name="phone" placeholder="+977 9766387873" />
                      </div>
                    </div>
                    <div className="cst-field" data-cst-a="field">
                      <label htmlFor="cst-address">Address</label>
                      <div className="cst-input-wrap">
                        <i className="fa-solid fa-location-dot" />
                        <input id="cst-address" type="text" name="address" placeholder="Lalitpur, Nepal" />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`cst-submit magnetic${submitState ? ' ' + submitState : ''}`}
                    id="cstSubmitBtn"
                    disabled={submitState === 'loading'}
                    onMouseDown={handleRipple}
                  >
                    <span className="cst-submit-ripple" />
                    <span className="cst-submit-content" id="cstSubmitContent">
                      <i className="fa-solid fa-paper-plane" />
                      <span>Send Message</span>
                    </span>
                    <span className="cst-submit-loading" id="cstSubmitLoading">
                      <span className="cst-spinner" />
                      <span>Sending...</span>
                    </span>
                    <span className="cst-submit-success" id="cstSubmitSuccess">
                      <svg className="cst-checkmark" viewBox="0 0 52 52">
                        <circle className="cst-checkmark-circle" cx="26" cy="26" r="25" fill="none" />
                        <path className="cst-checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                      </svg>
                      <span>Sent!</span>
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
