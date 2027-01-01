# Suyog Khadka — Portfolio (React SPA)

A React + Vite single-page application. No Django, no database, no server
code, and no legacy static HTML pages — routing is handled in React
(`react-router-dom`) and all images live in `public/images/`.

## Pages (React routes)

| Route | Page |
| --- | --- |
| `/` | Home (hero, about, skills wheel, experience timeline) |
| `/project` | Projects (9 projects) |
| `/testimonials` | Testimonials (carousel + feedback form) |
| `/testinomial` | Redirects to `/testimonials` (old misspelled URL) |
| `/contact` | Contact (info card + message form) |
| `/main` | Landing/terminal page |

## Run locally

```sh
npm install
npm run dev
```

## Build & preview

```sh
npm run build
npm run preview
```

## Deploy (Vercel)

This repo is a standard Vite app — Vercel detects it automatically
(`npm run build`, output `dist/`). SPA fallback for direct visits to
`/project`, `/contact`, etc. is configured in `vercel.json` (and in
`public/_redirects` for Netlify / Cloudflare Pages).

### Fixing Cloudflare Error 1000 — "DNS points to prohibited IP"

Error 1000 is a **DNS setting in the Cloudflare dashboard**, not a code
error: the domain's A/AAAA record pointed at a Cloudflare IP address
(e.g. `104.*`, `172.67.*`, `2606:4700:*`), so Cloudflare was trying to
fetch the site from itself. Changing code alone cannot fix it — do this
once in [dash.cloudflare.com](https://dash.cloudflare.com):

1. Select **suyog87.com.np** → **DNS → Records**.
2. Delete any `@` or `www` A/AAAA record pointing to a Cloudflare IP.
3. Add the Vercel records below, both set to **DNS only** (grey cloud,
   proxy **off** — never proxy a Vercel domain through Cloudflare):
   - **A** — `@` → `76.76.21.21`
   - **CNAME** — `www` → `cname.vercel-dns.com`
4. In Vercel, confirm the custom domain `suyog87.com.np` is attached to
   this project and shows as verified.
5. Wait for propagation (usually a few minutes), then verify with
   `curl -I https://suyog87.com.np` — it should no longer return the
   Error 1000 page.

## Notes on behaviour

- **Age** on the home page is computed in the browser from the birth date
  (2005-04-16), so it stays correct over time.
- **Contact form**: submissions are validated and saved in the visitor's
  browser (`localStorage` key `contactMessages`) with the same loading/success
  animation. Nothing is emailed — there is no server to send mail.
- **Feedback form** (testimonials page): submissions are saved locally
  (`localStorage` key `pendingTestimonials`), mirroring the old behaviour
  where feedback was stored unpublished (`is_active=False`) and never
  auto-appeared in the carousel.

## Editing content

- Projects: `src/data/projects.js`
- Skills: `src/data/skills.js`
- Testimonials: `src/data/testimonials.js`
- Pages: `src/pages/` · Shared chrome: `src/components/`
- Styles: `src/styles/` · Images: `public/images/`

## History

This site was converted Django → static HTML → React SPA. The legacy
static HTML pages (`contact.html`, `project.html`, etc.) and the duplicate
`assets/` folder were removed; the React app in `src/` + `public/` is now
the only source. The old versions remain recoverable from git history
(commits before the React conversion).
