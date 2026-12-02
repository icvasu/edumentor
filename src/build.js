// Edumentor static site generator — no dependencies.  Run: node src/build.js
const fs = require("fs");
const path = require("path");
const C = require("./config");
const I = require("./icons");
const { after10, after10Other, streams } = require("./data/streams");
const courses = require("./data/courses");
const branches = require("./data/branches");
const exams = require("./data/exams");
const colleges = require("./data/colleges");

const OUT = path.join(__dirname, "..", "dist");
const YEAR = new Date().getFullYear();
const ac = `${YEAR + 1}-${String(YEAR + 2).slice(2)}`; // upcoming academic session (admissions open a year ahead)
const pages = []; // for sitemap

// ---------- helpers ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => `${C.domain}/${p === "index.html" ? "" : p.replace(/\.html$/, "")}`;
const tel = `tel:${C.phoneRaw}`;
const wa = (msg = "Hi Edumentor, I need admission guidance.") => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const byGroup = (g) => colleges.filter((c) => c.group === g);
const mono = (c) => c.short.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase();
const groupLabel = { engineering: "Engineering", medical: "Medical", management: "Management & Commerce" };
const write = (file, html, { index = true } = {}) => {
  fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), html);
  if (index) pages.push(file);
};

const COURSE_OPTIONS = [
  "Engineering (B.E. / B.Tech)", "MBBS", "BDS", "PG Medical (MD / MS)", "AYUSH (BAMS / BHMS)", "Nursing / Allied Health / Physiotherapy",
  "Pharmacy", "BBA / B.Com", "MBA / PGDM", "Law", "Design / Architecture", "BCA / B.Sc", "After 10th – Stream selection", "Not sure – need career guidance",
];
const courseOption = {
  engineering: COURSE_OPTIONS[0], mbbs: COURSE_OPTIONS[1], bds: COURSE_OPTIONS[2], "md-ms": COURSE_OPTIONS[3], ayush: COURSE_OPTIONS[4],
  nursing: COURSE_OPTIONS[5], "allied-health": COURSE_OPTIONS[5], physiotherapy: COURSE_OPTIONS[5], pharmacy: COURSE_OPTIONS[6],
  bba: COURSE_OPTIONS[7], bcom: COURSE_OPTIONS[7], "ca-cs-cma": COURSE_OPTIONS[7], mba: COURSE_OPTIONS[8], law: COURSE_OPTIONS[9],
  design: COURSE_OPTIONS[10], architecture: COURSE_OPTIONS[10], bca: COURSE_OPTIONS[11], bsc: COURSE_OPTIONS[11],
  pcm: COURSE_OPTIONS[0], pcb: COURSE_OPTIONS[1], pcmb: COURSE_OPTIONS[13], commerce: COURSE_OPTIONS[7], arts: COURSE_OPTIONS[13],
};

// ---------- components ----------
function leadForm(id, { title = "Get Free Counselling", sub = "Talk to an admission mentor. We usually call back within a few working hours.", course = "", cta = "Book My Free Session" } = {}) {
  const opts = COURSE_OPTIONS.map((o) => `<option${o === course ? " selected" : ""}>${esc(o)}</option>`).join("");
  return `<div class="lead-wrap">
  <form class="lead-form form-grid" id="${id}" novalidate>
    ${title ? `<div><h3>${esc(title)}</h3><p class="sub">${esc(sub)}</p></div>` : ""}
    <div class="field"><label for="${id}-name">Full name <span class="req">*</span></label><input id="${id}-name" name="name" autocomplete="name" required><div class="err">Please enter your name.</div></div>
    <div class="two">
      <div class="field"><label for="${id}-phone">Mobile number <span class="req">*</span></label><input id="${id}-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile" required><div class="err">Enter a valid 10-digit mobile number.</div></div>
      <div class="field"><label for="${id}-email">Email</label><input id="${id}-email" name="email" type="email" autocomplete="email"><div class="err">Enter a valid email.</div></div>
    </div>
    <div class="field"><label for="${id}-course">Course interested in <span class="req">*</span></label><select id="${id}-course" name="course" required><option value="">Select a course</option>${opts}</select><div class="err">Please choose a course.</div></div>
    <div class="two">
      <div class="field"><label>I am a</label><div class="seg"><label><input type="radio" name="role" value="Student" checked><span>Student</span></label><label><input type="radio" name="role" value="Parent"><span>Parent</span></label></div></div>
      <div class="field"><label for="${id}-city">City</label><input id="${id}-city" name="city" autocomplete="address-level2"></div>
    </div>
    <label class="consent"><input type="checkbox" name="consent" checked required><span>I agree to be contacted by ${esc(C.brand)} by call, SMS, WhatsApp or email about admissions, and I accept the <a href="privacy-policy.html">Privacy Policy</a>.</span></label>
    <button class="btn btn-primary" type="submit">${esc(cta)} ${I("arrow")}</button>
    <div class="form-note">${I("lock")} Your details are safe. We never sell your data.</div>
  </form>
  <div class="form-success" role="status"><div class="ok">${I("check")}</div><h3>Thank you!</h3><p>Our admission mentor will call you shortly. For faster help, WhatsApp us now.</p><a class="btn btn-wa" href="${wa()}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp us</a></div>
</div>`;
}

const collegeCard = (c) => `<a class="ccard" href="college-${c.slug}.html">
  <div class="ccard-top grp-${c.group}"><span class="mono">${esc(mono(c))}</span><span class="city">${I("pin")} ${esc(c.city)}</span></div>
  <div class="ccard-body"><h3>${esc(c.name)}</h3><p>Est. ${esc(c.est)} · ${esc(c.type)}</p>
  <div>${c.exams.slice(0, 3).map((e) => `<span class="tag">${esc(exams[e].name)}</span>`).join("")}</div>
  <span class="more">View college details ${I("arrow")}</span></div></a>`;

function collegeBand(group, { title, reverse = false, sub } = {}) {
  const list = byGroup(group);
  if (!list.length) return "";
  const cards = list.map(collegeCard).join("");
  return `<section class="college-band" aria-label="${esc(title || "Top colleges")}">
  <div class="container"><div class="band-head"><div><span class="eyebrow gold">${I("award")} Recommended by Edumentor</span><h2>${esc(title || `Top ${groupLabel[group]} Colleges We Recommend`)}</h2>${sub ? `<p class="lead mt-1" style="font-size:1rem">${esc(sub)}</p>` : ""}</div>
  <div class="btn-row"><a class="btn btn-ghost btn-sm" href="colleges.html#${group}">All colleges</a><button class="btn btn-blue btn-sm" data-open-lead data-course="${esc(group === "medical" ? "MBBS" : group === "engineering" ? COURSE_OPTIONS[0] : COURSE_OPTIONS[7])}">Check admission chances</button></div></div></div>
  <div class="marquee${reverse ? " reverse" : ""}" style="--dur:${list.length * 7}s"><div class="marquee-track">${cards}<div style="display:contents" aria-hidden="true">${cards.replace(/<a /g, '<a tabindex="-1" ')}</div></div></div>
</section>`;
}

const journey = (steps) => `<div class="journey" role="list">${steps.map((s, i) => `<div class="j-step" role="listitem"><div class="j-dot">${i + 1}</div><b>${esc(s)}</b></div>`).join("")}</div>`;

const faqBlock = (faqs, heading = "Frequently Asked Questions") => !faqs || !faqs.length ? "" : `<section class="section soft"><div class="container" style="max-width:900px"><div class="section-head center"><span class="eyebrow">${I("info")} FAQs</span><h2>${esc(heading)}</h2></div>
<div class="faq">${faqs.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join("")}</div></div></section>`;
const faqSchema = (faqs) => faqs && faqs.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;

const daBanner = (course = "", medical = false) => `<section class="section" style="padding:48px 0"><div class="container"><div class="da-banner">
<div><span class="eyebrow gold">${I("target")} Low rank or score?</span><h2>Didn't get the rank you hoped for? You still have good options.</h2>
<p>${medical
  ? "Many families don't know every legitimate route: All-India and state counselling rounds, deemed university seats, and management and NRI quota seats, all of which need a NEET qualifying score. Our mentors map the best realistic options for your score and budget."
  : "Besides JEE and state CETs, reputed colleges admit students through COMEDK, university entrance tests and management quota or direct admission seats. Our mentors show you every legitimate option, with transparent fees paid directly to the college."}</p></div>
<div class="btn-row"><button class="btn btn-primary" data-open-lead data-course="${esc(course)}">Explore my options</button><a class="btn btn-white" href="${tel}">${I("phone")} Call now</a></div></div></div></section>`;

const ctaBand = (course = "") => `<section class="section" style="padding-top:24px"><div class="container"><div class="cta-band">
<div><h2>Confused about the right course or college?</h2><p>Book a free 1-on-1 session with an Edumentor admission mentor. Parents are welcome.</p></div>
<div class="btn-row"><button class="btn btn-blue" data-open-lead data-course="${esc(course)}">Book free counselling</button><a class="btn btn-white" href="${wa()}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp</a></div></div></div></section>`;

const examChips = (list) => `<div class="exam-list">${list.filter((e) => exams[e]).map((e) => `<a class="exam-chip" href="exam-${e}.html"><span class="ic-tile sm">${I("file")}</span><span><b>${esc(exams[e].name)}</b><small>${esc(exams[e].forCourses)}</small></span></a>`).join("")}</div>`;

