import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '../data/projects';
import '../styles/projects.css';

// Same slug rules Django's slugify filter applied to card domains.
function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[-\s]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function statusClass(status) {
  const sl = (status || 'Delivered').toLowerCase();
  if (sl === 'ongoing') return 'is-ongoing';
  if (sl === 'refining') return 'is-refining';
  return 'is-live';
}

export default function Projects() {
  const gridRef = useRef(null);

  // Card reveal animations (port of the static page script, with its safety net).
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    const cards = grid.querySelectorAll('.proj-card');

    function showAllCards() {
      cards.forEach((card) => {
        card.style.opacity = '1';
        card.style.transform = 'none';
      });
    }

    gsap.registerPlugin(ScrollTrigger);
    cards.forEach((card, i) => {
      gsap.to(card, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        delay: (i % 2) * 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      });
    });

    const safety = setTimeout(showAllCards, 4000);
    return () => {
      clearTimeout(safety);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section className="proj" id="projSection">
      <div className="proj-wrap">
        <div className="proj-hero">
          <p className="proj-eyebrow">Projects</p>
          <h2 className="proj-hero-title">Shipped products and working systems</h2>
          <p className="proj-hero-sub">
            A cleaner product-style view of the work I have built, refined, shipped, or kept actively improving.
          </p>
        </div>

        <div className="proj-grid" id="projGrid" ref={gridRef}>
          {projects.map((p, idx) => {
            const tags = (p.language_used || '').split(/\s+/).filter(Boolean).slice(0, 5);
            const status = p.status || 'Delivered';
            return (
              <article
                key={p.heading}
                className={`proj-card pg-${idx % 6}${idx === 0 ? ' proj-card--featured' : ''}`}
              >
                <div className="pcard">
                  <div className="pcard-media">
                    <div className="pcard-chrome">
                      <div className="pcard-dots">
                        <span className="pcard-dot dot-red" />
                        <span className="pcard-dot dot-amber" />
                        <span className="pcard-dot dot-green" />
                      </div>
                      <span className="pcard-domain">{slugify(p.heading)}.app</span>
                    </div>
                    <span className={`pcard-status ${statusClass(status)}`}>
                      <span className="pcard-status-dot" />
                      {status}
                    </span>
                    <div className="pcard-skel">
                      <div className="pcard-spinner" />
                      <span className="pcard-skel-text">Loading Preview</span>
                    </div>
                    <img
                      className="pcard-img"
                      src={`/${p.image_url}`}
                      alt={p.heading}
                      loading="lazy"
                      decoding="async"
                      onLoad={(e) => {
                        const media = e.currentTarget.closest('.pcard-media');
                        if (media) media.classList.add('is-loaded');
                      }}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith('/images/portfolio.png')) {
                          e.currentTarget.src = '/images/portfolio.png';
                        }
                      }}
                    />
                    <div className="pcard-veil" />
                  </div>

                  <div className="pcard-body">
                    <div className="pcard-info">
                      <div className="pcard-meta">
                        <span className="pcard-statuspill">
                          <i className="fa-solid fa-circle-check" />
                          {status}
                        </span>
                      </div>
                      <h3 className="pcard-title">{p.heading}</h3>
                      <p className="pcard-desc">{p.desc}</p>
                      <div className="pcard-tags">
                        {tags.map((tag) => (
                          <span className="pcard-tag" key={tag}>{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="pcard-actions">
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="pbtn-launch">
                        <span>Launch</span>
                        <i className="fa-solid fa-arrow-up-right-from-square" />
                      </a>
                      {p.github_url ? (
                        <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="pbtn-code">
                          <span>Code</span>
                          <i className="fa-brands fa-github" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
