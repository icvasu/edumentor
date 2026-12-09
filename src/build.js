// Edumentor360 static site generator — no dependencies.  Run: node src/build.js
const fs = require("fs");
const path = require("path");
const C = require("./config");
const I = require("./icons");
const { after10, after10Other, streams } = require("./data/streams");
const courses = require("./data/courses");
const branches = require("./data/branches");
const exams = require("./data/exams");
const colleges = require("./data/colleges");
// Detailed Karnataka data: enrich existing colleges by slug, add the new ones.
for (const k of require("./data/colleges-ka")) { const ex = colleges.find((c) => c.slug === k.slug); if (ex) Object.assign(ex, k); else colleges.push(k); }
// Featured engineering colleges first (cards, banners and lists)
const FEATURED = ["rv-college-of-engineering", "bms-college-of-engineering", "ramaiah-institute-of-technology", "nitte-meenakshi-institute-of-technology"];
colleges.sort((a, b) => (FEATURED.indexOf(a.slug) + 1 || 99) - (FEATURED.indexOf(b.slug) + 1 || 99));

const OUT = path.join(__dirname, "..", "dist");
const YEAR = new Date().getFullYear();
const ac = `${YEAR + 1}-${String(YEAR + 2).slice(2)}`; // upcoming academic session (admissions open a year ahead)
const pages = []; // for sitemap
const UPDATED = new Date().toLocaleString("en-IN", { month: "long", year: "numeric" });
const TODAY = new Date().toISOString().slice(0, 10);


// ---------- helpers ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => `${C.domain}/${p === "index.html" ? "" : p.replace(/\.html$/, "")}`;
const tel = `tel:${C.phoneRaw}`;
const ADDRESS = C.address || `${C.city}, India`; // city only until the office address is provided
const mailLink = C.email ? `${mailLink}` : `<a href="tel:${C.phoneRaw}">${esc(C.phone)}</a> (call or WhatsApp)`;
const wa = (msg = "Hi Edumentor360, I need admission guidance.") => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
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
function leadForm(id, { title = "Talk to a mentor", sub = "Leave your number and we'll call you back on the next working day at the latest. The first call is free.", course = "", cta = "Request a call back" } = {}) {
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
    <label class="consent"><input type="checkbox" name="consent" checked required><span>I'm 18 or older, or a parent/guardian. I agree to be contacted by ${esc(C.brand)} by call, SMS, WhatsApp or email about admissions, and I accept the <a href="privacy-policy.html">Privacy Policy</a>.</span></label>
    <button class="btn btn-primary" type="submit">${esc(cta)} ${I("arrow")}</button>
    <div class="form-note">${I("lock")} We only use your number to call you about admissions.</div>
  </form>
  <div class="form-success" role="status"><div class="ok">${I("check")}</div><h3>Got it, thank you.</h3><p>A mentor will call you soon. If it's urgent, message us on WhatsApp.</p><a class="btn btn-wa" href="${wa()}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp us</a></div>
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
  <div class="container"><div class="band-head"><div><span class="eyebrow gold">${I("award")} Recommended by Edumentor360</span><h2>${esc(title || `Top ${groupLabel[group]} Colleges We Recommend`)}</h2>${sub ? `<p class="lead mt-1" style="font-size:1rem">${esc(sub)}</p>` : ""}</div>
  <div class="btn-row"><a class="btn btn-ghost btn-sm" href="colleges.html#${group}">All colleges</a><button class="btn btn-blue btn-sm" data-open-lead data-course="${esc(group === "medical" ? "MBBS" : group === "engineering" ? COURSE_OPTIONS[0] : COURSE_OPTIONS[7])}">Check admission chances</button></div></div></div>
  <div class="marquee${reverse ? " reverse" : ""}" style="--dur:${list.length * 7}s"><div class="marquee-track">${cards}<div style="display:contents" aria-hidden="true">${cards.replace(/<a /g, '<a tabindex="-1" ')}</div></div></div>
</section>`;
}

const journey = (steps) => `<div class="journey" role="list">${steps.map((s, i) => `<div class="j-step" role="listitem"><div class="j-dot">${i + 1}</div><b>${esc(s)}</b></div>`).join("")}</div>`;

const faqBlock = (faqs, heading = "Frequently Asked Questions") => !faqs || !faqs.length ? "" : `<section class="section soft"><div class="container" style="max-width:900px"><div class="section-head center"><span class="eyebrow">${I("info")} FAQs</span><h2>${esc(heading)}</h2></div>
<div class="faq">${faqs.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join("")}</div></div></section>`;
const faqSchema = (faqs) => faqs && faqs.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;

const daBanner = (course = "", medical = false) => `<section class="section" style="padding:48px 0"><div class="container"><div class="da-banner">
<div><p class="hand" style="color:#fcd34d;margin:0 0 4px">Rank lower than you hoped?</p><h2>It happens to lots of students every year. It usually means a different route, not the end of the road.</h2>
<p>${medical
  ? "Most families only hear about the first counselling round. There are more: All-India and state rounds, deemed university seats, management and NRI quota. Every one of them needs a NEET qualifying score. Tell us your score and budget, and we'll show you where you actually stand."
  : "JEE and the state CET aren't the only doors. Good colleges also admit through COMEDK, their own entrance tests and management quota seats. We'll lay out the options that are open to you, what each one costs, and which ones are worth it."}</p></div>
<div class="btn-row"><button class="btn btn-primary" data-open-lead data-course="${esc(course)}">Check my options</button><a class="btn btn-white" href="${tel}">${I("phone")} ${esc(C.phone)}</a></div></div></div></section>`;

const ctaBand = (course = "") => `<section class="section" style="padding-top:24px"><div class="container"><div class="cta-band">
<div><h2>Still thinking it over?</h2><p>That's normal. Call us, ask whatever is on your mind, and decide later. No pressure.</p></div>
<div class="btn-row"><button class="btn btn-blue" data-open-lead data-course="${esc(course)}">Request a call back</button><a class="btn btn-white" href="${wa()}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp</a></div></div></div></section>`;

const examChips = (list) => `<div class="exam-list">${list.filter((e) => exams[e]).map((e) => `<a class="exam-chip" href="exam-${e}.html"><span class="ic-tile sm">${I("file")}</span><span><b>${esc(exams[e].name)}</b><small>${esc(exams[e].forCourses)}</small></span></a>`).join("")}</div>`;

const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>${items.map(([n, h]) => `<span class="sep">/</span>${h ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}`).join("")}</nav>`;
const crumbSchema = (items, file) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "index.html"], ...items].map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: abs(h || file) })) });

const checks = (arr, cls = "") => `<ul class="checks ${cls}">${arr.map((x) => `<li>${I("checkc")}<span>${esc(x)}</span></li>`).join("")}</ul>`;

// ---------- reviews ----------
const stars = (n) => `<span class="stars" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? "on" : ""}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`).join("")}</span>`;
const initials = (n) => n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
function reviewsSection({ soft = true, title = "What families tell us" } = {}) {
  const list = C.testimonials;
  if (!list.length) return `<section class="section ${soft ? "soft" : ""}"><div class="container"><div class="review-empty">
<div><p class="hand" style="margin:0 0 4px">Studied with us, or helped your child through admissions with us?</p><h2>Your story could help another family decide.</h2><p class="lead">Tell us how it went, honestly. With your permission we'll share it here so other parents know what to expect.</p></div>
<div class="btn-row"><a class="btn btn-blue" href="feedback.html">Share your experience</a>${C.googleReviewsUrl ? `<a class="btn btn-ghost" href="${esc(C.googleReviewsUrl)}" target="_blank" rel="noopener">Review us on Google</a>` : ""}</div></div></div></section>`;
  return `<section class="section ${soft ? "soft" : ""}"><div class="container"><div class="section-head"><h2>${esc(title)}</h2><p class="lead">Shared with permission by students and parents we've worked with.</p></div>
<div class="reviews">${list.map((t) => `<figure class="review">${stars(t.rating || 5)}<blockquote>${esc(t.text)}</blockquote>
<figcaption><span class="avatar">${esc(initials(t.name))}</span><span><b>${esc(t.name)}</b>${t.role ? ` · ${esc(t.role)}` : ""}<small>${[t.course, t.college, t.city, t.year].filter(Boolean).map(esc).join(" · ")}</small></span></figcaption></figure>`).join("")}</div>
<div class="btn-row mt-2">${C.googleReviewsUrl ? `<a class="btn btn-ghost" href="${esc(C.googleReviewsUrl)}" target="_blank" rel="noopener">Read all reviews on Google</a>` : ""}<a class="btn btn-ghost" href="feedback.html">Share your experience</a></div></div></section>`;
}

// ---------- layout ----------
const orgSchema = {
  "@context": "https://schema.org", "@type": ["EducationalOrganization", "LocalBusiness"], "@id": `${C.domain}/#org`, name: C.brand, url: C.domain,
  logo: `${C.domain}/assets/img/logo-512.png`, image: `${C.domain}/assets/img/og-image.png`, priceRange: "Free first consultation",
  ...(C.openingHours ? { openingHours: C.openingHours } : {}),
  description: "Edumentor360 is an education consultancy offering career counselling and college admission mentorship for students after Class 10 and Class 12, covering engineering, medical (MBBS, PG), management, law and design admissions in India.",
  telephone: C.phoneRaw, ...(C.email ? { email: C.email } : {}), address: { "@type": "PostalAddress", ...(C.address ? { streetAddress: C.address } : {}), addressLocality: C.city, addressCountry: "IN" },
  areaServed: "IN", sameAs: Object.values(C.social).filter(Boolean), ...(C.foundedYear ? { foundingDate: C.foundedYear } : {}),
};

