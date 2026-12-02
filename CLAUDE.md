# Edumentor website: notes for Claude

Static site generator with zero dependencies. `node src/build.js` builds `dist/` and fails if any internal link is broken. Always rebuild after edits.

- Content lives in `src/data/*.js` (streams, courses, branches, exams, colleges). Business details and tracking IDs are in `src/config.js`.
- Templates, SEO meta and JSON-LD are all in `src/build.js`. Styles are in `src/assets/style.css`; behaviour (popup, forms, tracking) is in `src/assets/app.js`.
- Leads go to a Google Sheet only (`apps-script/Code.gs` → `config.sheetUrl`). Do not add other lead stores.
- Design system: `design-system/edumentor/MASTER.md` (from the ui-ux-pro-max skill). Fonts are Outfit (headings) and Work Sans (body); trust blue plus amber call-to-action buttons.
- Hosting: Netlify (`netlify.toml`), build `node src/build.js`, publish `dist`.

## Rules
- Never write "guaranteed seat/admission", or imply admission to MBBS/BDS/MD/MS without NEET. Both break ad policies and the law.
- Never invent stats, testimonials, fees or cut-offs. Fees stay behind the "Request latest fees" call to action.
- College facts must be verifiable on the official site. Keep the disclaimer.
- Plain, short sentences for parents. Form labels stay visible and tap targets stay at least 44px.
- Admissions session label = next academic year (`ac` in build.js).