const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>${items.map(([n, h]) => `<span class="sep">/</span>${h ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}`).join("")}</nav>`;
const crumbSchema = (items, file) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "index.html"], ...items].map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: abs(h || file) })) });

const checks = (arr, cls = "") => `<ul class="checks ${cls}">${arr.map((x) => `<li>${I("checkc")}<span>${esc(x)}</span></li>`).join("")}</ul>`;

// ---------- layout ----------
const orgSchema = {
  "@context": "https://schema.org", "@type": "EducationalOrganization", "@id": `${C.domain}/#org`, name: C.brand, url: C.domain,
  description: "Edumentor is an education consultancy offering career counselling and college admission mentorship for students after Class 10 and Class 12, covering engineering, medical (MBBS, PG), management, law and design admissions in India.",
  telephone: C.phoneRaw, email: C.email, address: { "@type": "PostalAddress", streetAddress: C.address, addressLocality: C.city, addressCountry: "IN" },
  areaServed: "IN", sameAs: Object.values(C.social).filter(Boolean), ...(C.foundedYear ? { foundingDate: C.foundedYear } : {}),
};

function header(lp) {
  if (lp) return `<header class="header lp-header"><div class="container"><a class="logo" href="index.html"><span class="logo-mark">${I("cap")}</span><span>${esc(C.brand)}<small>Admission Mentors</small></span></a><a class="btn btn-blue btn-sm" href="${tel}">${I("phone")} ${esc(C.phone)}</a></div></header>`;
  const streamLinks = Object.values(streams).map((s) => `<a href="${s.slug}.html"><span class="dd-ic" style="background:${s.color}">${I(s.icon)}</span><span>${esc(s.name)}<small>${esc(s.full)}</small></span></a>`).join("");
  const popular = ["engineering", "mbbs", "md-ms", "bba", "mba", "law", "design"].map((k) => courses[k]).map((c) => `<a href="${c.slug}.html"><span class="dd-ic" style="background:${c.color}">${I(c.icon)}</span><span>${esc(c.name)}<small>${esc(c.full)}</small></span></a>`).join("");
  return `<div class="topbar"><div class="container"><div class="tb-items"><span>${I("phone")} <a href="${tel}">${esc(C.phone)}</a></span><span class="tb-hide">${I("mail")} <a href="mailto:${esc(C.email)}">${esc(C.email)}</a></span><span class="tb-hide">${I("clock")} ${esc(C.hours)}</span></div><span class="tb-hide">Admissions ${ac} open · Free counselling</span></div></div>
<header class="header"><div class="container">
<a class="logo" href="index.html" aria-label="${esc(C.brand)} home"><span class="logo-mark">${I("cap")}</span><span>${esc(C.brand)}<small>Admission Mentors</small></span></a>
<nav class="nav" aria-label="Main">
  <a href="after-10th.html">After 10th</a><a href="after-12th.html">After 12th</a>
  <div class="dd"><button aria-haspopup="true">Streams ${I("chevron")}</button><div class="dd-menu">${streamLinks}</div></div>
  <div class="dd"><button aria-haspopup="true">Courses ${I("chevron")}</button><div class="dd-menu">${popular}<a href="after-12th.html"><span class="dd-ic" style="background:#334155">${I("search")}</span><span>All courses<small>Every option after 12th</small></span></a></div></div>
  <a href="exams.html">Exams</a><a href="colleges.html">Colleges</a><a href="about.html">About</a><a href="contact.html">Contact</a>
  <button class="btn btn-primary btn-sm header-cta" data-open-lead>Free Counselling</button>
</nav>
<button class="menu-btn" aria-label="Open menu" aria-expanded="false">${I("menu")}</button>
</div></header>`;
}

function footer(lp) {
  const disc = `<p class="disclaimer">${esc(C.brand)} is an independent education counselling and admission guidance service. We are not affiliated with, and do not represent, any university, college or examination body unless stated. College names, logos and trademarks belong to their owners. Admissions are subject to each institution's eligibility rules and to government and regulatory norms (including NEET for medical seats). We never promise guaranteed seats. Fees are paid directly to the institution against an official receipt. Course, exam and college information is for guidance; always confirm the latest details on the official websites.</p>`;
  if (lp) return `<footer class="footer"><div class="container"><div class="foot-bottom" style="margin-top:0;border:0;padding:0"><span>© <span data-year>${YEAR}</span> ${esc(C.brand)} · ${esc(C.address)}</span><span><a href="privacy-policy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="contact.html">Contact</a></span></div>${disc}</div></footer>`;
  const soc = Object.entries(C.social).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join(" · ");
  return `<footer class="footer"><div class="container"><div class="foot-grid">
<div><a class="logo" href="index.html"><span class="logo-mark">${I("cap")}</span><span>${esc(C.brand)}</span></a><p class="mt-1">${esc(C.tagline)}. Honest career counselling and admission guidance for students and parents.</p>
<ul><li>${I("pin")} ${esc(C.address)}</li><li><a href="${tel}">${esc(C.phone)}</a></li><li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li><li>${esc(C.hours)}</li></ul>${soc ? `<p class="mt-1">${soc}</p>` : ""}</div>
<div><h4>Streams</h4><ul><li><a href="after-10th.html">After 10th</a></li><li><a href="after-12th.html">After 12th</a></li>${Object.values(streams).map((s) => `<li><a href="${s.slug}.html">${esc(s.name)}</a></li>`).join("")}</ul></div>
<div><h4>Popular Courses</h4><ul>${["engineering", "mbbs", "md-ms", "bds", "bba", "mba", "law", "design"].map((k) => `<li><a href="${k}.html">${esc(courses[k].name)}</a></li>`).join("")}</ul></div>
<div><h4>Company</h4><ul><li><a href="about.html">About Edumentor</a></li><li><a href="colleges.html">Colleges</a></li><li><a href="exams.html">Entrance Exams</a></li><li><a href="contact.html">Contact Us</a></li><li><a href="privacy-policy.html">Privacy Policy</a></li><li><a href="terms.html">Terms &amp; Disclaimer</a></li></ul></div>
</div>${disc}
<div class="foot-bottom"><span>© <span data-year>${YEAR}</span> ${esc(C.brand)}. All rights reserved.${C.gstin ? ` GSTIN: ${esc(C.gstin)}` : ""}</span><span>Made for students &amp; parents across India</span></div></div></footer>`;
}

function tracking() {
  let s = "";
  const gid = C.ga4Id || C.googleAdsId;
  if (gid) {
    s += `<script async src="https://www.googletagmanager.com/gtag/js?id=${gid}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${C.ga4Id ? `gtag('config','${C.ga4Id}');` : ""}${C.googleAdsId ? `gtag('config','${C.googleAdsId}');` : ""}</script>`;
  }
  if (C.metaPixelId) {
    s += `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${C.metaPixelId}');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${C.metaPixelId}&ev=PageView&noscript=1" alt=""></noscript>`;
  }
  return s;
}

const favicon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1d4ed8"/><path d="M54 26 32 16 10 26l22 10 22-10z M18 30v10c7 5 21 5 28 0V30" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>')}`;