function header(lp) {
  if (lp) return `<header class="header lp-header"><div class="container"><a class="logo" href="index.html"><span class="logo-mark">${I("cap")}</span><span>${esc(C.brand)}<small>Admission Mentors</small></span></a><a class="btn btn-blue btn-sm" href="${tel}">${I("phone")} <span class="lp-num">${esc(C.phone)}</span><span class="lp-call">Call</span></a></div></header>`;
  const streamLinks = Object.values(streams).map((s) => `<a href="${s.slug}.html"><span class="dd-ic" style="background:${s.color}">${I(s.icon)}</span><span>${esc(s.name)}<small>${esc(s.full)}</small></span></a>`).join("");
  const popular = ["engineering", "mbbs", "md-ms", "bba", "mba", "law", "design"].map((k) => courses[k]).map((c) => `<a href="${c.slug}.html"><span class="dd-ic" style="background:${c.color}">${I(c.icon)}</span><span>${esc(c.name)}<small>${esc(c.full)}</small></span></a>`).join("");
  return `<div class="topbar"><div class="container"><div class="tb-items"><span>${I("phone")} <a href="${tel}">${esc(C.phone)}</a></span>${C.email ? `<span class="tb-hide">${I("mail")} ${mailLink}</span>` : ""}<span class="tb-hide">${I("clock")} ${esc(C.hours)}</span></div><span class="tb-hide">Counselling rounds move fast. One missed date can cost a seat. <a href="#" data-open-lead><b>Get the dates</b></a></span></div></div>
<header class="header"><div class="container">
<a class="logo" href="index.html" aria-label="${esc(C.brand)} home"><span class="logo-mark">${I("cap")}</span><span>${esc(C.brand)}<small>Admission Mentors</small></span></a>
<nav class="nav" aria-label="Main">
  <a href="after-10th.html">After 10th</a><a href="after-12th.html">After 12th</a>
  <div class="dd"><button aria-haspopup="true">Streams ${I("chevron")}</button><div class="dd-menu">${streamLinks}</div></div>
  <div class="dd"><button aria-haspopup="true">Courses ${I("chevron")}</button><div class="dd-menu">${popular}<a href="after-12th.html"><span class="dd-ic" style="background:#334155">${I("search")}</span><span>All courses<small>Every option after 12th</small></span></a></div></div>
  <a href="exams.html">Exams</a><a href="colleges.html">Colleges</a><a href="updates.html">News</a><a class="nav-opt" href="about.html">About</a><a class="nav-opt" href="contact.html">Contact</a>
  <button class="btn btn-primary btn-sm header-cta" data-open-lead>Free Counselling</button>
</nav>
<button class="menu-btn" aria-label="Open menu" aria-expanded="false">${I("menu")}</button>
</div></header>`;
}

function footer(lp) {
  const disc = `<p class="disclaimer">${esc(C.brand)} is an independent education counselling and admission guidance service. We are not affiliated with, and do not represent, any university, college or examination body unless stated. College names, logos and trademarks belong to their owners. Admissions are subject to each institution's eligibility rules and to government and regulatory norms (including NEET for medical seats). We never promise guaranteed seats. Fees are paid directly to the institution against an official receipt. Course, exam and college information is for guidance; always confirm the latest details on the official websites.</p>`;
  if (lp) return `<footer class="footer"><div class="container"><div class="foot-bottom" style="margin-top:0;border:0;padding:0"><span>© <span data-year>${YEAR}</span> ${esc(C.brand)} · ${esc(ADDRESS)}</span><span><a href="privacy-policy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="contact.html">Contact</a></span></div>${disc}</div></footer>`;
  const soc = Object.entries(C.social).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join(" · ");
  return `<footer class="footer"><div class="container"><div class="foot-grid">
<div><a class="logo" href="index.html"><span class="logo-mark">${I("cap")}</span><span>${esc(C.brand)}</span></a><p class="mt-1">${esc(C.tagline)}. Honest career counselling and admission guidance for students and parents.</p>
<ul><li>${I("pin")} ${esc(ADDRESS)}</li><li><a href="${tel}">${esc(C.phone)}</a></li>${C.email ? `<li>${mailLink}</li>` : ""}<li>${esc(C.hours)}</li></ul>${soc ? `<p class="mt-1">${soc}</p>` : ""}</div>
<div><h4>Streams</h4><ul><li><a href="after-10th.html">After 10th</a></li><li><a href="after-12th.html">After 12th</a></li>${Object.values(streams).map((s) => `<li><a href="${s.slug}.html">${esc(s.name)}</a></li>`).join("")}</ul></div>
<div><h4>Popular Courses</h4><ul>${["engineering", "mbbs", "md-ms", "bds", "bba", "mba", "law", "design"].map((k) => `<li><a href="${k}.html">${esc(courses[k].name)}</a></li>`).join("")}</ul></div>
<div><h4>Company</h4><ul><li><a href="about.html">About Edumentor360</a></li><li><a href="colleges.html">Colleges</a></li><li><a href="exams.html">Entrance Exams</a></li><li><a href="updates.html">News &amp; Updates</a></li><li><a href="contact.html">Contact Us</a></li><li><a href="feedback.html">Share Feedback</a></li><li><a href="privacy-policy.html">Privacy Policy</a></li><li><a href="terms.html">Terms &amp; Disclaimer</a></li></ul></div>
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

function page(file, { title, description: description0, body, schema = [], lp = false, noindex = false, noPopup = false, course = "", ogType = "website" }) {
  let description = description0;
  // Google shows ~60 title chars and ~158 description chars: try each title variant until one fits.
  const variants = (Array.isArray(title) ? title : [title]).map((t) => (t.includes(C.brand) ? t : `${t} | ${C.brand}`));
  const fullTitle = variants.find((t) => t.length <= 62) || variants[variants.length - 1];
  if (description.length > 158) description = description.slice(0, 155).replace(/[\s,;:–-]+\S*$/, "") + "…";
  const modal = `<div class="modal" id="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lm-title" aria-hidden="true"><div class="modal-box">
<button class="modal-close" aria-label="Close">${I("x")}</button>
<div class="modal-side"><p class="hand" style="color:#fcd34d;font-size:1.5rem;margin:0">Not sure where to start?</p><h3 id="lm-title">Tell us a little about the student.</h3><p>A mentor will call, listen first, and then tell you plainly which courses and colleges are realistic.</p>
${checks(["A shortlist that fits the marks and the budget", "Which exams and counselling rounds matter", "How management quota works, legally", "Fees paid to the college, never to us"])}
<p class="mt-2" style="font-size:.9rem">Prefer to talk now? <a style="color:#fbbf24;font-weight:700" href="${tel}">${esc(C.phone)}</a></p></div>
<div class="modal-main">${leadForm("popup-form", { title: "Request a call back", sub: "Four quick fields. We don't send promotional messages.", course })}</div></div></div>`;
  const html = `<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(file)}">
