# Edumentor360 website: notes for Claude

Static site generator with zero dependencies. `node src/build.js` builds `dist/` and fails if any internal link is broken. Always rebuild after edits.

- Content lives in `src/data/*.js` (streams, courses, branches, exams, colleges). Business details and tracking IDs are in `src/config.js`.
- Templates, SEO meta and JSON-LD are all in `src/build.js`. Styles are in `src/assets/style.css`; behaviour (popup, forms, tracking) is in `src/assets/app.js`.
- Leads go to a Google Sheet only (`apps-script/Code.gs` → `config.sheetUrl`). Do not add other lead stores.
- Design system: `design-system/edumentor/MASTER.md` (from the ui-ux-pro-max skill). Fonts are Outfit (headings) and Work Sans (body); trust blue plus amber call-to-action buttons.
- Hosting: **Cloudflare Worker `edumentor360`** (domains edumentor360.in + www). Deploy: `node src/build.js && NODE_USE_ENV_PROXY=1 CLOUDFLARE_ACCOUNT_ID=338abdbad9a2794f6c9f2a939ab9b4b9 WORKER_NAME=edumentor360 node scripts/deploy-cloudflare.js`. The worker (`src/worker/handler.js`) also renders team posts from the Sheet's "Posts" tab. Netlify is not used (netlify.toml kept only as a fallback).

## Rules
- Never write "guaranteed seat/admission", or imply admission to MBBS/BDS/MD/MS without NEET. Both break ad policies and the law.
- Never invent stats, testimonials, fees or cut-offs. Fees stay behind the "Request latest fees" call to action.
- College facts must be verifiable on the official site. Keep the disclaimer.
- Plain, short sentences for parents. Form labels stay visible and tap targets stay at least 44px.
- Admissions session label = next academic year (`ac` in build.js).

## Voice and look (keep it human, not template-like)
- Write as a mentor talking to a parent: short, specific, honest. Headings are real questions or plain statements, not slogans.
- No gradient text, no purple, no pill badges above every heading, no icon tile on every card, no fake stats or badges.
- Accents used sparingly: the yellow highlighter on one phrase, Caveat handwriting for mentor notes, the paper note card.
- The team note in config.js is a placeholder promise. Never invent a founding story, team size or results.
- Real photos (config.photos) beat any illustration. Use them when provided.