function page(file, { title, description, body, schema = [], lp = false, noindex = false, noPopup = false, course = "", ogType = "website" }) {
  const fullTitle = title.includes(C.brand) ? title : `${title} | ${C.brand}`;
  const modal = `<div class="modal" id="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lm-title" aria-hidden="true"><div class="modal-box">
<button class="modal-close" aria-label="Close">${I("x")}</button>
<div class="modal-side"><span class="eyebrow gold">Admissions ${ac}</span><h3 id="lm-title">Get a free admission strategy for your child</h3><p>One call with an Edumentor mentor can save a year of confusion.</p>
${checks(["Personal course & college shortlist", "Entrance exam & counselling roadmap", "Management quota & direct admission guidance", "Transparent fees, paid directly to the college"])}
<p class="mt-2" style="font-size:.9rem">Prefer to talk now? <a style="color:#fbbf24;font-weight:700" href="${tel}">${esc(C.phone)}</a></p></div>
<div class="modal-main">${leadForm("popup-form", { title: "Book Free Counselling", sub: "Takes 20 seconds. No spam, ever.", course })}</div></div></div>`;
  const html = `<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(file)}">
<meta name="robots" content="${noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}">
<meta name="theme-color" content="#0b1f3a">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${esc(C.brand)}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${abs(file)}"><meta property="og:image" content="${C.domain}/assets/og-image.png"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
${C.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(C.googleSiteVerification)}">` : ""}
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&family=Work+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
${[orgSchema, ...schema].filter(Boolean).map(ld).join("\n")}
${tracking()}
<script>window.EDU=${JSON.stringify({ sheetUrl: C.sheetUrl, adsId: C.googleAdsId, adsLabel: C.googleAdsLeadLabel, thankYou: "thank-you.html", popupDelay: 15 })}</script>
</head>
<body${noPopup ? " data-no-popup" : ""}>
<a class="sr-only" href="#main">Skip to content</a>
${header(lp)}
<main id="main">${body}</main>
${footer(lp)}
${modal}
<a class="wa-float" href="${wa()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${I("whatsapp")}</a>
<div class="mbar"><a class="m-call" href="${tel}">${I("phone")} Call</a><a class="m-wa" href="${wa()}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp</a><button class="m-enq" data-open-lead data-course="${esc(course)}">Free Counselling</button></div>
<script src="assets/app.js" defer></script>
</body></html>`;
  write(file, html, { index: !noindex });
}

// ---------- page builders ----------
const pageHero = ({ crumbItems, eyebrow, h1, lead, icon, color, facts = [], ctas = true, course = "" }) => `<section class="page-hero"><div class="container">${crumbs(crumbItems)}
<div class="ph-grid"><div><span class="eyebrow gold">${eyebrow}</span><h1>${h1}</h1><p class="lead">${esc(lead)}</p>
${ctas ? `<div class="btn-row mt-2"><button class="btn btn-primary" data-open-lead data-course="${esc(course)}">Get free guidance</button><a class="btn btn-white" href="${tel}">${I("phone")} Talk to a mentor</a></div>` : ""}</div>
${icon ? `<div style="display:flex;justify-content:flex-end"><span class="ph-badge" style="background:${color}">${I(icon)}</span></div>` : "<div></div>"}</div>
${facts.length ? `<div class="facts">${facts.map(([k, v]) => `<div class="fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join("")}</div>` : ""}
</div></section>`;

// ===== HOME =====
function buildHome() {
  const streamCards = after10.map((s) => `<a class="card stream-card" style="--c:${s.color}" href="${s.link}"><span class="ic-tile" style="background:${s.color}">${I(s.icon)}</span><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p><span class="more">Explore careers ${I("arrow")}</span></a>`).join("");
  const stages = [
    ["after-10th.html", "compass", "#2563eb", "I've finished Class 10", "Choose the right stream: PCM, PCB, PCMB, Commerce, Arts or Diploma."],
    ["after-12th.html", "cap", "#7c3aed", "I'm in / after Class 12", "Find the right course, entrance exams and colleges for your stream."],
    ["md-ms.html", "stethoscope", "#059669", "I've completed MBBS", "NEET-PG counselling & MD / MS admission guidance."],
    ["mba.html", "briefcase", "#d97706", "I'm a graduate", "MBA / PGDM admissions in reputed B-schools."],
  ].map(([h, ic, col, t, d]) => `<a class="card" href="${h}"><span class="ic-tile sm" style="background:${col}">${I(ic)}</span><h3>${t}</h3><p>${d}</p><span class="more">Start here ${I("arrow")}</span></a>`).join("");
  const process = [
    ["users", "Understand the student", "We talk with the student and parents about interests, marks, budget and goals."],
    ["compass", "Career & course mapping", "We map suitable streams, courses and career paths in simple language."],
    ["file", "Exam & counselling plan", "Which entrance exams to take, and how to approach every counselling round."],
    ["building", "College shortlist", "A realistic list of reputed colleges for your score, location and budget."],
    ["checkc", "Admission & settlement", "Hand-holding through applications, documents, quotas and settling into college."],
  ].map(([ic, t, d], i) => `<div class="card"><span class="num">STEP ${i + 1}</span><span class="ic-tile sm mt-1" style="background:var(--brand)">${I(ic)}</span><h3>${t}</h3><p>${d}</p></div>`).join("");
  const popular = ["engineering", "mbbs", "md-ms", "bds", "bba", "mba", "law", "design"].map((k) => courses[k]).map((c) => `<a class="card" href="${c.slug}.html"><span class="ic-tile sm" style="background:${c.color}">${I(c.icon)}</span><h3>${esc(c.name)}</h3><p>${esc(c.full)} · ${esc(c.duration)}</p><span class="more">Read the guide ${I("arrow")}</span></a>`).join("");
  const promises = [
    ["shield", "No fake promises", "We never 'guarantee' seats. We give honest, realistic options."],
    ["rupee", "Transparent fees", "College fees are paid directly to the college against an official receipt."],
    ["users", "Parents in the loop", "Every decision is explained to parents in simple words."],
    ["compass", "Student-first advice", "We recommend what fits the student, not what pays us most."],
    ["file", "Verified information", "We check course, exam and college information against official sources."],
    ["heart", "Support till settlement", "From shortlisting to hostel and joining, we stay with you."],
  ].map(([ic, t, d]) => `<div class="promise"><span class="ic-tile sm" style="background:rgba(255,255,255,.12)">${I(ic)}</span><div><h3>${t}</h3><p style="color:#b9c7de;margin:0">${d}</p></div></div>`).join("");
  const faqs = [
    ["What does Edumentor do?", "Edumentor is an education consultancy that mentors students after Class 10 and Class 12. We help with stream selection, career guidance, entrance exam planning, college shortlisting, counselling rounds and admission, including management quota and direct admission options where they are legitimately available."],
    ["Is the first counselling session free?", "Yes. The first session with an Edumentor mentor is free for students and parents."],
    ["Do you help with management quota admissions?", "Yes. We explain how management, NRI and institutional quota seats work in private colleges and guide families through the legitimate process. For medical courses, a NEET qualifying score is mandatory for every seat."],
    ["Which courses do you guide for?", "Engineering, MBBS, BDS, AYUSH, PG medical (MD/MS), nursing, pharmacy, allied health, BBA, B.Com, MBA, law, design, architecture and more."],
    ["Can you help if my rank or score is low?", "Yes. A low rank does not mean the end. We show realistic options through other entrance exams, counselling rounds, private and deemed universities, and management quota seats."],
  ];
  const body = `
<section class="hero"><div class="container hero-grid">
<div><span class="eyebrow">${I("award")} Admissions ${ac} · Free counselling</span>
<h1>We mentor students into <span class="hl">the right college</span>, the right way.</h1>
<p class="lead">Confused after 10th or 12th? Edumentor gives students and parents one-on-one mentorship on careers, courses, entrance exams and admissions to reputed engineering, medical and management colleges, including management quota and direct admission guidance.</p>
<div class="btn-row"><button class="btn btn-primary" data-open-lead>Book free counselling ${I("arrow")}</button><a class="btn btn-ghost" href="after-12th.html">Explore careers</a></div>
<div class="trust-row"><span>${I("checkc")} One-to-one mentor</span><span>${I("checkc")} Parents welcome</span><span>${I("checkc")} Transparent process</span><span>${I("checkc")} Pan-India colleges</span></div>
</div>
<div class="hv"><div class="hv-card">
<div class="hv-row"><span class="ic-tile sm" style="background:#2563eb">${I("compass")}</span><div><b>Class 10 → Choose stream</b><small>PCM · PCB · PCMB · Commerce · Arts</small></div></div>
<div class="hv-row"><span class="ic-tile sm" style="background:#7c3aed">${I("file")}</span><div><b>Class 12 → Entrance exams</b><small>JEE · NEET · CET · COMEDK · CUET · CLAT</small></div></div>
<div class="hv-row"><span class="ic-tile sm" style="background:#059669">${I("building")}</span><div><b>Right college shortlist</b><small>Merit, counselling & management routes</small></div></div>
<div class="hv-row"><span class="ic-tile sm" style="background:#f59e0b">${I("cap")}</span><div><b>Admission & settlement</b><small>Documents, fees, hostel, joining</small></div></div>
</div><div class="hv-float hv-f1">${I("checkc")} Free 1-on-1 session</div><div class="hv-float hv-f2">${I("shield")} No hidden charges</div></div>
</div></section>

<section class="section"><div class="container"><div class="section-head center"><span class="eyebrow">${I("compass")} Start your journey</span><h2>Where are you right now?</h2><p class="lead">Pick your stage. We'll show you every option in simple, clear words.</p></div>
<div class="grid g4">${stages}</div></div></section>

${collegeBand("engineering", { title: "Top Engineering Colleges We Recommend" })}

<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("atom")} Streams after Class 10</span><h2>Choose the stream that fits your child</h2><p class="lead">Each stream leads to different careers. Tap a stream to see its courses, exams, career paths and top colleges.</p></div>
<div class="grid g3">${streamCards}<a class="card" href="after-10th.html"><span class="ic-tile" style="background:#475569">${I("wrench")}</span><h3>Diploma, ITI &amp; more</h3><p>Polytechnic, ITI and skill-based options for students who prefer practical learning.</p><span class="more">See all options ${I("arrow")}</span></a></div></div></section>

<section class="section"><div class="container"><div class="section-head center"><span class="eyebrow">${I("users")} How mentorship works</span><h2>Our 5-step admission mentorship</h2><p class="lead">A clear, step-by-step process that parents can trust and students can follow.</p></div>
<div class="process">${process}</div></div></section>

${collegeBand("medical", { title: "Top Medical Colleges for MBBS & MD/MS", reverse: true })}

<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">${I("cap")} Popular courses</span><h2>Most-searched courses by students &amp; parents</h2></div>
<div class="grid g4">${popular}</div><p class="center mt-2"><a class="btn btn-ghost" href="after-12th.html">See all courses after 12th</a></p></div></section>

${daBanner()}

<section class="section navy"><div class="container"><div class="section-head"><span class="eyebrow gold">${I("shield")} Why families trust Edumentor</span><h2>Honest guidance. Clear process. Real colleges.</h2><p class="lead" style="color:#b9c7de">Admissions are a big financial and emotional decision. We earn trust by being transparent at every step.</p></div>
${C.stats.length ? `<div class="stats" style="margin-bottom:36px">${C.stats.map((s) => `<div class="stat"><b>${esc(s.value)}</b>${esc(s.label)}</div>`).join("")}</div>` : ""}
<div class="grid g3">${promises}</div></div></section>