<meta name="robots" content="${noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}">
<meta name="theme-color" content="#0b1f3a">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${esc(C.brand)}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${abs(file)}"><meta property="og:image" content="${C.domain}/assets/img/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
${C.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(C.googleSiteVerification)}">` : ""}
<link rel="icon" href="${favicon}"><link rel="apple-touch-icon" href="assets/img/logo-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&family=Work+Sans:wght@400;500;600;700&family=Caveat:wght@600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
${[orgSchema, { "@context": "https://schema.org", "@type": "WebPage", url: abs(file), name: fullTitle, description, dateModified: TODAY, inLanguage: "en-IN", publisher: { "@id": `${C.domain}/#org` } }, ...schema].filter(Boolean).map(ld).join("\n")}
${tracking()}
<script>window.EDU=${JSON.stringify({ sheetUrl: C.sheetUrl, adsId: C.googleAdsId, adsLabel: C.googleAdsLeadLabel, thankYou: "thank-you.html", popupDelay: 15 })}</script>
</head>
<body${noPopup ? " data-no-popup" : ""}>
<a class="sr-only" href="#main">Skip to content</a>
${header(lp)}
<!--ANNOUNCE-->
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
<p class="updated">Updated ${UPDATED} · Reviewed by the ${esc(C.brand)} admissions team</p>
${facts.length ? `<div class="facts">${facts.map(([k, v]) => `<div class="fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join("")}</div>` : ""}
</div></section>`;

// ===== HOME =====
function buildHome() {
  const stages = [
    ["after-10th.html", "Just finished Class 10", "Which stream: PCM, PCB, Commerce, Arts or a diploma?"],
    ["after-12th.html", "In Class 12 or just done", "Which course, which exams, which college?"],
    ["md-ms.html", "Finished MBBS", "NEET-PG counselling and MD / MS seats"],
    ["mba.html", "A graduate", "MBA / PGDM in a good B-school"],
  ].map(([h, t, d]) => `<a class="path" href="${h}"><span><b>${t}</b><small>${d}</small></span>${I("arrow")}</a>`).join("");
  const streamCards = after10.map((s) => `<a class="scard" style="--c:${s.color}" href="${s.link}"><span class="scode">${esc(s.slug === "arts" ? "Arts" : s.slug === "commerce" ? "Com" : s.slug.toUpperCase())}</span><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p></a>`).join("");
  const steps = [
    ["A call, not a sales pitch", "We listen first: what the student enjoys, the marks, the worries, the budget. Parents are welcome on the call, and usually have the best questions."],
    ["An honest picture", "We tell you which colleges are realistic, which are a stretch, and which aren't worth the fees. Even when that isn't what you hoped to hear."],
    ["A plan for exams and counselling", "Which entrance exams to write, which counselling rounds matter, which documents to keep ready, and the dates you can't miss."],
    ["Forms, quotas and fees", "We help with applications, choice filling and management quota paperwork. College fees go straight to the college, against an official receipt."],
    ["Until joining day", "Hostel, documents, the first-week questions. We stay a phone call away until the student has settled in."],
  ].map(([t, d], i) => `<li><span class="tl-n">${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join("");
  const wont = [
    ["Promise a \"guaranteed seat\"", "Nobody honest can. Admissions depend on eligibility, rules and seat availability."],
    ["Ask you to pay college fees to us", "Fees are paid to the college, and you get the college's receipt."],
    ["Push a college because it suits us", "If a cheaper or closer college fits better, we'll say so."],
    ["Suggest MBBS without NEET", "Every MBBS and BDS seat in India needs a NEET qualifying score. Anyone saying otherwise is not being straight with you."],
    ["Pass your number around", "Your details stay with us and are used only to help you with admissions."],
  ].map(([t, d]) => `<li><b>${t}.</b> ${d}</li>`).join("");
  const popular = [["engineering", "Students who like maths, machines or coding"], ["mbbs", "Students set on becoming doctors, ready for long study years"], ["bds", "A respected medical career with your own clinic in reach"], ["md-ms", "MBBS graduates choosing a specialisation"], ["bba", "Future managers, marketers and business owners"], ["bcom", "Accounts, finance, and students doing CA alongside"], ["mba", "Graduates moving into management roles"], ["law", "Readers, debaters and future advocates"], ["design", "Creative students: UX, fashion, product design"]]
    .map(([k, who]) => { const c = courses[k]; return `<a class="crow" href="${c.slug}.html"><b>${esc(c.name)}</b><span>${esc(who)}</span><span class="dur">${esc(c.duration.split("(")[0].trim())}</span>${I("arrow")}</a>`; }).join("");
  const faqs = [
    ["My child got a low rank. Is a good college still possible?", "Often, yes. Besides the main counselling round there are other entrance exams, later rounds, private and deemed universities, and management quota seats. We look at the actual score and budget and tell you honestly what's realistic."],
    ["Is management quota admission legal?", "Yes. Private colleges have management and NRI quota seats under state and regulatory rules. For MBBS, BDS and MD/MS these seats are still filled only through official counselling, and need a NEET qualifying score. We'll explain how it works for the college you have in mind."],
    ["Do we have to pay for the first session?", "No. The first counselling call is free, for both students and parents."],
    ["Do we pay the college fees to Edumentor360?", "No. College fees are always paid directly to the college, and you get the college's official receipt."],
    ["Which courses do you help with?", "Engineering, MBBS, BDS, AYUSH, PG medical (MD/MS), nursing, pharmacy, allied health, BBA, B.Com, MBA, law, design and architecture, plus stream selection after Class 10."],
    ["We're not in the same city. Can you still help?", "Yes. Most of our counselling happens over phone, WhatsApp and video calls."],
  ];
  const photo = C.photos && C.photos.hero;
  const cities = [...new Set(colleges.map((c) => c.city.replace(/\s*\(.*\)/, "").split(",").pop().trim()))];
  const body = `
<section class="hero"><div class="container hero-grid">
<div><p class="kicker">Planning <span class="rotator" data-words="engineering|MBBS|MD / MS|BDS|MBA|BBA|law|design">engineering</span> admission for ${ac}?</p>
<h1>Choosing a college is a big decision. <span class="hl">You don't have to make it alone.</span></h1>
<p class="lead">Edumentor360's mentors sit with students and parents, look honestly at the marks, the ranks and the budget, and help you choose a course and a college that actually fits. Engineering, medical, management, law, design: after Class 10 or after Class 12. Based in ${esc(C.city)}, helping families from all over India.</p>
<div class="btn-row"><button class="btn btn-primary" data-open-lead>Request a call back</button><a class="btn btn-ghost" href="${tel}">${I("phone")} ${esc(C.phone)}</a></div>
<p class="hero-small">The first call is free. Parents welcome.</p>
</div>
<div class="hero-visual">
${photo ? `<figure class="hero-photo"><img src="${esc(photo)}" alt="Edumentor360 mentors with a student" width="560" height="640"></figure>` : `<div class="orbit-wrap"><canvas id="orbit" data-cities="${esc(cities.join("|"))}" aria-hidden="true"></canvas>
<p class="orbit-cap"><span class="live-dot"></span> ${colleges.length} recommended colleges in ${cities.length} cities</p></div>`}
<div class="note-card mini" aria-label="What to keep ready for the first call">
<p class="hand big">Keep these handy for the first call:</p>
<ul class="ticks"><li>Class 10 / 12 marks</li><li>Entrance scores (JEE, NEET, CET…)</li><li>A rough yearly budget</li></ul>
<p class="hand">Don't have all of it? Call anyway.</p></div>
</div>
</div></section>

<section class="hooks-strip"><div class="container hooks">
<a class="hook" href="comedk-colleges.html"><b>Low JEE or CET rank?</b><span>See the top COMEDK colleges and the routes still open to you.</span></a>
<a class="hook" href="mbbs.html"><b>NEET score below the government cut-off?</b><span>Deemed, private and later-round seats exist. All need a NEET qualifying score.</span></a>
<a class="hook" href="after-10th.html"><b>Confused after Class 10?</b><span>Pick a stream that keeps the right doors open for later.</span></a>
<a class="hook" href="mba.html"><b>No top CAT percentile?</b><span>Good B-schools also admit through NMAT, SNAP, CMAT and their own process.</span></a>
</div></section>

<section class="section tight"><div class="container"><h2 class="h-sm">Where are you right now?</h2><div class="paths">${stages}</div></div></section>

<section class="section soft"><div class="container split">
<div class="split-l"><h2>What happens after you call us</h2><p class="lead">No forms to fill first. No pressure to sign up. Here's how it usually goes.</p><p class="hand mt-2">Parents: you're welcome on every call.</p></div>
<ol class="timeline">${steps}</ol></div></section>

${collegeBand("engineering", { title: "Engineering colleges we often recommend" })}

<section class="section"><div class="container"><div class="section-head"><h2>Which stream after Class 10?</h2><p class="lead">The stream decides which doors stay open after Class 12. Here's what each one leads to.</p></div>
<div class="scards">${streamCards}<a class="scard" style="--c:#475569" href="after-10th.html"><span class="scode">Dip</span><h3>Diploma, ITI &amp; skills</h3><p>Hands-on routes that lead to jobs early, or to B.Tech through lateral entry.</p></a></div></div></section>

<section class="section soft"><div class="container split">
<div class="split-l"><h2>Things we won't do</h2><p class="lead">Admissions involve a lot of money and a lot of emotion. You should know exactly where we stand.</p></div>
<div><ul class="wont">${wont}</ul>
<div class="team-note"><p>${esc(C.teamNote)}</p><p class="hand sign">${esc(C.teamSignoff)}</p></div></div></div></section>

<!--LATEST-->
<section class="section"><div class="container"><div class="section-head"><h2>Courses parents ask us about most</h2></div>
<div class="crows">${popular}</div><p class="mt-2"><a href="after-12th.html">See every course after 12th →</a></p></div></section>

${daBanner()}
${collegeBand("medical", { title: "Medical colleges for MBBS and MD / MS", reverse: true })}

<section class="section"><div class="container"><div class="section-head"><h2>The exams that matter after 12th</h2><p class="lead">Each exam opens a different set of colleges. Tap one to see who can write it, when, and which colleges accept it.</p></div>
${examChips(["jee-main", "neet-ug", "kcet", "comedk", "mht-cet", "bitsat", "cuet", "clat", "neet-pg", "cat", "nata", "ipmat"])}
<p class="mt-2"><a href="exams.html">All entrance exams →</a></p></div></section>

${reviewsSection()}
${faqBlock(faqs, "Questions parents ask us")}
${ctaBand()}`;
  page("index.html", {
    title: [`College Admission Consultant in ${C.city}`, `Admission Consultant in ${C.city}`],
    description: `${C.brand} is a college admission consultant in ${C.city}: engineering (COMEDK, KCET, management quota), MBBS & NEET counselling, MBA and career guidance after 10th & 12th.`,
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
  page("after-10th.html", { title: ["Career Options After 10th: Which Stream to Choose", "Career Options After 10th"], description: "Confused after Class 10? Compare PCM, PCB, PCMB, Commerce, Arts, Diploma & ITI: subjects, careers, courses after 12th and top colleges. Free counselling by Edumentor360.", body, schema: [faqSchema(faqs), crumbSchema([["After 10th"]], "after-10th.html")], course: COURSE_OPTIONS[12] });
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
  page("after-12th.html", { title: ["Courses After 12th: Full List with Careers & Colleges", "Courses After 12th: Full List"], description: "Complete list of courses after 12th: engineering, MBBS, BDS, pharmacy, BBA, B.Com, CA, law, design and more, with exams, career paths and top colleges. Free admission guidance.", body, schema: [faqSchema(faqs), crumbSchema([["After 12th"]], "after-12th.html")] });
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
  page(`${s.slug}.html`, { title: [`Courses After 12th ${s.name}: Careers, Exams & Colleges`, `Courses After 12th ${s.name} & Careers`, `${s.name} Stream Guide`], description: `What to study after 12th ${s.name}: every course, entrance exam, career path and top college, explained simply for students and parents. Free counselling.`, body, schema: [faqSchema(s.faqs), crumbSchema([["After 10th", "after-10th.html"], [s.name]], `${s.slug}.html`)], course: courseOption[s.slug] });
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
${c.slug === "engineering" ? `<section class="section" style="padding-bottom:0"><div class="container"><a class="hook-card" href="comedk-colleges.html"><b>Top COMEDK colleges ${YEAR + 1}, ranked by NIRF</b><span>RVCE, BMSCE, MS Ramaiah and more, with COMEDK codes, NAAC grades and branches →</span></a></div></section>` : ""}
${daBanner(courseOption[c.slug] || "", medical)}
${faqBlock(c.faqs, `${c.name} – frequently asked questions`)}
${group ? collegeBand(group, { title: `Still deciding? Explore these ${groupLabel[group].toLowerCase()} colleges` }) : ""}
${ctaBand(courseOption[c.slug] || "")}`;
  const schema = [faqSchema(c.faqs), crumbSchema([[stream.name, `${stream.slug}.html`], [c.name]], `${c.slug}.html`),
    { "@context": "https://schema.org", "@type": "Course", name: `${c.name} (${c.full})`, description: c.about[0], provider: { "@id": `${C.domain}/#org` }, educationalCredentialAwarded: c.full,
      ...(relCols.length ? { hasCourseInstance: relCols.slice(0, 3).map((x) => ({ "@type": "CourseInstance", courseMode: "onsite", location: `${x.name}, ${x.city}` })) } : {}) }];
  page(`${c.slug}.html`, { title: [`${c.name} Admission ${YEAR + 1}: Exams, Careers & Colleges`, `${c.name} Admission ${YEAR + 1}: Exams & Colleges`, `${c.name} Admission ${YEAR + 1}`, `${c.name} Course Guide`], description: `${c.name} (${c.full}) after 12th: eligibility, entrance exams, careers, salary and the best colleges for ${ac}. Free admission guidance for students and parents.`, body, schema, course: courseOption[c.slug] || "" });
}

// ===== ENGINEERING BRANCH PAGES =====
function buildBranch(b) {
  const others = Object.values(branches).filter((x) => x.slug !== b.slug);
  const faqs = [
    [`Is ${b.short} a good branch?`, `${b.scope} ${b.bestFor}`],
    [`Which colleges are best for ${b.short}?`, `Reputed colleges such as ${byGroup("engineering").slice(0, 5).map((c) => c.short).join(", ")} offer ${b.short} or closely related programmes. Branch availability and cut-offs change each year. Contact Edumentor360 for an updated, personalised list.`],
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
  page(`engineering-${b.slug}.html`, { title: [`B.Tech ${b.short}: Subjects, Scope, Salary & Colleges`, `B.Tech ${b.short}: Scope, Salary & Colleges`, `B.Tech ${b.short} Guide`], description: `Everything about ${b.name} (${b.short}) engineering: subjects, career paths, recruiters, future scope and the best colleges. Free admission counselling by ${C.brand}.`, body, schema: [faqSchema(faqs), crumbSchema([["PCM", "pcm.html"], ["Engineering", "engineering.html"], [b.short]], `engineering-${b.slug}.html`)], course: COURSE_OPTIONS[0] });
}

// ===== COLLEGE PAGES =====
function buildCollege(c) {
  const course = c.group === "medical" ? "MBBS" : c.group === "engineering" ? COURSE_OPTIONS[0] : COURSE_OPTIONS[7];
  const faqs = [
    [`How can I get admission to ${c.name}?`, `Admission routes include: ${c.routes.join("; ")}. Exact rules, cut-offs and seat availability change every year. Edumentor360 helps you understand the eligible route for your profile.`],
    [`Which entrance exams does ${c.short} accept?`, `${c.short} admissions use ${c.exams.map((e) => exams[e].name).join(", ")} as applicable for the programme.`],
    [`What is the fee at ${c.short}?`, `Fees depend on the programme, quota and year, and are revised by the institution or the fee regulatory authority. Request the latest fee structure from our counsellor; all fees are paid directly to the institution.`],
    [`Where is ${c.name} located?`, `${c.name} is located at ${c.address || `${c.city}, ${c.state}`}.`],
    ...(c.comedkCode ? [[`What is the COMEDK college code of ${c.short}?`, `The COMEDK UGET college code for ${c.name} is ${c.comedkCode}. You need it while filling choices during COMEDK counselling.`]] : []),
    ...(c.notComedk ? [[`Does ${c.short} accept COMEDK or KCET?`, c.note]] : []),
    ...(c.nirf ? [[`What is the NIRF ranking of ${c.short}?`, `${c.name}: ${c.nirf} (engineering category).`]] : []),
  ];
  const related = byGroup(c.group).filter((x) => x.slug !== c.slug);
  const body = `<section class="page-hero"><div class="container">${crumbs([["Colleges", "colleges.html"], [groupLabel[c.group], `colleges.html#${c.group}`], [c.short]])}
<div class="ph-grid"><div><span class="eyebrow gold">${I("building")} ${esc(groupLabel[c.group])} college · ${esc(c.city)}</span><h1>${esc(c.name)}, ${esc(c.city)}: Courses, Admission ${ac} &amp; Highlights</h1><p class="lead">${esc(c.about.split(". ")[0])}.</p>
<div class="btn-row mt-2"><button class="btn btn-primary" data-open-lead data-course="${esc(course)}">Get fees &amp; admission details</button><a class="btn btn-white" href="${tel}">${I("phone")} Call counsellor</a></div></div>
${c.image ? `<figure class="cphoto grp-${c.group}"><span class="cphoto-mono">${esc(mono(c))}</span><img src="${esc(c.image.url)}" alt="${esc(c.name)} campus" loading="eager" onerror="this.nextElementSibling.remove();this.remove()"><figcaption>Photo: ${esc(c.image.credit)}, <a href="${esc(c.image.page)}" target="_blank" rel="noopener nofollow">${esc(c.image.license)}</a>, via Wikimedia Commons</figcaption></figure>` : `<div style="display:flex;justify-content:flex-end"><span class="ph-badge grp-${c.group}" style="width:120px;height:120px;font-size:1.5rem;font-weight:800">${esc(mono(c))}</span></div>`}</div>
<div class="facts"><div class="fact"><small>Location</small><b>${esc(c.city)}, ${esc(c.state)}</b></div><div class="fact"><small>Established</small><b>${esc(c.est)}</b></div><div class="fact"><small>Type</small><b>${esc(c.type)}</b></div><div class="fact"><small>Affiliation</small><b>${esc(c.affiliation)}</b></div></div>
</div></section>
<section class="section"><div class="container with-aside"><div class="prose">
<h2>About ${esc(c.name)}</h2><p>${esc(c.about)}</p>
${c.note ? `<div class="note blue">${I("info")}<span>${esc(c.note)}</span></div>` : ""}
${c.nirf || c.naac || c.address ? `<h2>${esc(c.short)} at a glance</h2><div class="table-wrap"><table class="glance"><tbody>${[
  ["Established", c.est], ["Address", c.address || `${c.city}, ${c.state}`], ["Type", c.type], ["Affiliation", c.affiliation],
  ["NIRF ranking", c.nirf], ["NAAC grade", c.naac ? `${c.naac} (as stated by the institute)` : ""],
  ["COMEDK", c.notComedk ? "Not in COMEDK (admission through NUCAT)" : c.comedkCode ? `Yes, college code ${c.comedkCode}` : (c.routes || []).some((r) => /COMEDK/.test(r)) ? "Yes" : ""],
  ["Hostel", c.hostel],
].filter(([, v]) => v).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div>` : ""}
<h2>Why students choose ${esc(c.short)}</h2>${checks(c.highlights)}
<h2>${c.group === "engineering" ? `B.E. / B.Tech branches at ${esc(c.short)}` : "Courses offered"}</h2>${c.sources ? checks(c.courses, "cols-2") : `<div>${c.courses.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>`}
<h2>Admission routes ${ac}</h2>${checks(c.routes)}
<h3 class="mt-2">Entrance exams accepted</h3>${examChips(c.exams)}
<h2>Approvals &amp; accreditation</h2>${checks(c.approvals)}
<h2>Fees, cut-offs &amp; seat availability</h2>
<div class="note">${I("rupee")}<span>Fees and cut-offs change every year and differ by quota (government, COMEDK/MCC, management and NRI). <b>Request the latest ${ac} fee structure and seat status</b> from our counsellor. All fees are paid directly to the college against an official receipt.</span></div>
<div class="btn-row mt-2"><button class="btn btn-blue" data-open-lead data-course="${esc(course)}">Request latest fees</button><a class="btn btn-ghost" href="${esc(c.site)}" target="_blank" rel="noopener nofollow">Official website ↗</a></div>
${c.sources ? `<h2>Sources</h2><ul class="sources">${c.sources.map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener nofollow">${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70))}</a></li>`).join("")}</ul>` : ""}
<p class="mt-2" style="font-size:.85rem;color:var(--muted)">Updated ${UPDATED}. Information is compiled from the institution's public sources for guidance only. Please verify current details on the official website. ${esc(C.brand)} is not the official representative of ${esc(c.name)}.</p>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `Admission help for ${c.short}`, sub: "Check eligibility, routes, fees & documents. Free.", course })}</div></aside></div></section>
${daBanner(course, c.group === "medical")}
${faqBlock(faqs, `${c.short} – FAQs`)}
<section class="college-band"><div class="container"><div class="band-head"><h2>Similar colleges you may like</h2></div></div><div class="marquee" style="--dur:${related.length * 7}s"><div class="marquee-track">${related.map(collegeCard).join("")}<div style="display:contents" aria-hidden="true">${related.map(collegeCard).join("").replace(/<a /g, '<a tabindex="-1" ')}</div></div></div></section>
${ctaBand(course)}`;
  const schema = [faqSchema(faqs), crumbSchema([["Colleges", "colleges.html"], [c.short]], `college-${c.slug}.html`),
    { "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: c.name, alternateName: c.short, url: c.site, foundingDate: c.est.slice(0, 4), address: { "@type": "PostalAddress", ...(c.address ? { streetAddress: c.address } : {}), addressLocality: c.city, addressRegion: c.state, addressCountry: "IN" }, ...(c.image ? { image: c.image.url } : {}), sameAs: [c.site] }];
  page(`college-${c.slug}.html`, { title: [`${c.short} ${c.city.replace(/\s*\(.*\)/, "").split(",").pop().trim()} Admission ${ac}: Courses & Fees`, `${c.short} ${c.city.replace(/\s*\(.*\)/, "").split(",").pop().trim()} Admission ${ac}`, `${c.short} Admission ${ac}`], description: `${c.name}, ${c.city}${c.nirf ? ` (${c.nirf.split(" (")[0]})` : ""}: branches, admission routes, ${c.comedkCode ? `COMEDK code ${c.comedkCode.split(" ")[0]}, ` : ""}approvals and highlights. Get the latest fees & admission help from ${C.brand}.`, body, schema, course });
}

function buildCollegesIndex() {
  const body = `${pageHero({ crumbItems: [["Colleges"]], eyebrow: `${I("building")} College directory`, h1: "Top Colleges We Recommend: Engineering, Medical &amp; Management", lead: "Hand-picked, reputed institutions across India. Tap a college for its courses, admission routes, approvals and highlights.", icon: "building", color: "#1d4ed8" })}
${["engineering", "medical", "management"].map((g, i) => `<section class="section ${i % 2 ? "soft" : ""}" id="${g}"><div class="container"><div class="section-head"><span class="eyebrow">${I(g === "medical" ? "stethoscope" : g === "engineering" ? "cpu" : "briefcase")} ${groupLabel[g]}</span><h2>Top ${groupLabel[g]} Colleges</h2></div>
<div class="grid g3" style="justify-items:stretch">${byGroup(g).map((c) => collegeCard(c).replace('class="ccard"', 'class="ccard" style="width:auto"')).join("")}</div></div></section>`).join("")}
${daBanner()}${ctaBand()}`;
  page("colleges.html", { title: ["Top Engineering, MBBS & Management Colleges", "Top Colleges for Admission"], description: "Explore top engineering, medical and management colleges recommended by Edumentor360: courses, admission routes, entrance exams and highlights. Free admission counselling.", body, schema: [crumbSchema([["Colleges"]], "colleges.html"), { "@context": "https://schema.org", "@type": "ItemList", itemListElement: colleges.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`college-${c.slug}.html`), name: c.name })) }] });
}

