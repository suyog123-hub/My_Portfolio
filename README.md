# Suyog Khadka — Portfolio (Frontend Only)

A completely static, backend-free version of the portfolio. No Django, no database, no server code — just HTML, CSS assets, and JavaScript. All content (projects, testimonials, skills, timeline, contact info) is the same as the previous Django version.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home (hero, about, skills wheel, experience timeline) |
| `project.html` | Projects (9 projects) |
| `testimonials.html` | Testimonials (carousel + feedback form) |
| `contact.html` | Contact (info card + message form) |
| `main.html` | Landing/terminal page (`/main/` before) |
| `testinomial.html` | Redirect stub to `testimonials.html` (kept for the old misspelled URL) |

Images live in `assets/images/` (including `assets/images/skills/`). The old uploaded `media/` folder is untouched on disk but is not used by the site (the database had no published rows referencing it).

## Run locally

Any static server works, e.g.:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk also works.

## Deploy

Deploy the folder as-is to any static host — GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc. There is no build step.

## Notes on behaviour (changes forced by removing the backend)

- **Age** on the home page was computed by the Django view from the birth date (2005-04-16); it is now computed in the browser with the same logic, so it stays correct over time.
- **Contact form**: submissions are validated and saved in the visitor's browser (`localStorage` key `contactMessages`) with the same loading/success animation. Nothing is emailed — there is no server to send mail.
- **Feedback form** (testimonials page): submissions are saved locally (`localStorage` key `pendingTestimonials`), mirroring the old behaviour where feedback was stored unpublished (`is_active=False`) and never auto-appeared in the carousel.
- One pre-existing bug was fixed during conversion: the about-terminal cursor line passed `undefined` text to the typewriter, throwing a `TypeError` every 50 ms. It now falls back to an empty string; visuals are unchanged.

## Editing content

- **Projects**: edit the `<article class="proj-card …">` cards in `project.html`.
- **Testimonials**: edit the `.tst-slide` blocks in `testimonials.html`.
- **Skills**: edit the `SKILLS` array in the inline script in `index.html` (icon files are in `assets/images/skills/`).
- **Timeline/about/contact details**: plain HTML in `index.html` / `contact.html`.

## History

This site was converted from a Django project. The Django code remains recoverable from git history (commit `ce6f132` and earlier).