${C.testimonials.length ? `<section class="section"><div class="container"><div class="section-head center"><span class="eyebrow">${I("heart")} Families we've helped</span><h2>What students &amp; parents say</h2></div><div class="grid g3">${C.testimonials.map((t) => `<div class="card tcard"><blockquote>“${esc(t.text)}”</blockquote><cite>${esc(t.name)}</cite><br><small>${esc(t.course)}</small></div>`).join("")}</div></div></section>` : ""}

<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("file")} Entrance exams</span><h2>Key entrance exams after 12th</h2><p class="lead">Know which exams open which doors. Tap an exam for eligibility, pattern and accepting colleges.</p></div>
${examChips(["jee-main", "neet-ug", "kcet", "comedk", "mht-cet", "bitsat", "cuet", "clat", "neet-pg", "cat", "nata", "ipmat"])}
<p class="mt-2"><a class="btn btn-ghost" href="exams.html">All entrance exams</a></p></div></section>

${collegeBand("management", { title: "Top Management, Commerce & Law Universities" })}
${faqBlock(faqs)}
${ctaBand()}`;
  page("index.html", {
    title: `${C.brand} – Career Counselling & College Admission Mentorship after 10th & 12th`,
    description: `${C.brand} mentors students after 10th & 12th: stream selection, career guidance, JEE/NEET/CET planning and admissions to top engineering, MBBS, MD/MS & management colleges. Free counselling.`,
    body, schema: [faqSchema(faqs), { "@context": "https://schema.org", "@type": "WebSite", name: C.brand, url: C.domain }],
  });
}

// ===== AFTER 10TH =====
function buildAfter10() {
  const cards = after10.map((s) => `<a class="card stream-card" style="--c:${s.color}" href="${s.link}"><span class="ic-tile" style="background:${s.color}">${I(s.icon)}</span><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p><span class="more">Courses, careers &amp; colleges ${I("arrow")}</span></a>`).join("");
  const other = after10Other.map((o) => `<div class="card"><span class="ic-tile sm" style="background:#475569">${I(o.icon)}</span><h3>${esc(o.name)}</h3><p>${esc(o.text)}</p></div>`).join("");
  const rows = [
    ["Engineering, Technology, AI, Architecture, Defence, Pilot", "PCM"],
    ["Doctor (MBBS), Dentist, Nursing, Pharmacy, Physiotherapy", "PCB"],
    ["Not sure between Engineering and Medicine; Biotech", "PCMB"],
    ["CA, Banking, Finance, Business, MBA", "Commerce (with Maths if possible)"],
    ["Law, Civil Services, Psychology, Design, Media", "Arts / Humanities (any stream works for many)"],
    ["Hands-on technical job early", "Polytechnic Diploma / ITI"],
  ];
  const faqs = [
    ["Which stream is best after 10th?", "No stream is 'best' for everyone. Choose based on the student's interest, aptitude and the career they are aiming for. PCM and PCB lead to professional technical and medical careers. Commerce and Arts lead to finance, law, design, media and civil services."],
    ["Can I change my stream after 11th?", "It is possible in some schools early in Class 11, but it is difficult. That is why careful counselling before choosing a stream matters."],
    ["Is Commerce without Maths a good option?", "Yes, for B.Com, CA, BBA and law. But taking Maths keeps more doors open, such as economics honours, analytics and some BBA/IPM programmes."],
    ["Should I choose Diploma after 10th?", "Diploma is a good, practical option if you prefer hands-on learning. You can later join B.E./B.Tech in the 2nd year through lateral entry."],
  ];
  const body = `${pageHero({ crumbItems: [["After 10th"]], eyebrow: `${I("compass")} Career guide after Class 10`, h1: "Career Options After 10th: Choose the Right Stream", lead: "The stream you pick after Class 10 shapes your future career. Here is every option explained simply, so that students and parents can decide with confidence.", icon: "compass", color: "#2563eb", course: COURSE_OPTIONS[12] })}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">${I("atom")} Main streams</span><h2>The 5 main streams after Class 10</h2><p class="lead">Tap a stream to see its subjects, courses after 12th, entrance exams, careers and recommended colleges.</p></div><div class="grid g3">${cards}</div></div></section>
<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("wrench")} Other options</span><h2>Diploma, ITI and skill courses</h2></div><div class="grid g3">${other}</div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">${I("target")} Quick decision guide</span><h2>"I want to become…" → Choose this stream</h2></div>
<div class="table-wrap"><table><thead><tr><th>Dream career</th><th>Best stream after 10th</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`).join("")}</tbody></table></div>
<h2 class="mt-3">How the journey looks</h2>${journey(["Class 10 results", "Interest & aptitude check", "Choose stream (11th–12th)", "Entrance exam prep", "Course + college after 12th", "Career"])}
<div class="note blue mt-2">${I("info")}<span>Not sure about your child's aptitude? Our mentors run a structured interest and aptitude conversation in the free session.</span></div>
</div></section>
${collegeBand("engineering", { title: "Where PCM students can reach: top engineering colleges" })}
${faqBlock(faqs)}${ctaBand(COURSE_OPTIONS[12])}`;
  page("after-10th.html", { title: "Career Options After 10th – Science (PCM, PCB, PCMB), Commerce, Arts, Diploma", description: "Confused after Class 10? Compare PCM, PCB, PCMB, Commerce, Arts, Diploma & ITI: subjects, careers, courses after 12th and top colleges. Free counselling by Edumentor.", body, schema: [faqSchema(faqs), crumbSchema([["After 10th"]], "after-10th.html")], course: COURSE_OPTIONS[12] });
}

// ===== AFTER 12TH =====
function buildAfter12() {
  const sections = Object.values(streams).map((s) => `<section class="section ${s.slug === "pcb" || s.slug === "commerce" ? "soft" : ""}" id="${s.slug}"><div class="container">
<div class="section-head"><span class="eyebrow" style="color:${s.color}">${I(s.icon)} After 12th ${esc(s.name)}</span><h2>Courses after 12th ${esc(s.name)}</h2><p class="lead">${esc(s.tagline)} <a href="${s.slug}.html">Full ${esc(s.name)} guide →</a></p></div>
<div class="grid g4">${s.courses.map((k) => courses[k]).map((c) => `<a class="card" href="${c.slug}.html"><span class="ic-tile sm" style="background:${c.color}">${I(c.icon)}</span><h3>${esc(c.name)}</h3><p>${esc(c.full)}<br><small>${esc(c.duration)}</small></p><span class="more">Explore ${I("arrow")}</span></a>`).join("")}</div></div></section>`).join("");
  const faqs = [
    ["What are the best courses after 12th?", "For Science-PCM: B.E./B.Tech, B.Arch, BCA, B.Sc. For PCB: MBBS, BDS, AYUSH, Nursing, Pharmacy, Physiotherapy. For Commerce: B.Com with CA, BBA, integrated MBA. For Arts: Law, Design, Psychology, Journalism, BA. The best course is the one that matches the student's interest, ability and long-term goals."],
    ["Which courses after 12th have the highest salary?", "Medicine (with specialisation), Computer Science/AI engineering from reputed colleges, Chartered Accountancy, law from top law schools, commercial aviation and MBA from top B-schools are among the highest-paying routes. College quality strongly affects outcomes."],
    ["Can I get admission without an entrance exam?", "Many private universities admit on Class 12 merit or their own tests for courses like BBA, B.Com, BCA and B.Sc. Engineering and medicine usually require an entrance exam, and MBBS/BDS always require NEET."],
  ];
  const body = `${pageHero({ crumbItems: [["After 12th"]], eyebrow: `${I("cap")} Complete guide after Class 12`, h1: "Courses After 12th: Every Career Option, Explained", lead: "All courses after 12th Science (PCM/PCB/PCMB), Commerce and Arts in one place, with duration, entrance exams, careers and the best colleges.", icon: "cap", color: "#7c3aed" })}
<section class="section" style="padding-bottom:0"><div class="container"><div class="grid g4">${Object.values(streams).map((s) => `<a class="card stream-card" style="--c:${s.color}" href="#${s.slug}"><span class="ic-tile sm" style="background:${s.color}">${I(s.icon)}</span><h3>${esc(s.name)}</h3><p>${s.courses.length} course paths</p></a>`).join("")}</div></div></section>
${sections}
${daBanner()}
${collegeBand("medical", { title: "Top medical colleges we recommend" })}
${faqBlock(faqs)}${ctaBand()}`;
  page("after-12th.html", { title: "Courses After 12th Science, Commerce & Arts – Full List with Careers & Colleges", description: "Complete list of courses after 12th: engineering, MBBS, BDS, pharmacy, BBA, B.Com, CA, law, design and more, with exams, career paths and top colleges. Free admission guidance.", body, schema: [faqSchema(faqs), crumbSchema([["After 12th"]], "after-12th.html")] });
}

