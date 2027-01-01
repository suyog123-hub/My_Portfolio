import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { testimonials } from '../data/testimonials';
import { showFlash } from '../components/Flash';
import '../styles/testimonials.css';

// NOTE: as on the contact page, the old base CSS hides #testBg and the
// .tst-cursor-* layers, so the Three.js glass-world scene was never visible.
// The elements are kept; the invisible WebGL scene is not initialised.
export default function Testimonials() {
  const rootRef = useRef(null);
  const titleRef = useRef(null);
  const underlineRef = useRef(null);
  const formRef = useRef(null);
  const touchStartXRef = useRef(0);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const total = testimonials.length;

  function goTo(idx) {
    setCurrent(((idx % total) + total) % total);
  }
  function next() {
    setCurrent((c) => (c + 1) % total);
  }
  function prev() {
    setCurrent((c) => (c - 1 + total) % total);
  }

  // Autoplay (resets whenever the slide changes, pauses on hover).
  useEffect(() => {
    if (paused || total <= 1) return undefined;
    const id = setTimeout(() => setCurrent((c) => (c + 1) % total), 6000);
    return () => clearTimeout(id);
  }, [current, paused, total]);

  // Keyboard navigation while this page is mounted.
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Escape closes the feedback modal.
  useEffect(() => {
    if (!modalOpen) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') setModalOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  // Intro animations + magnetic buttons (port of the static page script).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const cleanups = [];
    const timers = [];

    gsap.registerPlugin(ScrollTrigger);

    const titleEl = titleRef.current;
    if (titleEl) {
      const text = titleEl.textContent;
      titleEl.innerHTML = '';
      [...text].forEach((ch, i) => {
        const span = document.createElement('span');
        span.textContent = ch === ' ' ? '\u00a0' : ch;
        span.style.cssText =
          'display:inline-block;opacity:0;filter:blur(12px);transform:translateY(24px) rotateX(20deg);transition:all 0.6s cubic-bezier(0.16,1,0.3,1);transition-delay:' + (i * 35) + 'ms;';
        titleEl.appendChild(span);
      });
      timers.push(setTimeout(() => {
        titleEl.querySelectorAll('span').forEach((s) => {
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
      gsap.from(root.querySelector('.tst-hero-badge'), { y: 20, opacity: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' }),
      gsap.from(root.querySelector('.tst-hero-sub'), { y: 20, opacity: 0, duration: 0.8, delay: 0.6, ease: 'power3.out' }),
      gsap.from(root.querySelector('.tst-carousel'), { y: 30, opacity: 0, duration: 0.8, delay: 0.8, ease: 'power3.out' }),
      gsap.from(root.querySelector('.tst-cta'), {
        y: 40, opacity: 0, duration: 0.8, delay: 1, ease: 'power3.out',
        scrollTrigger: { trigger: root.querySelector('.tst-cta'), start: 'top 90%' },
      }),
    ];

    root.querySelectorAll('.magnetic').forEach((btn) => {
      function onMove(e) {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + x * 0.2 + 'px,' + y * 0.2 + 'px)';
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

    // Button ripple positions.
    root.querySelectorAll('.tst-btn').forEach((btn) => {
      function onDown(e) {
        const r = btn.getBoundingClientRect();
        const rip = btn.querySelector('.tst-btn-ripple');
        if (rip) {
          rip.style.setProperty('--rx', ((e.clientX - r.left) / r.width) * 100 + '%');
          rip.style.setProperty('--ry', ((e.clientY - r.top) / r.height) * 100 + '%');
        }
      }
      btn.addEventListener('mousedown', onDown);
      cleanups.push(() => btn.removeEventListener('mousedown', onDown));
    });

    return () => {
      timers.forEach(clearTimeout);
      tweens.forEach((t) => t && t.kill());
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // 3D tilt on the CTA card.
  function handleTilt(e) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = ((y - r.height / 2) / (r.height / 2)) * -6;
    const ry = ((x - r.width / 2) / (r.width / 2)) * 6;
    el.style.transition = 'none';
    el.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale3d(1.02,1.02,1.02)';
  }
  function resetTilt(e) {
    const el = e.currentTarget;
    el.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1,1,1)';
    el.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1)';
    setTimeout(() => {
      el.style.transition = '';
    }, 600);
  }

  // Frontend-only feedback form: saved locally, not auto-published
  // (mirrors the old unpublished is_active=False behaviour).
  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const form = formRef.current;
    const fd = new FormData(form);
    const name = (fd.get('name') || '').toString().trim();
    const feedback = (fd.get('feedback') || '').toString().trim();
    if (!name || !feedback) {
      showFlash('Please provide your name and feedback.', false);
      return;
    }
    const record = {
      name,
      role: (fd.get('role') || '').toString().trim() || null,
      company: (fd.get('company') || '').toString().trim() || null,
      email: (fd.get('email') || '').toString().trim() || null,
      feedback,
      image_name: (fd.get('images') && fd.get('images').name) || null,
      created_at: new Date().toISOString(),
    };
    try {
      const saved = JSON.parse(localStorage.getItem('pendingTestimonials') || '[]');
      saved.push(record);
      localStorage.setItem('pendingTestimonials', JSON.stringify(saved));
    } catch (err) {
      // Storage unavailable — still acknowledge the visitor.
    }
    setModalOpen(false);
    form.reset();
    showFlash(`Hi ${name}, your feedback has been submitted!`, true);
  }

  function slideStyle(i) {
    const diff = (i - current + total) % total;
    if (diff === 0) {
      return {
        transform: 'translateX(-50%) scale(1) perspective(1200px) rotateY(0)',
        zIndex: 5, filter: 'blur(0)', opacity: 1, pointerEvents: 'auto',
      };
    }
    if (diff === 1) {
      return {
        transform: 'translateX(50%) scale(0.82) perspective(1200px) rotateY(-5deg)',
        zIndex: 3, filter: 'blur(2px)', opacity: 0.5, pointerEvents: 'none',
      };
    }
    if (diff === total - 1) {
      return {
        transform: 'translateX(-150%) scale(0.82) perspective(1200px) rotateY(5deg)',
        zIndex: 3, filter: 'blur(2px)', opacity: 0.5, pointerEvents: 'none',
      };
    }
    const forward = diff < total / 2;
    return {
      transform: forward ? 'translateX(150%) scale(0.7)' : 'translateX(-250%) scale(0.7)',
      zIndex: 1, filter: 'blur(4px)', opacity: 0, pointerEvents: 'none',
    };
  }

  function slideClass(i) {
    const diff = (i - current + total) % total;
    if (diff === 0) return 'tst-slide active';
    if (diff === 1) return 'tst-slide next';
    if (diff === total - 1) return 'tst-slide prev';
    return 'tst-slide ' + (diff < total / 2 ? 'far-next' : 'far-prev');
  }

  return (
    <div ref={rootRef}>
      <canvas id="testBg" />
      <div id="testCursor" className="tst-cursor-dot" />
      <div id="testCursorRing" className="tst-cursor-ring" />
      <div id="testCursorGlow" className="tst-cursor-glow" />

      <section className="tst" id="testSection">
        <div className="tst-wrap">
          <div className="tst-hero">
            <div className="tst-hero-badge" data-tst-a="fade">
              <span className="tst-hero-badge-dot" />
              <span className="tst-hero-badge-num">05</span>
              <span className="tst-hero-badge-text">Testimonials</span>
              <span className="tst-hero-badge-line" />
            </div>
            <h1 className="tst-hero-title" id="testHeroTitle" data-tst-a="fade">
              <span className="tst-hero-title-inner" ref={titleRef}>Testimonials</span>
            </h1>
            <div className="tst-hero-underline" id="testHeroUnderline" ref={underlineRef} />
            <p className="tst-hero-sub" data-tst-a="fade">
              &ldquo;What people say about working with me.&rdquo;
            </p>
          </div>

          <div
            className="tst-carousel"
            id="testCarousel"
            data-tst-a="fade"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div
              className="tst-carousel-track"
              id="testTrack"
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                const diff = e.changedTouches[0].clientX - touchStartXRef.current;
                if (Math.abs(diff) > 50) {
                  if (diff > 0) prev();
                  else next();
                }
              }}
            >
              {testimonials.map((t, i) => (
                <div key={t.name} className={slideClass(i)} data-index={i} style={slideStyle(i)}>
                  <div className="tst-card-3d">
                    <div className="tst-card-glow-border" />
                    <div className="tst-card-glass">
                      <div className="tst-card-quote"><i className="fa-solid fa-quote-left" /></div>
                      <div className="tst-card-stars">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span className="tst-star" key={s} style={{ animationDelay: `${(s - 1) * 0.08}s` }}>
                            <i className="fa-solid fa-star" />
                          </span>
                        ))}
                      </div>
                      <p className="tst-card-feedback">&ldquo;{t.feedback}&rdquo;</p>
                      <div className="tst-card-author">
                        <div className="tst-card-avatar-wrap">
                          {t.image_url ? (
                            <img className="tst-card-avatar" src={t.image_url} alt={t.name} loading="lazy" />
                          ) : (
                            <div className="tst-card-avatar tst-card-avatar-fallback">{t.name.charAt(0)}</div>
                          )}
                          <div className="tst-card-avatar-glow" />
                        </div>
                        <div className="tst-card-author-info">
                          <h4 className="tst-card-name">{t.name}</h4>
                          <p className="tst-card-role">
                            {[t.role, t.company].filter(Boolean).join(', ')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="tst-nav tst-nav-prev" id="testPrev" aria-label="Previous" onClick={prev}>
              <i className="fa-solid fa-chevron-left" />
            </button>
            <button className="tst-nav tst-nav-next" id="testNext" aria-label="Next" onClick={next}>
              <i className="fa-solid fa-chevron-right" />
            </button>

            <div className="tst-dots" id="testDots">
              {testimonials.map((t, i) => (
                <button
                  key={t.name}
                  className={'tst-dot' + (i === current ? ' active' : '')}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          </div>

          <div className="tst-cta" data-tst-a="fade">
            <div className="tst-cta-3d" data-tst-tilt onMouseMove={handleTilt} onMouseLeave={resetTilt}>
              <div className="tst-cta-glow" />
              <div className="tst-cta-glass">
                <div className="tst-cta-icon">
                  <i className="fa-regular fa-paper-plane" />
                </div>
                <h3 className="tst-cta-title">Let&apos;s Build Something Amazing</h3>
                <p className="tst-cta-sub">Interested in working together? I&apos;d love to hear from you.</p>
                <div className="tst-cta-btns">
                  <Link to="/contact" className="tst-btn tst-btn-primary magnetic">
                    <span className="tst-btn-ripple" />
                    <span className="tst-btn-text">Hire Me</span>
                    <i className="fa-solid fa-arrow-right tst-btn-arrow" />
                  </Link>
                  <button
                    type="button"
                    className="tst-btn tst-btn-ghost magnetic"
                    onClick={() => setModalOpen(true)}
                  >
                    <span className="tst-btn-ripple" />
                    <span className="tst-btn-text">Leave Feedback</span>
                    <i className="fa-solid fa-pen tst-btn-arrow" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={'tst-modal' + (modalOpen ? ' open' : '')} id="feedbackModal">
        <div className="tst-modal-bg" onClick={() => setModalOpen(false)} />
        <div className="tst-modal-card">
          <button
            type="button"
            className="tst-modal-close magnetic"
            aria-label="Close"
            onClick={() => setModalOpen(false)}
          >
            <i className="fa-solid fa-xmark" />
          </button>
          <div className="tst-modal-header">
            <h3>Submit Feedback</h3>
            <p>Share your experience working with me.</p>
          </div>
          <form ref={formRef} onSubmit={handleFeedbackSubmit} className="tst-modal-form" id="tstFeedbackForm" noValidate>
            <div className="tst-form-row">
              <div className="tst-form-group">
                <label htmlFor="tst-name">Name</label>
                <input id="tst-name" type="text" name="name" required placeholder="Your Name" />
              </div>
              <div className="tst-form-group">
                <label htmlFor="tst-email">Email</label>
                <input id="tst-email" type="email" name="email" placeholder="your@email.com" />
              </div>
            </div>
            <div className="tst-form-row">
              <div className="tst-form-group">
                <label htmlFor="tst-role">Role</label>
                <input id="tst-role" type="text" name="role" placeholder="e.g. CEO" />
              </div>
              <div className="tst-form-group">
                <label htmlFor="tst-company">Company</label>
                        <input id="tst-company" type="text" name="company" placeholder="Company Name" />
              </div>
            </div>
            <div className="tst-form-group">
              <label htmlFor="tst-image">Image</label>
              <input id="tst-image" type="file" name="images" accept="image/*" />
            </div>
            <div className="tst-form-group">
              <label htmlFor="tst-feedback">Feedback</label>
              <textarea id="tst-feedback" name="feedback" required rows="4" placeholder="Your feedback..." />
            </div>
            <button type="submit" className="tst-btn tst-btn-primary tst-btn-full magnetic">
              <span className="tst-btn-ripple" />
              <span className="tst-btn-text">Submit Feedback</span>
              <i className="fa-solid fa-paper-plane tst-btn-arrow" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