// ===== TOP COMEDK COLLEGES =====
function buildComedk() {
  const list = colleges.filter((c) => c.nirfRank && !c.notComedk && (c.routes || []).some((r) => /COMEDK/.test(r))).sort((a, b) => a.nirfRank - b.nirfRank);
  const rows = list.map((c, i) => `<tr><td>${i + 1}</td><td><a href="college-${c.slug}.html"><b>${esc(c.name)}</b></a><br><small>${esc(c.city)} · Est. ${esc(c.est)}</small></td><td>${esc(c.nirf.replace("NIRF 2025: ", "").split(" (")[0])}</td><td>${esc(c.comedkCode ? c.comedkCode.split(" (")[0] : "Yes")}</td><td>${esc(c.naac || "–")}</td></tr>`).join("");
  const cards = list.map((c, i) => `<a class="ccard" style="width:auto" href="college-${c.slug}.html">
  <div class="ccard-top grp-engineering">${c.image ? `<img class="ccard-img" src="${esc(c.image.url)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="mono">#${i + 1}</span><span class="city">${I("pin")} ${esc(c.city)}</span></div>
  <div class="ccard-body"><h3>${esc(c.name)}</h3><p>${esc(c.nirf.split(" (")[0])}${c.naac ? ` · NAAC ${esc(c.naac.split(" (")[0])}` : ""}</p><div><span class="tag">COMEDK ${esc(c.comedkCode ? c.comedkCode.split(" (")[0] : "")}</span><span class="tag">KCET</span></div><span class="more">Branches, admission &amp; details ${I("arrow")}</span></div></a>`).join("");
  const faqs = [
    ["Which is the best COMEDK college?", `By NIRF 2025 engineering ranking, ${list[0].name} (${list[0].nirf.replace("NIRF 2025: ", "")}) is the highest-ranked college that admits through COMEDK UGET, followed by ${list.slice(1, 3).map((c) => c.short).join(" and ")}. The right choice also depends on the branch, your rank and the fee you can manage.`],
    ["Is RVCE in COMEDK?", "Yes. R.V. College of Engineering fills part of its B.E. seats through COMEDK UGET, along with KCET and management quota seats."],
    ["Is NMIT still in COMEDK?", "No. From October 2024, Nitte Meenakshi Institute of Technology became part of NITTE (Deemed to be University). Its B.Tech admissions now run through NUCAT, not COMEDK or KCET."],
    ["Is PES University in COMEDK?", "No. PES University admits B.Tech students through KCET counselling, its own PESU quota (based on JEE Main or KCET scores) and management quota."],
    ["What COMEDK rank do I need for CSE in a top college?", "Closing ranks change every year and differ by branch and round. CSE in the top colleges closes far earlier than core branches. Share your rank with us for a realistic, college-by-college list based on the latest official cut-offs."],
    ["Can I get a top COMEDK college through management quota?", "Private colleges in Karnataka have management quota seats with separate fees. We explain how it works for each college, what it costs, and whether it is worth it compared with your COMEDK options."],
  ];
  const body = `${pageHero({ crumbItems: [["Engineering", "engineering.html"], ["Top COMEDK colleges"]], eyebrow: "COMEDK UGET " + (YEAR + 1), h1: `Top COMEDK Colleges ${YEAR + 1}: Ranked by NIRF`, lead: "The private engineering colleges that admit through COMEDK UGET, ranked by the official NIRF 2025 engineering ranking, with COMEDK codes, NAAC grades and branches.", icon: "award", color: "#1d4ed8", course: COURSE_OPTIONS[0] })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>The list at a glance</h2>
<div class="table-wrap"><table><thead><tr><th>#</th><th>College</th><th>NIRF 2025</th><th>COMEDK code</th><th>NAAC</th></tr></thead><tbody>${rows}</tbody></table></div>
<p style="font-size:.88rem;color:var(--muted)">How we ranked: by NIRF 2025 engineering rank or band (NIRF only publishes exact ranks for the top 100; colleges within the same band are listed together). Only colleges that admit through COMEDK UGET are included. Other COMEDK colleges also appear in NIRF's 201–300 band; ask us for options that fit your rank.</p>
<div class="note blue">${I("info")}<span><b>Not on this list, and why:</b> NMIT moved to NITTE Deemed University in 2024 and now admits through NUCAT; PES University admits through KCET and its own PESU quota, not COMEDK. See their pages: <a href="college-nitte-meenakshi-institute-of-technology.html">NMIT</a>, <a href="college-pes-university.html">PES University</a>.</span></div>
<h2>How COMEDK admission works</h2>
<p>COMEDK UGET is one exam for the COMEDK quota seats in private, unaided engineering colleges in Karnataka. It is open to students from every state. After the result, you register for counselling, fill college and branch choices, and seats are allotted round by round based on your rank. The same colleges also fill seats through KCET (for Karnataka students) and management quota.</p>
${journey(["Class 12 (PCM)", "COMEDK UGET exam", "Result & rank", "Choice filling", "Seat allotment rounds", "Report to college"])}
<p><a href="exam-comedk.html">Full COMEDK UGET guide: eligibility, pattern and dates →</a></p>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: "Check your COMEDK options", sub: "Share your rank. We'll show the realistic colleges and branches. Free.", course: COURSE_OPTIONS[0] })}</div></aside></div></section>
<section class="section soft"><div class="container"><div class="section-head"><h2>College-by-college details</h2><p class="lead">Tap a college for its branches, admission routes, address, hostel, accreditation and official sources.</p></div>
<div class="grid g3">${cards}</div></div></section>
${daBanner(COURSE_OPTIONS[0])}
${faqBlock(faqs, "COMEDK colleges: questions parents ask")}
${ctaBand(COURSE_OPTIONS[0])}`;
  page("comedk-colleges.html", { title: [`Top COMEDK Colleges ${YEAR + 1}: NIRF Ranked List`, `Top COMEDK Colleges ${YEAR + 1}`], description: `Top COMEDK colleges for ${ac} ranked by NIRF 2025: RVCE, BMSCE, MSRIT and more, with COMEDK college codes, NAAC grades, branches and admission routes.`, body, course: COURSE_OPTIONS[0],
    schema: [faqSchema(faqs), crumbSchema([["Engineering", "engineering.html"], ["Top COMEDK colleges"]], "comedk-colleges.html"), { "@context": "https://schema.org", "@type": "ItemList", name: `Top COMEDK colleges ${YEAR + 1}`, itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`college-${c.slug}.html`), name: c.name })) }] });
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
    [`What if I get a low score in ${e.name}?`, medical ? `You may still find options through later counselling rounds, deemed university seats and management/NRI quota seats, as long as you meet the NEET qualifying criteria. Talk to Edumentor360 for a realistic plan.` : `A low score is not the end. Other entrance exams, private universities and management quota seats can still lead to a reputed college. Talk to Edumentor360 for options matched to your score.`],
  ];
  const body = `${pageHero({ crumbItems: [["Exams", "exams.html"], [e.name]], eyebrow: `${I("file")} Entrance exam guide`, h1: `${esc(e.name)} ${YEAR + 1}: Eligibility, Pattern, Colleges &amp; Admission`, lead: e.about, icon: "file", color: "#1d4ed8", facts: [["Conducted by", e.body], ["For", e.forCourses], ["Usually held", e.when]], course })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>About ${esc(e.full)}</h2><p>${esc(e.about)}</p>
<div class="table-wrap"><table><tbody>
<tr><th>Full name</th><td>${esc(e.full)}</td></tr><tr><th>Conducting body</th><td>${esc(e.body)}</td></tr><tr><th>Courses</th><td>${esc(e.forCourses)}</td></tr><tr><th>Eligibility</th><td>${esc(e.eligibility)}</td></tr><tr><th>Exam pattern</th><td>${esc(e.pattern)}</td></tr><tr><th>Usual schedule</th><td>${esc(e.when)}</td></tr><tr><th>Official website</th><td><a href="${esc(e.site)}" target="_blank" rel="noopener nofollow">${esc(e.site.replace("https://", ""))} ↗</a></td></tr>
</tbody></table></div>
${leads.length ? `<h2>Courses you can get through ${esc(e.name)}</h2><div class="grid g2">${leads.map((c) => `<a class="card" href="${c.slug}.html"><h3>${esc(c.name)}</h3><p>${esc(c.full)}</p></a>`).join("")}</div>` : ""}
${slug === "comedk" ? `<div class="note blue mt-2">${I("award")}<span><a href="comedk-colleges.html"><b>Top COMEDK colleges ${YEAR + 1}, ranked by NIRF →</b></a></span></div>` : ""}
${accepts.length ? `<h2>Recommended colleges accepting ${esc(e.name)}</h2><div class="grid g2">${accepts.map((c) => `<a class="card" href="college-${c.slug}.html"><h3>${esc(c.name)}</h3><p>${esc(c.city)}, ${esc(c.state)}</p></a>`).join("")}</div>` : ""}
<div class="note blue mt-2">${I("info")}<span>Dates, pattern and eligibility can change each year. Always confirm on the official website. Edumentor360 keeps families updated during counselling.</span></div>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: `${e.name} counselling help`, sub: "Score-wise college list & counselling strategy. Free.", course })}</div></aside></div></section>
${daBanner(course, medical)}
${faqBlock(faqs)}${ctaBand(course)}`;
  page(`exam-${slug}.html`, { title: [`${e.name} ${YEAR + 1}: Eligibility, Pattern, Dates & Colleges`, `${e.name} ${YEAR + 1}: Eligibility, Pattern & Colleges`, `${e.name} ${YEAR + 1}: Eligibility & Colleges`, `${e.name} ${YEAR + 1} Guide`], description: `${e.full} (${e.name}): conducting body, eligibility, pattern, usual dates, courses and colleges accepting ${e.name}. Free counselling for admissions.`, body, schema: [faqSchema(faqs), crumbSchema([["Exams", "exams.html"], [e.name]], `exam-${slug}.html`)], course });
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
  page("exams.html", { title: [`Entrance Exams After 12th ${YEAR + 1}: JEE, NEET, CET & More`, `Entrance Exams After 12th ${YEAR + 1}`], description: "Complete list of entrance exams after 12th for engineering, medical, management, law, design and defence: conducting body, eligibility, dates and colleges.", body, schema: [crumbSchema([["Exams"]], "exams.html")] });
}

// ===== ABOUT / CONTACT / LEGAL / THANK YOU / 404 =====
function buildStatic() {
  page("about.html", { title: `About ${C.brand} – Student Mentorship & Admission Consultancy`, description: `${C.brand} mentors students and parents through career choices and college admissions with honest advice, transparent fees and support until the student settles into college.`, schema: [crumbSchema([["About"]], "about.html")],
    body: `${pageHero({ crumbItems: [["About"]], eyebrow: `${I("users")} About us`, h1: `About ${esc(C.brand)}`, lead: "We mentor students into good colleges and help parents make one of the biggest decisions of their lives with clarity and confidence.", icon: "users", color: "#7c3aed" })}