// ===== STREAM PAGES =====
function buildStream(s) {
  const groups = { pcm: ["engineering"], pcb: ["medical"], pcmb: ["engineering", "medical"], commerce: ["management"], arts: ["management"] }[s.slug];
  const courseCards = s.courses.map((k) => courses[k]).map((c) => `<a class="card" href="${c.slug}.html"><span class="ic-tile" style="background:${c.color}">${I(c.icon)}</span><h3>${esc(c.name)}</h3><p>${esc(c.full)}</p><div class="mt-1"><span class="tag">${esc(c.duration)}</span></div><span class="more">Full course guide ${I("arrow")}</span></a>`).join("");
  const body = `${pageHero({ crumbItems: [["After 10th", "after-10th.html"], [s.name]], eyebrow: `${I(s.icon)} Stream guide`, h1: `${esc(s.name)} Stream: Subjects, Courses After 12th &amp; Careers`, lead: s.tagline, icon: s.icon, color: s.color, facts: [["Subjects", s.full], ["Course paths", `${s.courses.length}+ options`], ["Key exams", s.exams.slice(0, 3).map((e) => exams[e].name).join(", ")]], course: courseOption[s.slug] })}
${collegeBand(groups[0], { title: `Top colleges for ${s.name} students` })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>What is ${esc(s.name)}?</h2>${s.intro.map((p) => `<p>${esc(p)}</p>`).join("")}
<h2>Is ${esc(s.name)} right for you?</h2>${checks(s.whoFor)}
<h2>Subjects you study in Class 11 &amp; 12</h2><div>${s.subjects.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
<h2>Your journey with ${esc(s.name)}</h2>${journey(["Class 10", `${s.name} in 11th–12th`, "Entrance exams", "Course & college", "Career"])}
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `Talk to a ${s.name} mentor`, course: courseOption[s.slug] })}</div></aside></div></section>
<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("cap")} Courses after 12th ${esc(s.name)}</span><h2>What can you study after 12th ${esc(s.name)}?</h2><p class="lead">Tap any course for a full guide: what you study, careers, salary, exams and the best colleges.</p></div><div class="grid g3">${courseCards}</div></div></section>
${groups[1] ? collegeBand(groups[1], { title: "Top medical colleges for PCMB students", reverse: true }) : ""}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">${I("file")} Entrance exams</span><h2>Entrance exams for ${esc(s.name)} students</h2></div>${examChips(s.exams)}</div></section>
${daBanner(courseOption[s.slug], s.slug === "pcb")}
${faqBlock(s.faqs, `${s.name} – common questions`)}
${collegeBand(groups[groups.length - 1], { title: `More recommended colleges`, reverse: true })}
${ctaBand(courseOption[s.slug])}`;
  page(`${s.slug}.html`, { title: `${s.name} Stream – Courses After 12th ${s.name}, Careers, Exams & Colleges`, description: `Complete guide to ${s.name} (${s.full}): subjects, best courses after 12th ${s.name}, entrance exams, career options and top colleges. Free counselling from ${C.brand}.`, body, schema: [faqSchema(s.faqs), crumbSchema([["After 10th", "after-10th.html"], [s.name]], `${s.slug}.html`)], course: courseOption[s.slug] });
}

// ===== COURSE PAGES =====
function buildCourse(c) {
  const medical = ["medical"].includes(c.collegeGroup) && ["mbbs", "bds", "ayush", "md-ms"].includes(c.slug);
  const stream = streams[c.streams[0]];
  const specs = c.branches
    ? `<div class="grid g3">${c.branches.map((b) => branches[b]).map((b) => `<a class="card" href="engineering-${b.slug}.html"><span class="ic-tile sm" style="background:${b.color}">${I(b.icon)}</span><h3>${esc(b.name)}</h3><p>${esc(b.bestFor)}</p><span class="more">Explore ${esc(b.short)} ${I("arrow")}</span></a>`).join("")}</div>`
    : `<div class="grid g2">${(c.specs || []).map((s) => `<div class="card"><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p></div>`).join("")}</div>`;
  const careers = `<div class="grid g2">${c.careers.map((r) => `<div class="card role"><span class="ic-tile sm" style="background:${c.color}">${I("briefcase")}</span><div><h3>${esc(r.role)}</h3><p>${esc(r.desc)}</p></div></div>`).join("")}</div>`;
  const group = c.collegeGroup;
  const relCols = group ? byGroup(group) : [];
  const body = `${pageHero({ crumbItems: [[stream.name, `${stream.slug}.html`], [c.name]], eyebrow: `${I(c.icon)} Course guide ${ac}`, h1: `${esc(c.name)} (${esc(c.full)}): Course, Careers, Exams &amp; Top Colleges`, lead: c.about[0].split(". ").slice(0, 2).join(". ").replace(/\.?$/, "."), icon: c.icon, color: c.color, facts: [["Duration", c.duration], ["Eligibility", c.eligibility.split(";")[0]], ["Entrance exams", c.exams.length ? c.exams.slice(0, 3).map((e) => exams[e].name).join(", ") : "Institute-specific"], ["Starting pay", c.salary.split(";")[0]]], course: courseOption[c.slug] || "" })}
${group ? collegeBand(group, { title: `Top ${c.name} colleges we recommend` }) : ""}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>What is ${esc(c.name)}?</h2>${c.about.map((p) => `<p>${esc(p)}</p>`).join("")}
<h2>${esc(c.name)} journey, step by step</h2>${journey(c.journey)}
<h2>Eligibility</h2><p>${esc(c.eligibility)}</p>
<h2>What you will study</h2>${checks(c.study, "cols-2")}
<h2>Career scope &amp; salary</h2><p><b>Indicative starting pay:</b> ${esc(c.salary)}. Actual pay depends on the college, city, skills and the economy.</p>
<h2>Higher studies after ${esc(c.name)}</h2><div>${c.higher.map((h) => `<span class="tag">${esc(h)}</span>`).join("")}</div>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `${c.name} admission help`, sub: "Get a college shortlist for your score & budget. Free.", course: courseOption[c.slug] || "" })}</div></aside></div></section>
<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("compass")} ${c.branches ? "Branches" : "Specialisations"}</span><h2>${c.branches ? `Engineering branches: which one is right for you?` : `${esc(c.name)} specialisations`}</h2>${c.branches ? `<p class="lead">Tap a branch to see subjects, careers, recruiters and future scope.</p>` : ""}</div>${specs}</div></section>
${group ? collegeBand(group, { title: `Best colleges for ${c.name}`, reverse: true, sub: "Tap a college for full details: courses, admission routes, approvals and highlights." }) : ""}
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">${I("briefcase")} Careers</span><h2>Career paths after ${esc(c.name)}</h2></div>${careers}</div></section>
${c.exams.length ? `<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("file")} Entrance exams</span><h2>Entrance exams for ${esc(c.name)}</h2></div>${examChips(c.exams)}</div></section>` : ""}
${daBanner(courseOption[c.slug] || "", medical)}
${faqBlock(c.faqs, `${c.name} – frequently asked questions`)}
${group ? collegeBand(group, { title: `Still deciding? Explore these ${groupLabel[group].toLowerCase()} colleges` }) : ""}
${ctaBand(courseOption[c.slug] || "")}`;
  const schema = [faqSchema(c.faqs), crumbSchema([[stream.name, `${stream.slug}.html`], [c.name]], `${c.slug}.html`),
    { "@context": "https://schema.org", "@type": "Course", name: `${c.name} (${c.full})`, description: c.about[0], provider: { "@id": `${C.domain}/#org` }, educationalCredentialAwarded: c.full,
      ...(relCols.length ? { hasCourseInstance: relCols.slice(0, 3).map((x) => ({ "@type": "CourseInstance", courseMode: "onsite", location: `${x.name}, ${x.city}` })) } : {}) }];
  page(`${c.slug}.html`, { title: `${c.name} After 12th – ${c.full}: Eligibility, Exams, Careers & Top Colleges ${YEAR}`, description: `${c.name} (${c.full}) guide: duration ${c.duration}, eligibility, entrance exams, specialisations, career scope, salary and best colleges. Free admission counselling.`, body, schema, course: courseOption[c.slug] || "" });
}

