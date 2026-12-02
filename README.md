# Edumentor website

A static website: 106 pages, no dependencies, and it works on any host.

## Build
```
node src/build.js        # outputs to dist/
```
Upload the `dist/` folder to Netlify, Vercel, Cloudflare Pages or Hostinger. On Netlify, Vercel and Cloudflare, `/pcm` serves `pcm.html` automatically, which gives clean URLs.

## Edit content
| What | File |
|---|---|
| Phone, address, tracking IDs, Sheet URL, stats, testimonials | `src/config.js` |
| Streams (PCM/PCB/PCMB/Commerce/Arts) | `src/data/streams.js` |
| Courses (Engineering, MBBS, MD/MS, BBA…) | `src/data/courses.js` |
| Engineering branches | `src/data/branches.js` |
| Entrance exams | `src/data/exams.js` |
| Colleges (cards + detail pages) | `src/data/colleges.js` |

To add a college, copy one entry in `colleges.js`, change the fields and rebuild. The card appears in every banner for its `group`, and its detail page is created automatically.

## Leads → Google Sheet
See `apps-script/Code.gs`, which has the setup steps at the top. Paste the Web App URL into `config.sheetUrl`.

## Marketing
See `docs/SEO-and-Ads-Playbook.md`.