<section class="section"><div class="container with-aside"><div class="prose">
<h2>Our mission</h2><p>Every year, lakhs of students choose a course or college based on rumours, pressure or incomplete information. ${esc(C.brand)} exists to change that. We give every student a mentor who explains every option in plain language and helps the family choose what truly fits.</p>
<h2>What we do</h2>${checks(["Career counselling after Class 10 and Class 12", "Stream, course and branch selection", "Entrance exam and counselling-round planning (JEE, NEET, CETs, COMEDK, CUET and more)", "College shortlisting by score, location and budget", "Guidance on management quota, NRI quota and direct admission where legitimately available", "Application, documentation, fee payment guidance and settling into college"])}
<h2>Our promise to parents</h2>${checks(["We never promise 'guaranteed' seats", "We explain every fee, and fees are paid directly to the college against an official receipt", "We recommend what fits the student, not what is easiest to sell", "We respect your privacy and never sell your data"])}
<h2>Visit us</h2><p>${I("pin")} ${esc(ADDRESS)}<br>${esc(C.hours)}</p>
</div><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form")}</div></aside></div></section>${ctaBand()}` });

  page("contact.html", { title: `Contact ${C.brand} – Free Admission Counselling`, description: `Call, WhatsApp or visit ${C.brand} for free career counselling and college admission guidance. ${C.phone} · ${C.email}`, schema: [crumbSchema([["Contact"]], "contact.html")],
    body: `${pageHero({ crumbItems: [["Contact"]], eyebrow: `${I("phone")} Contact us`, h1: "Talk to an Admission Mentor", lead: "Call, WhatsApp, email or visit us. The first counselling session is free for students and parents.", icon: "phone", color: "#059669", ctas: false })}
<section class="section"><div class="container with-aside"><div>
<div class="grid g2">
<a class="card" href="${tel}"><span class="ic-tile sm" style="background:#1d4ed8">${I("phone")}</span><h3>Call us</h3><p>${esc(C.phone)}</p></a>
<a class="card" href="${wa()}" target="_blank" rel="noopener"><span class="ic-tile sm" style="background:#16a34a">${I("whatsapp")}</span><h3>WhatsApp</h3><p>Chat with a mentor</p></a>
${C.email ? `<a class="card" href="mailto:${esc(C.email)}"><span class="ic-tile sm" style="background:#7c3aed">${I("mail")}</span><h3>Email</h3><p>${esc(C.email)}</p></a>` : ""}
<div class="card"><span class="ic-tile sm" style="background:#d97706">${I("pin")}</span><h3>Office</h3><p>${esc(ADDRESS)}<br>${esc(C.hours)}</p></div>
</div>
${C.address ? `<div class="mt-2" style="border-radius:16px;overflow:hidden;border:1px solid var(--line)"><iframe title="Office location map" src="https://www.google.com/maps?q=${encodeURIComponent(C.address)}&output=embed" width="100%" height="320" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ""}
</div><aside><div class="lead-card">${leadForm("contact-form", { title: "Send us your details" })}</div></aside></div></section>` });

  const legal = (file, title, html) => page(file, { title, description: `${title} of ${C.brand}.`, body: `<section class="section"><div class="container prose" style="max-width:820px">${crumbs([[title]])}<h1 class="mt-2">${title}</h1>${html}</div></section>` });
  const org = C.legalName || C.brand;
  const go = C.grievanceOfficer || {};
  legal("privacy-policy.html", "Privacy Policy", `<p><b>Last updated:</b> ${new Date().toISOString().slice(0, 10)}</p>
<p>This policy explains what personal data ${esc(org)} ("${esc(C.brand)}", "we") collects through ${esc(C.domain.replace(/^https?:\/\//, ""))}, our advertisements and our lead forms (including Google and Meta/Facebook/Instagram lead forms), why we collect it, and the choices you have. It is written to follow India's Digital Personal Data Protection Act, 2023 (DPDP Act) and the Information Technology Act, 2000 and its rules.</p>
<h2>1. Who we are</h2><p>${esc(org)} provides education counselling and college admission guidance. Address: ${esc(ADDRESS)}. Phone: ${esc(C.phone)}. Email: ${mailLink}.</p>
<h2>2. What we collect</h2><ul>
<li><b>Details you give us:</b> name, mobile number, email (optional), city, the course you're interested in, whether you are a student or parent, and anything you write in a message or feedback form.</li>
<li><b>Ad and visit information:</b> the page you were on, the page you first landed on, the referring website, and campaign tags such as UTM parameters, Google click ID (gclid) and Meta click ID (fbclid).</li>
<li><b>Lead forms on Google and Meta:</b> if you submit a lead form inside a Google or Meta (Facebook/Instagram) ad, that platform shares the details you entered in the form with us.</li>
<li><b>Device and usage data:</b> collected automatically by analytics and advertising tools (see section 5), such as browser type, approximate location, pages viewed and actions taken.</li></ul>
<p>We do not ask for passwords, payment card details, Aadhaar numbers or other sensitive information through this website.</p>
<h2>3. Why we use it</h2><ul>
<li>To call, message (SMS / WhatsApp) or email you about the counselling and admission guidance you asked for.</li>
<li>To prepare course and college options suited to the student.</li>
<li>To understand which pages and advertisements help families find us, and to improve them.</li>
<li>To show our ads to people who visited our website (remarketing), and to measure ad results.</li>
<li>To meet legal obligations.</li></ul>
<p>We process your data on the basis of the consent you give when you submit a form. You can withdraw consent at any time (section 8).</p>
<h2>4. Children's data</h2><p>Many of the students we help are under 18. Under the DPDP Act, data of a person under 18 should be shared by, or with the consent of, a parent or legal guardian. Our forms ask you to confirm that you are 18 or older or a parent/guardian. If you are under 18, please ask your parent or guardian to contact us. We do not use children's data for targeted advertising or behavioural monitoring.</p>
<h2>5. Cookies, pixels and advertising tools</h2><p>Our website may use the following tools, which may place cookies or similar technologies on your device:</p><ul>
<li><b>Google Analytics 4</b> to understand how visitors use the site.</li>
<li><b>Google Ads conversion tracking and remarketing</b> to measure enquiries from our ads and to show our ads to past visitors.</li>
<li><b>Meta Pixel</b> (Facebook / Instagram) to measure enquiries from our ads and to show our ads to past visitors.</li></ul>
<p>These providers process data under their own policies: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a> and <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener">Meta Privacy Policy</a>. You can opt out of personalised ads at <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google Ads Settings</a> and in <a href="https://www.facebook.com/adpreferences" target="_blank" rel="noopener">Meta Ad Preferences</a>, or block cookies in your browser settings.</p>
<h2>6. Who we share it with</h2><p>We do not sell or rent your personal data. We share it only with:</p><ul>
<li>Service providers that help us run our business, such as Google Workspace (where enquiries are stored), website hosting (Netlify), and calling or messaging services. They may only use it to provide services to us.</li>
<li>A college or university, only when you ask us to help you apply there, and only the details needed for that application.</li>
<li>Authorities, when required by law.</li></ul>
<h2>7. How long we keep it</h2><p>We keep enquiry data for up to 24 months after our last contact with you, or less if you ask us to delete it, unless the law requires us to keep it longer. Data is stored in access-controlled systems, and only our team members who need it can see it.</p>
<h2>8. Your rights</h2><p>You can ask us to: see the data we hold about you; correct or update it; delete it; or stop contacting you. You can also withdraw your consent at any time. Write to ${mailLink} or reply "STOP" to any of our WhatsApp messages. We will respond within 30 days.</p>
<h2>9. Grievance officer</h2><p>If you have a concern about how we handle your data, contact our Grievance Officer${go.name ? `, <b>${esc(go.name)}</b>` : ""}, at ${(go.email || C.email) ? `<a href="mailto:${esc(go.email || C.email)}">${esc(go.email || C.email)}</a> or ` : ""}${esc(C.phone)}. If you are not satisfied with our response, you may approach the Data Protection Board of India.</p>
<h2>10. Changes to this policy</h2><p>We may update this policy from time to time. The latest version will always be on this page with its "last updated" date.</p>
<h2>11. Contact</h2><p>${esc(org)}, ${esc(ADDRESS)}. Phone: ${esc(C.phone)}. Email: ${mailLink}.</p>`);
  legal("terms.html", "Terms & Disclaimer", `<h2>Nature of service</h2><p>${esc(C.brand)} provides education counselling and admission guidance. We are not a university, college or examination body, and we are not their official representative unless explicitly stated.</p>
<h2>No guarantee of admission</h2><p>Admission decisions are made solely by institutions and the authorities concerned, under applicable eligibility rules and regulations, including NEET for medical and dental courses. We do not guarantee admission to any course or college.</p>
<h2>Fees</h2><p>Institution fees are paid directly to the institution against an official receipt. Any counselling service fee charged by ${esc(C.brand)} will be communicated in writing before services begin.</p>
<h2>Accuracy of information</h2><p>We take care to keep course, exam and college information accurate, but details change frequently. Always confirm on the official websites before making decisions.</p>
<h2>Trademarks</h2><p>College and exam names are used only to identify them and belong to their respective owners.</p>`);

  page("feedback.html", { title: "Share Your Experience – Feedback", description: `Studied with ${C.brand} or took admission guidance from us? Share your feedback and help other families decide.`, noPopup: true, schema: [crumbSchema([["Feedback"]], "feedback.html")],
    body: `${pageHero({ crumbItems: [["Feedback"]], eyebrow: "Feedback", h1: "How was your experience with us?", lead: "Good or bad, we want to hear it. Your feedback helps us improve, and with your permission it helps other families decide.", ctas: false })}
<section class="section"><div class="container" style="max-width:760px"><div class="lead-card lead-wrap">
<form class="feedback-form form-grid" id="feedback-form" novalidate>
<input type="hidden" name="form_type" value="feedback">
<div class="two"><div class="field"><label for="fb-name">Your name <span class="req">*</span></label><input id="fb-name" name="name" autocomplete="name" required><div class="err">Please enter your name.</div></div>
<div class="field"><label>I am a</label><div class="seg"><label><input type="radio" name="role" value="Student" checked><span>Student</span></label><label><input type="radio" name="role" value="Parent"><span>Parent</span></label></div></div></div>
<div class="two"><div class="field"><label for="fb-course">Course</label><input id="fb-course" name="course" placeholder="e.g. B.E. CSE, MBBS"></div>
<div class="field"><label for="fb-college">College joined</label><input id="fb-college" name="college"></div></div>
<div class="two"><div class="field"><label for="fb-city">Your city</label><input id="fb-city" name="city" autocomplete="address-level2"></div>
<div class="field"><label for="fb-phone">Mobile (not published)</label><input id="fb-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel"><div class="err">Enter a valid 10-digit mobile number, or leave it blank.</div></div></div>
<div class="field"><label>Your rating <span class="req">*</span></label><div class="rate">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="r${n}" name="rating" value="${n}"${n === 5 ? " checked" : ""}><label for="r${n}" title="${n} star${n > 1 ? "s" : ""}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg><span class="sr-only">${n} stars</span></label>`).join("")}</div></div>
<div class="field"><label for="fb-msg">Your feedback <span class="req">*</span></label><textarea id="fb-msg" name="message" rows="5" required placeholder="What went well? What could we have done better?"></textarea><div class="err">Please write a few words.</div></div>
<label class="consent"><input type="checkbox" name="publish" value="Yes"><span>${esc(C.brand)} may publish my first name, rating and feedback on its website and social media.</span></label>
<button class="btn btn-primary" type="submit">Send feedback</button>
</form>
<div class="form-success" role="status"><div class="ok">${I("check")}</div><h3>Thank you for taking the time.</h3><p>We read every response. If you left your number and something needs fixing, we'll call you.</p><a class="btn btn-ghost" href="index.html">Back to home</a></div>
</div></div></section>` });

  page("updates.html", { title: ["Admission News, Updates & Blog", "Admission News & Updates"], description: `Latest admission news, counselling dates, exam updates and guidance articles from the ${C.brand} team for students and parents.`, schema: [crumbSchema([["News & Updates"]], "updates.html")],
    body: `${pageHero({ crumbItems: [["News & Updates"]], eyebrow: "News & updates", h1: "Admission news, dates and guidance", lead: "Counselling dates, exam notices, college updates and practical articles, written by our team for students and parents.", ctas: false })}
<section class="section"><div class="container"><!--UPDATES--><noscript></noscript></div></section>${ctaBand()}` });
  // Template for team posts; the Cloudflare Worker fills in __T__, __D__, __s__ and <!--POST--> from the Google Sheet.
  page("update-__s__.html", { title: "__T__", description: "__D__", noindex: true, ogType: "article",
    body: `<section class="section"><div class="container upost">${crumbs([["News & Updates", "updates.html"], ["__T__"]])}
<p class="umeta mt-2"><span class="utype">__TYPE__</span> · __DATE__ · __AUTHOR__</p><h1>__T__</h1>
<div class="with-aside"><article class="prose"><!--POST--></article><aside class="aside-sticky"><div class="lead-card">${leadForm("aside-form", { title: "Questions about this?", sub: "Ask a mentor. The first call is free." })}</div></aside></div>
<!--MORE--></div></section>` });

  page("thank-you.html", { title: "Thank You – We'll Call You Shortly", description: "Thank you for contacting Edumentor360.", noindex: true, noPopup: true,
    body: `<section class="section"><div class="container center" style="max-width:720px"><div class="form-success" style="display:block"><div class="ok">${I("check")}</div><h1>Thank you! Your request is received.</h1><p class="lead" style="margin:0 auto 24px">An Edumentor360 admission mentor will call you shortly${C.hours ? ` (${esc(C.hours)})` : ""}. Keep your marks card and entrance scores handy.</p>
<div class="btn-row" style="justify-content:center"><a class="btn btn-wa" href="${wa("Hi Edumentor360, I just submitted my details on your website.")}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp us now</a><a class="btn btn-ghost" href="after-12th.html">Explore courses</a></div></div></div></section>
${collegeBand("engineering")}${collegeBand("medical", { reverse: true })}` });

  page("404.html", { title: "Page not found", description: "Page not found.", noindex: true, body: `<section class="section"><div class="container center"><h1>Page not found</h1><p class="lead" style="margin:0 auto 24px">The page you're looking for doesn't exist. Let's get you back on track.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-blue" href="index.html">Go home</a><a class="btn btn-ghost" href="after-12th.html">Courses after 12th</a></div></div></section>` });
}

// ===== AD LANDING PAGES (Google / Meta) =====
function buildLanding({ file, course, h1, lead, group, points, faqs, medical }) {
  const body = `<section class="hero" style="padding-top:36px"><div class="container hero-grid">
<div><span class="eyebrow">${I("award")} Admissions ${ac} · Limited counselling slots</span><h1>${h1}</h1><p class="lead">${esc(lead)}</p>
${checks(points)}
<div class="btn-row mt-2"><a class="btn btn-blue" href="${tel}">${I("phone")} ${esc(C.phone)}</a><a class="btn btn-wa" href="${wa(`Hi Edumentor360, I need ${course} admission guidance.`)}" target="_blank" rel="noopener">${I("whatsapp")} WhatsApp</a></div></div>
<div class="lead-card">${leadForm("lp-form", { title: "Get Free Admission Guidance", sub: "A mentor will call you within a few working hours.", course, cta: "Get My College Options" })}</div>
</div></section>
${collegeBand(group, { title: "Colleges our mentors guide students into" })}
<section class="section"><div class="container"><div class="section-head center"><h2>How Edumentor360 helps</h2></div><div class="process">${["A free call with a mentor", "We look at marks, scores and budget", "You get a realistic shortlist", "We help with counselling and forms", "We stay with you until joining day"].map((t, i) => `<div class="card"><span class="num">${i + 1}</span><h3 class="mt-1">${t}</h3></div>`).join("")}</div>
<div class="note mt-2">${I("shield")}<span>${medical ? "All MBBS/BDS/MD/MS seats in India, including management and NRI quota, require NEET qualification and are allotted through official counselling. We do not sell seats; we guide you through the legitimate process." : "We do not promise guaranteed seats. Admissions follow each college's eligibility and regulatory norms. Fees are paid directly to the college."}</span></div></div></section>
${faqBlock(faqs)}`;
  page(file, { title: h1.replace(/<[^>]+>/g, ""), description: lead, body, lp: true, noindex: true, noPopup: true, course, schema: [faqSchema(faqs)] });
}

// ---------- run ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
fs.cpSync(path.join(__dirname, "assets"), path.join(OUT, "assets"), { recursive: true }); // includes assets/img photos

buildHome(); buildAfter10(); buildAfter12();
Object.values(streams).forEach(buildStream);
Object.values(courses).forEach(buildCourse);
Object.values(branches).forEach(buildBranch);
colleges.forEach(buildCollege); buildCollegesIndex(); buildComedk();
Object.entries(exams).forEach(([k, e]) => buildExam(k, e)); buildExamsIndex();
buildStatic();
buildLanding({ file: "admission-engineering.html", course: COURSE_OPTIONS[0], group: "engineering", h1: `B.Tech Admission ${ac}: Get Into a Reputed Engineering College`, lead: "Low JEE or CET rank? Confused between COMEDK, management quota and university exams? Get a free, personalised college plan from an Edumentor360 mentor.", points: ["CSE, AI & ML, ECE and all branches", "COMEDK, KCET, JEE & management quota guidance", "Top colleges in Bengaluru, Manipal, Vellore, Chennai & more", "Transparent process with fees paid to the college"], faqs: courses.engineering.faqs });
buildLanding({ file: "admission-mbbs.html", course: "MBBS", group: "medical", medical: true, h1: `MBBS Admission ${ac}: NEET Counselling & College Guidance`, lead: "Qualified NEET but unsure about counselling, deemed universities or management quota? Get a free, score-wise MBBS college plan from an Edumentor360 mentor.", points: ["MCC & state counselling strategy", "Private, deemed & management / NRI quota guidance", "Score-wise realistic college list", "100% legal, transparent process"], faqs: courses.mbbs.faqs });
buildLanding({ file: "admission-mba.html", course: COURSE_OPTIONS[8], group: "management", h1: `MBA / BBA Admission ${ac} in Reputed B-Schools`, lead: "Get into a reputed business school even without a top CAT percentile. Free profile evaluation and college shortlist from an Edumentor360 mentor.", points: ["MBA, PGDM, BBA & integrated programmes", "CAT, NMAT, SNAP, CMAT & direct admission routes", "Top universities in Bengaluru, Pune, Mumbai & NCR", "Profile, GD-PI & application guidance"], faqs: courses.mba.faqs });

// sitemap, robots, llms.txt
const today = new Date().toISOString().slice(0, 10);
const prio = (f) => (f === "index.html" ? "1.0" : /^(after-|pcm|pcb|pcmb|commerce|arts|engineering\.html|mbbs|colleges|exams)/.test(f) ? "0.9" : "0.7");
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p !== "404.html").map((p) => `<url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${prio(p)}</priority></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /thank-you\nDisallow: /admission-\n\n# AI search crawlers are welcome\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${C.domain}/sitemap.xml\nSitemap: ${C.domain}/sitemap-updates.xml\n`);
fs.writeFileSync(path.join(OUT, "llms.txt"), `# ${C.brand}\n\n> ${C.brand} is an Indian education consultancy that mentors students after Class 10 and Class 12. It offers career counselling, stream and course selection, entrance exam and counselling planning, college shortlisting, and admission guidance (including management quota and direct admission where legitimately available) for engineering, medical (MBBS, BDS, MD/MS), management, law and design. Contact: ${C.phone}${C.email ? `, ${C.email}` : ""}, ${ADDRESS}.\n\n## Guides\n- [Career options after 10th](${abs("after-10th.html")})\n- [Courses after 12th](${abs("after-12th.html")})\n${Object.values(streams).map((s) => `- [${s.name} stream guide](${abs(s.slug + ".html")})`).join("\n")}\n\n## Courses\n${Object.values(courses).map((c) => `- [${c.name} (${c.full})](${abs(c.slug + ".html")}): ${c.duration}`).join("\n")}\n\n## Engineering branches\n${Object.values(branches).map((b) => `- [${b.name}](${abs("engineering-" + b.slug + ".html")})`).join("\n")}\n\n## Entrance exams\n${Object.entries(exams).map(([k, e]) => `- [${e.name}](${abs("exam-" + k + ".html")}): ${e.forCourses}`).join("\n")}\n\n## Colleges\n${colleges.map((c) => `- [${c.name}, ${c.city}](${abs("college-" + c.slug + ".html")})`).join("\n")}\n`);

// IndexNow (Bing, which also feeds ChatGPT search): key file must be served at /<key>.txt
if (C.indexNowKey) fs.writeFileSync(path.join(OUT, `${C.indexNowKey}.txt`), C.indexNowKey);

// Cloudflare Pages reads security/caching headers from dist/_headers (Netlify uses netlify.toml)
fs.writeFileSync(path.join(OUT, "_headers"), `/*\n  X-Frame-Options: SAMEORIGIN\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n\n/assets/*\n  Cache-Control: public, max-age=604800\n`);

// ---------- self-check: every internal link must resolve ----------
const files = fs.readdirSync(OUT).filter((f) => f.endsWith(".html"));
const broken = [];
for (const f of files) {
  const html = fs.readFileSync(path.join(OUT, f), "utf8");
  for (const m of html.matchAll(/href="([^"#:?]+\.html)(#[^"]*)?"/g)) if (!fs.existsSync(path.join(OUT, m[1]))) broken.push(`${f} -> ${m[1]}`);
}
if (broken.length) { console.error("BROKEN LINKS:\n" + [...new Set(broken)].join("\n")); process.exit(1); }
console.log(`Built ${files.length} pages into dist/ (sitemap: ${pages.length - 1} URLs). All internal links OK.`);