// ===== ENGINEERING BRANCH PAGES =====
function buildBranch(b) {
  const others = Object.values(branches).filter((x) => x.slug !== b.slug);
  const faqs = [
    [`Is ${b.short} a good branch?`, `${b.scope} ${b.bestFor}`],
    [`Which colleges are best for ${b.short}?`, `Reputed colleges such as ${byGroup("engineering").slice(0, 5).map((c) => c.short).join(", ")} offer ${b.short} or closely related programmes. Branch availability and cut-offs change each year. Contact Edumentor for an updated, personalised list.`],
    [`Can I get ${b.short} with a low rank?`, `Yes. Through COMEDK, state CETs, university entrance tests and management quota seats, you can find reputed colleges offering ${b.short}. Talk to our mentors for options that match your score.`],
  ];
  const body = `${pageHero({ crumbItems: [["PCM", "pcm.html"], ["Engineering", "engineering.html"], [b.short]], eyebrow: `${I(b.icon)} Engineering branch guide`, h1: `${esc(b.name)} (${esc(b.short)}): Subjects, Careers &amp; Colleges`, lead: b.about, icon: b.icon, color: b.color, facts: [["Degree", "B.E. / B.Tech (4 years)"], ["Best for", b.bestFor], ["Future scope", b.scope.split(".")[0]]], course: COURSE_OPTIONS[0] })}
${collegeBand("engineering", { title: `Top colleges for ${b.short}` })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>What is ${esc(b.name)}?</h2><p>${esc(b.about)}</p>
<h2>Your ${esc(b.short)} career path</h2>${journey(["Class 12 PCM", "JEE / CET / COMEDK", `B.Tech ${b.short}`, "Internships & projects", b.careers[0]])}
<h2>Subjects you will study</h2>${checks(b.subjects, "cols-2")}
<h2>Job roles after ${esc(b.short)}</h2>${checks(b.careers)}
<h2>Top recruiters</h2><div>${b.recruiters.map((r) => `<span class="tag">${esc(r)}</span>`).join("")}</div>
<h2>Future scope</h2><p>${esc(b.scope)}</p>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `Get ${b.short} admission guidance`, course: COURSE_OPTIONS[0] })}</div></aside></div></section>
${daBanner(COURSE_OPTIONS[0])}
<section class="section soft"><div class="container"><div class="section-head"><span class="eyebrow">${I("compass")} Compare</span><h2>Explore other engineering branches</h2></div>
<div class="grid g3">${others.map((x) => `<a class="card" href="engineering-${x.slug}.html"><span class="ic-tile sm" style="background:${x.color}">${I(x.icon)}</span><h3>${esc(x.name)}</h3><span class="more">View ${esc(x.short)} ${I("arrow")}</span></a>`).join("")}</div></div></section>
${faqBlock(faqs)}
${collegeBand("engineering", { title: "More recommended engineering colleges", reverse: true })}
${ctaBand(COURSE_OPTIONS[0])}`;
  page(`engineering-${b.slug}.html`, { title: `B.Tech ${b.name} (${b.short}) – Subjects, Scope, Salary & Top Colleges`, description: `Everything about ${b.name} (${b.short}) engineering: subjects, career paths, recruiters, future scope and the best colleges. Free admission counselling by ${C.brand}.`, body, schema: [faqSchema(faqs), crumbSchema([["PCM", "pcm.html"], ["Engineering", "engineering.html"], [b.short]], `engineering-${b.slug}.html`)], course: COURSE_OPTIONS[0] });
}

// ===== COLLEGE PAGES =====
function buildCollege(c) {
  const course = c.group === "medical" ? "MBBS" : c.group === "engineering" ? COURSE_OPTIONS[0] : COURSE_OPTIONS[7];
  const faqs = [
    [`How can I get admission to ${c.name}?`, `Admission routes include: ${c.routes.join("; ")}. Exact rules, cut-offs and seat availability change every year. Edumentor helps you understand the eligible route for your profile.`],
    [`Which entrance exams does ${c.short} accept?`, `${c.short} admissions use ${c.exams.map((e) => exams[e].name).join(", ")} as applicable for the programme.`],
    [`What is the fee at ${c.short}?`, `Fees depend on the programme, quota and year, and are revised by the institution or the fee regulatory authority. Request the latest fee structure from our counsellor; all fees are paid directly to the institution.`],
    [`Where is ${c.name} located?`, `${c.name} is located in ${c.city}, ${c.state}.`],
  ];
  const related = byGroup(c.group).filter((x) => x.slug !== c.slug);
  const body = `<section class="page-hero"><div class="container">${crumbs([["Colleges", "colleges.html"], [groupLabel[c.group], `colleges.html#${c.group}`], [c.short]])}
<div class="ph-grid"><div><span class="eyebrow gold">${I("building")} ${esc(groupLabel[c.group])} college · ${esc(c.city)}</span><h1>${esc(c.name)}, ${esc(c.city)}: Courses, Admission ${ac} &amp; Highlights</h1><p class="lead">${esc(c.about.split(". ")[0])}.</p>
<div class="btn-row mt-2"><button class="btn btn-primary" data-open-lead data-course="${esc(course)}">Get fees &amp; admission details</button><a class="btn btn-white" href="${tel}">${I("phone")} Call counsellor</a></div></div>
<div style="display:flex;justify-content:flex-end"><span class="ph-badge grp-${c.group}" style="width:120px;height:120px;font-size:1.5rem;font-weight:800">${esc(mono(c))}</span></div></div>
<div class="facts"><div class="fact"><small>Location</small><b>${esc(c.city)}, ${esc(c.state)}</b></div><div class="fact"><small>Established</small><b>${esc(c.est)}</b></div><div class="fact"><small>Type</small><b>${esc(c.type)}</b></div><div class="fact"><small>Affiliation</small><b>${esc(c.affiliation)}</b></div></div>
</div></section>
<section class="section"><div class="container with-aside"><div class="prose">
<h2>About ${esc(c.name)}</h2><p>${esc(c.about)}</p>
<h2>Why students choose ${esc(c.short)}</h2>${checks(c.highlights)}
<h2>Courses offered</h2><div>${c.courses.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
<h2>Admission routes ${ac}</h2>${checks(c.routes)}
<h3 class="mt-2">Entrance exams accepted</h3>${examChips(c.exams)}
<h2>Approvals &amp; accreditation</h2>${checks(c.approvals)}
<h2>Fees, cut-offs &amp; seat availability</h2>
<div class="note">${I("rupee")}<span>Fees and cut-offs change every year and differ by quota (government, COMEDK/MCC, management and NRI). <b>Request the latest ${ac} fee structure and seat status</b> from our counsellor. All fees are paid directly to the college against an official receipt.</span></div>
<div class="btn-row mt-2"><button class="btn btn-blue" data-open-lead data-course="${esc(course)}">Request latest fees</button><a class="btn btn-ghost" href="${esc(c.site)}" target="_blank" rel="noopener nofollow">Official website ↗</a></div>
<p class="mt-2" style="font-size:.85rem;color:var(--muted)">Information is compiled from the institution's public sources for guidance only. Please verify current details on the official website. ${esc(C.brand)} is not the official representative of ${esc(c.name)}.</p>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `Admission help for ${c.short}`, sub: "Check eligibility, routes, fees & documents. Free.", course })}</div></aside></div></section>
${daBanner(course, c.group === "medical")}
${faqBlock(faqs, `${c.short} – FAQs`)}
<section class="college-band"><div class="container"><div class="band-head"><h2>Similar colleges you may like</h2></div></div><div class="marquee" style="--dur:${related.length * 7}s"><div class="marquee-track">${related.map(collegeCard).join("")}<div style="display:contents" aria-hidden="true">${related.map(collegeCard).join("").replace(/<a /g, '<a tabindex="-1" ')}</div></div></div></section>
${ctaBand(course)}`;
  const schema = [faqSchema(faqs), crumbSchema([["Colleges", "colleges.html"], [c.short]], `college-${c.slug}.html`),
    { "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: c.name, alternateName: c.short, url: c.site, foundingDate: c.est.slice(0, 4), address: { "@type": "PostalAddress", addressLocality: c.city, addressRegion: c.state, addressCountry: "IN" } }];
  page(`college-${c.slug}.html`, { title: `${c.name} (${c.short}) ${c.city} – Admission ${ac}, Courses, Exams & Fees Guidance`, description: `${c.name}, ${c.city}: courses, admission routes (${c.exams.map((e) => exams[e].name).join(", ")}), approvals and highlights. Get the latest fees & admission help from ${C.brand}.`, body, schema, course });
}

function buildCollegesIndex() {
  const body = `${pageHero({ crumbItems: [["Colleges"]], eyebrow: `${I("building")} College directory`, h1: "Top Colleges We Recommend: Engineering, Medical &amp; Management", lead: "Hand-picked, reputed institutions across India. Tap a college for its courses, admission routes, approvals and highlights.", icon: "building", color: "#1d4ed8" })}
${["engineering", "medical", "management"].map((g, i) => `<section class="section ${i % 2 ? "soft" : ""}" id="${g}"><div class="container"><div class="section-head"><span class="eyebrow">${I(g === "medical" ? "stethoscope" : g === "engineering" ? "cpu" : "briefcase")} ${groupLabel[g]}</span><h2>Top ${groupLabel[g]} Colleges</h2></div>
<div class="grid g3" style="justify-items:stretch">${byGroup(g).map((c) => collegeCard(c).replace('class="ccard"', 'class="ccard" style="width:auto"')).join("")}</div></div></section>`).join("")}
${daBanner()}${ctaBand()}`;
  page("colleges.html", { title: "Top Engineering, Medical (MBBS) & Management Colleges in India – Admission Guidance", description: "Explore top engineering, medical and management colleges recommended by Edumentor: courses, admission routes, entrance exams and highlights. Free admission counselling.", body, schema: [crumbSchema([["Colleges"]], "colleges.html"), { "@context": "https://schema.org", "@type": "ItemList", itemListElement: colleges.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`college-${c.slug}.html`), name: c.name })) }] });
}

// ===== EXAM PAGES =====
function buildExam(slug, e) {
  const leads = Object.values(courses).filter((c) => c.exams.includes(slug));
  const accepts = colleges.filter((c) => c.exams.includes(slug));
  const medical = ["neet-ug", "neet-pg"].includes(slug);
  const course = medical ? (slug === "neet-pg" ? COURSE_OPTIONS[3] : "MBBS") : leads[0] ? courseOption[leads[0].slug] || "" : "";
  const faqs = [
    [`What is ${e.name}?`, `${e.full} (${e.name}) is conducted by ${e.body}. ${e.about}`],
    [`When is ${e.name} held?`, `${e.when}. Always check the official website (${e.site.replace("https://", "")}) for the current schedule.`],
    [`What if I get a low score in ${e.name}?`, medical ? `You may still find options through later counselling rounds, deemed university seats and management/NRI quota seats, as long as you meet the NEET qualifying criteria. Talk to Edumentor for a realistic plan.` : `A low score is not the end. Other entrance exams, private universities and management quota seats can still lead to a reputed college. Talk to Edumentor for options matched to your score.`],
  ];
  const body = `${pageHero({ crumbItems: [["Exams", "exams.html"], [e.name]], eyebrow: `${I("file")} Entrance exam guide`, h1: `${esc(e.name)} ${YEAR + 1}: Eligibility, Pattern, Colleges &amp; Admission`, lead: e.about, icon: "file", color: "#1d4ed8", facts: [["Conducted by", e.body], ["For", e.forCourses], ["Usually held", e.when]], course })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>About ${esc(e.full)}</h2><p>${esc(e.about)}</p>
<div class="table-wrap"><table><tbody>
<tr><th>Full name</th><td>${esc(e.full)}</td></tr><tr><th>Conducting body</th><td>${esc(e.body)}</td></tr><tr><th>Courses</th><td>${esc(e.forCourses)}</td></tr><tr><th>Eligibility</th><td>${esc(e.eligibility)}</td></tr><tr><th>Exam pattern</th><td>${esc(e.pattern)}</td></tr><tr><th>Usual schedule</th><td>${esc(e.when)}</td></tr><tr><th>Official website</th><td><a href="${esc(e.site)}" target="_blank" rel="noopener nofollow">${esc(e.site.replace("https://", ""))} ↗</a></td></tr>
</tbody></table></div>
${leads.length ? `<h2>Courses you can get through ${esc(e.name)}</h2><div class="grid g2">${leads.map((c) => `<a class="card" href="${c.slug}.html"><h3>${esc(c.name)}</h3><p>${esc(c.full)}</p></a>`).join("")}</div>` : ""}
${accepts.length ? `<h2>Recommended colleges accepting ${esc(e.name)}</h2><div class="grid g2">${accepts.map((c) => `<a class="card" href="college-${c.slug}.html"><h3>${esc(c.name)}</h3><p>${esc(c.city)}, ${esc(c.state)}</p></a>`).join("")}</div>` : ""}
<div class="note blue mt-2">${I("info")}<span>Dates, pattern and eligibility can change each year. Always confirm on the official website. Edumentor keeps families updated during counselling.</span></div>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `${e.name} counselling help`, sub: "Score-wise college list & counselling strategy. Free.", course })}</div></aside></div></section>
${daBanner(course, medical)}
${faqBlock(faqs)}${ctaBand(course)}`;
  page(`exam-${slug}.html`, { title: `${e.name} ${YEAR + 1} – Eligibility, Exam Pattern, Dates & Colleges Accepting ${e.name}`, description: `${e.full} (${e.name}): conducting body, eligibility, pattern, usual dates, courses and colleges accepting ${e.name}. Free counselling for admissions.`, body, schema: [faqSchema(faqs), crumbSchema([["Exams", "exams.html"], [e.name]], `exam-${slug}.html`)], course });
}

function buildExamsIndex() {
  const cats = [
    ["Engineering & Architecture", ["jee-main", "jee-advanced", "kcet", "comedk", "mht-cet", "bitsat", "viteee", "srmjeee", "met", "nata"]],
    ["Medical", ["neet-ug", "neet-pg"]],
    ["Commerce, Management & Law", ["cuet", "ca-foundation", "ipmat", "npat", "set", "clat", "cat"]],
    ["Design, Hospitality & Defence", ["nid-dat", "uceed", "nift", "nchm-jee", "nda"]],
  ];
  const body = `${pageHero({ crumbItems: [["Exams"]], eyebrow: `${I("file")} Entrance exams ${YEAR + 1}`, h1: "Entrance Exams After 12th: Complete List", lead: "Every major entrance exam for engineering, medical, management, law, design and defence, with eligibility, pattern and accepting colleges.", icon: "file", color: "#1d4ed8" })}
${cats.map(([t, list], i) => `<section class="section ${i % 2 ? "soft" : ""}"><div class="container"><div class="section-head"><h2>${esc(t)} entrance exams</h2></div>
<div class="table-wrap"><table><thead><tr><th>Exam</th><th>Conducted by</th><th>For</th><th>Usually held</th></tr></thead><tbody>${list.map((k) => `<tr><td><a href="exam-${k}.html"><b>${esc(exams[k].name)}</b></a></td><td>${esc(exams[k].body)}</td><td>${esc(exams[k].forCourses)}</td><td>${esc(exams[k].when)}</td></tr>`).join("")}</tbody></table></div></div></section>`).join("")}
${daBanner()}${ctaBand()}`;
  page("exams.html", { title: `Entrance Exams After 12th ${YEAR + 1} – JEE, NEET, CET, COMEDK, CUET, CLAT & More`, description: "Complete list of entrance exams after 12th for engineering, medical, management, law, design and defence: conducting body, eligibility, dates and colleges.", body, schema: [crumbSchema([["Exams"]], "exams.html")] });
}

// ===== ABOUT / CONTACT / LEGAL / THANK YOU / 404 =====
function buildStatic() {
  page("about.html", { title: `About ${C.brand} – Student Mentorship & Admission Consultancy`, description: `${C.brand} mentors students and parents through career choices and college admissions with honest advice, transparent fees and support until the student settles into college.`, schema: [crumbSchema([["About"]], "about.html")],
    body: `${pageHero({ crumbItems: [["About"]], eyebrow: `${I("users")} About us`, h1: `About ${esc(C.brand)}`, lead: "We mentor students into good colleges and help parents make one of the biggest decisions of their lives with clarity and confidence.", icon: "users", color: "#7c3aed" })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>Our mission</h2><p>Every year, lakhs of students choose a course or college based on rumours, pressure or incomplete information. ${esc(C.brand)} exists to change that. We give every student a mentor who explains every option in plain language and helps the family choose what truly fits.</p>
<h2>What we do</h2>${checks(["Career counselling after Class 10 and Class 12", "Stream, course and branch selection", "Entrance exam and counselling-round planning (JEE, NEET, CETs, COMEDK, CUET and more)", "College shortlisting by score, location and budget", "Guidance on management quota, NRI quota and direct admission where legitimately available", "Application, documentation, fee payment guidance and settling into college"])}
<h2>Our promise to parents</h2>${checks(["We never promise 'guaranteed' seats", "We explain every fee, and fees are paid directly to the college against an official receipt", "We recommend what fits the student, not what is easiest to sell", "We respect your privacy and never sell your data"])}
<h2>Visit us</h2><p>${I("pin")} ${esc(C.address)}<br>${esc(C.hours)}</p>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form")}</div></aside></div></section>${ctaBand()}` });

  page("contact.html", { title: `Contact ${C.brand} – Free Admission Counselling`, description: `Call, WhatsApp or visit ${C.brand} for free career counselling and college admission guidance. ${C.phone} · ${C.email}`, schema: [crumbSchema([["Contact"]], "contact.html")],
    body: `${pageHero({ crumbItems: [["Contact"]], eyebrow: `${I("phone")} Contact us`, h1: "Talk to an Admission Mentor", lead: "Call, WhatsApp, email or visit us. The first counselling session is free for students and parents.", icon: "phone", color: "#059669", ctas: false })}
<section class="section"><div class="container with-aside"><div>
<div class="grid g2">
<a class="card" href="${tel}"><span class="ic-tile sm" style="background:#1d4ed8">${I("phone")}</span><h3>Call us</h3><p>${esc(C.phone)}</p></a>
<a class="card" href="${wa()}" target="_blank" rel="noopener"><span class="ic-tile sm" style="background:#16a34a">${I("whatsapp")}</span><h3>WhatsApp</h3><p>Chat with a mentor</p></a>
<a class="card" href="mailto:${esc(C.email)}"><span class="ic-tile sm" style="background:#7c3aed">${I("mail")}</span><h3>Email</h3><p>${esc(C.email)}</p></a>
<div class="card"><span class="ic-tile sm" style="background:#d97706">${I("pin")}</span><h3>Office</h3><p>${esc(C.address)}<br>${esc(C.hours)}</p></div>
</div>
<div class="mt-2" style="border-radius:16px;overflow:hidden;border:1px solid var(--line)"><iframe title="Office location map" src="https://www.google.com/maps?q=${encodeURIComponent(C.address)}&output=embed" width="100%" height="320" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
</div><aside><div class="lead-card">${leadForm("contact-form", { title: "Send us your details" })}</div></aside></div></section>` });

  const legal = (file, title, html) => page(file, { title, description: `${title} of ${C.brand}.`, body: `<section class="section"><div class="container prose" style="max-width:820px">${crumbs([[title]])}<h1 class="mt-2">${title}</h1>${html}</div></section>` });
  legal("privacy-policy.html", "Privacy Policy", `<p>Last updated: ${new Date().toISOString().slice(0, 10)}</p>
<h2>What we collect</h2><p>When you fill a form on this website we collect your name, mobile number, email (optional), course of interest, city and whether you are a student or parent. We also record the page you submitted from and the advertising source (such as UTM parameters, gclid or fbclid) so we can understand which channels help families find us.</p>
<h2>How we use it</h2><p>Only to contact you about counselling and admissions by call, SMS, WhatsApp or email, and to improve our services. We do not sell or rent your personal data to anyone.</p>
<h2>Cookies & analytics</h2><p>We may use Google Analytics, Google Ads and Meta (Facebook/Instagram) pixels to measure site visits and ad performance. These tools may use cookies. You can block cookies in your browser settings.</p>
<h2>Storage & retention</h2><p>Enquiries are stored securely in access-controlled systems and kept only as long as needed for counselling or as required by law.</p>
<h2>Your rights</h2><p>You may ask us to access, correct or delete your data, or to stop contacting you, at any time by writing to <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>. This policy is intended to align with India's Digital Personal Data Protection Act, 2023.</p>
<h2>Contact</h2><p>${esc(C.brand)}, ${esc(C.address)}. Phone: ${esc(C.phone)}.</p>`);
  legal("terms.html", "Terms & Disclaimer", `<h2>Nature of service</h2><p>${esc(C.brand)} provides education counselling and admission guidance. We are not a university, college or examination body, and we are not their official representative unless explicitly stated.</p>
<h2>No guarantee of admission</h2><p>Admission decisions are made solely by institutions and the authorities concerned, under applicable eligibility rules and regulations, including NEET for medical and dental courses. We do not guarantee admission to any course or college.</p>
<h2>Fees</h2><p>Institution fees are paid directly to the institution against an official receipt. Any counselling service fee charged by ${esc(C.brand)} will be communicated in writing before services begin.</p>
<h2>Accuracy of information</h2><p>We take care to keep course, exam and college information accurate, but details change frequently. Always confirm on the official websites before making decisions.</p>
<h2>Trademarks</h2><p>College and exam names are used only to identify them and belong to their respective owners.</p>`);

  page("thank-you.html", { title: "Thank You – We'll Call You Shortly", description: "Thank you for contacting Edumentor.", noindex: true, noPopup: true,
    body: `<section class="section"><div class="container center" style="max-width:720px"><div class="form-success" style="display:block"><div class="ok">${I("check")}</div><h1>Thank you! Your request is received.</h1><p class="lead" style="margin:0 auto 24px">An Edumentor admission mentor will call you shortly${C.hours ? ` (${esc(C.hours)})` : ""}. Keep your marks card and entrance scores handy.</p>
<div class="btn-row" style="justify-content:center"><a class="btn btn-wa" href="${wa("Hi Edumentor, I just submitted my details on your website.")}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp us now</a><a class="btn btn-ghost" href="after-12th.html">Explore courses</a></div></div></div></section>
${collegeBand("engineering")}${collegeBand("medical", { reverse: true })}` });

  page("404.html", { title: "Page not found", description: "Page not found.", noindex: true, body: `<section class="section"><div class="container center"><h1>Page not found</h1><p class="lead" style="margin:0 auto 24px">The page you're looking for doesn't exist. Let's get you back on track.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-blue" href="index.html">Go home</a><a class="btn btn-ghost" href="after-12th.html">Courses after 12th</a></div></div></section>` });
}

// ===== AD LANDING PAGES (Google / Meta) =====
function buildLanding({ file, course, h1, lead, group, points, faqs, medical }) {
  const body = `<section class="hero" style="padding-top:36px"><div class="container hero-grid">
<div><span class="eyebrow">${I("award")} Admissions ${ac} · Limited counselling slots</span><h1>${h1}</h1><p class="lead">${esc(lead)}</p>
${checks(points)}
<div class="btn-row mt-2"><a class="btn btn-blue" href="${tel}">${I("phone")} ${esc(C.phone)}</a><a class="btn btn-wa" href="${wa(`Hi Edumentor, I need ${course} admission guidance.`)}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp</a></div></div>
<div class="lead-card">${leadForm("lp-form", { title: "Get Free Admission Guidance", sub: "A mentor will call you within a few working hours.", course, cta: "Get My College Options" })}</div>
</div></section>
${collegeBand(group, { title: "Colleges our mentors guide students into" })}
<section class="section"><div class="container"><div class="section-head center"><h2>How Edumentor helps</h2></div><div class="process">${["Free call with a mentor", "Profile & score analysis", "Realistic college shortlist", "Counselling / admission process", "Joining & settlement"].map((t, i) => `<div class="card"><span class="num">STEP ${i + 1}</span><h3 class="mt-1">${t}</h3></div>`).join("")}</div>
<div class="note mt-2">${I("shield")}<span>${medical ? "All MBBS/BDS/MD/MS seats in India, including management and NRI quota, require NEET qualification and are allotted through official counselling. We do not sell seats; we guide you through the legitimate process." : "We do not promise guaranteed seats. Admissions follow each college's eligibility and regulatory norms. Fees are paid directly to the college."}</span></div></div></section>
${faqBlock(faqs)}`;
  page(file, { title: h1.replace(/<[^>]+>/g, ""), description: lead, body, lp: true, noindex: true, noPopup: true, course, schema: [faqSchema(faqs)] });
}

// ---------- run ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of ["style.css", "app.js"]) fs.copyFileSync(path.join(__dirname, "assets", f), path.join(OUT, "assets", f));

buildHome(); buildAfter10(); buildAfter12();
Object.values(streams).forEach(buildStream);
Object.values(courses).forEach(buildCourse);
Object.values(branches).forEach(buildBranch);
colleges.forEach(buildCollege); buildCollegesIndex();
Object.entries(exams).forEach(([k, e]) => buildExam(k, e)); buildExamsIndex();
buildStatic();
buildLanding({ file: "admission-engineering.html", course: COURSE_OPTIONS[0], group: "engineering", h1: `B.Tech Admission ${ac}: Get Into a Reputed Engineering College`, lead: "Low JEE or CET rank? Confused between COMEDK, management quota and university exams? Get a free, personalised college plan from an Edumentor mentor.", points: ["CSE, AI & ML, ECE and all branches", "COMEDK, KCET, JEE & management quota guidance", "Top colleges in Bengaluru, Manipal, Vellore, Chennai & more", "Transparent process with fees paid to the college"], faqs: courses.engineering.faqs });
buildLanding({ file: "admission-mbbs.html", course: "MBBS", group: "medical", medical: true, h1: `MBBS Admission ${ac}: NEET Counselling & College Guidance`, lead: "Qualified NEET but unsure about counselling, deemed universities or management quota? Get a free, score-wise MBBS college plan from an Edumentor mentor.", points: ["MCC & state counselling strategy", "Private, deemed & management / NRI quota guidance", "Score-wise realistic college list", "100% legal, transparent process"], faqs: courses.mbbs.faqs });
buildLanding({ file: "admission-mba.html", course: COURSE_OPTIONS[8], group: "management", h1: `MBA / BBA Admission ${ac} in Reputed B-Schools`, lead: "Get into a reputed business school even without a top CAT percentile. Free profile evaluation and college shortlist from an Edumentor mentor.", points: ["MBA, PGDM, BBA & integrated programmes", "CAT, NMAT, SNAP, CMAT & direct admission routes", "Top universities in Bengaluru, Pune, Mumbai & NCR", "Profile, GD-PI & application guidance"], faqs: courses.mba.faqs });

// sitemap, robots, llms.txt
const today = new Date().toISOString().slice(0, 10);
const prio = (f) => (f === "index.html" ? "1.0" : /^(after-|pcm|pcb|pcmb|commerce|arts|engineering\.html|mbbs|colleges|exams)/.test(f) ? "0.9" : "0.7");
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p !== "404.html").map((p) => `<url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${prio(p)}</priority></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /thank-you\nDisallow: /admission-\n\n# AI search crawlers are welcome\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${C.domain}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, "llms.txt"), `# ${C.brand}\n\n> ${C.brand} is an Indian education consultancy that mentors students after Class 10 and Class 12. It offers career counselling, stream and course selection, entrance exam and counselling planning, college shortlisting, and admission guidance (including management quota and direct admission where legitimately available) for engineering, medical (MBBS, BDS, MD/MS), management, law and design. Contact: ${C.phone}, ${C.email}, ${C.address}.\n\n## Guides\n- [Career options after 10th](${abs("after-10th.html")})\n- [Courses after 12th](${abs("after-12th.html")})\n${Object.values(streams).map((s) => `- [${s.name} stream guide](${abs(s.slug + ".html")})`).join("\n")}\n\n## Courses\n${Object.values(courses).map((c) => `- [${c.name} (${c.full})](${abs(c.slug + ".html")}): ${c.duration}`).join("\n")}\n\n## Engineering branches\n${Object.values(branches).map((b) => `- [${b.name}](${abs("engineering-" + b.slug + ".html")})`).join("\n")}\n\n## Entrance exams\n${Object.entries(exams).map(([k, e]) => `- [${e.name}](${abs("exam-" + k + ".html")}): ${e.forCourses}`).join("\n")}\n\n## Colleges\n${colleges.map((c) => `- [${c.name}, ${c.city}](${abs("college-" + c.slug + ".html")})`).join("\n")}\n`);

// ---------- self-check: every internal link must resolve ----------
const files = fs.readdirSync(OUT).filter((f) => f.endsWith(".html"));
const broken = [];
for (const f of files) {
  const html = fs.readFileSync(path.join(OUT, f), "utf8");
  for (const m of html.matchAll(/href="([^"#:?]+\.html)(#[^"]*)?"/g)) if (!fs.existsSync(path.join(OUT, m[1]))) broken.push(`${f} -> ${m[1]}`);
}
if (broken.length) { console.error("BROKEN LINKS:\n" + [...new Set(broken)].join("\n")); process.exit(1); }
console.log(`Built ${files.length} pages into dist/ (sitemap: ${pages.length - 1} URLs). All internal links OK.`);
