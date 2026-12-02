// ============================================================
//  EDUMENTOR — SITE CONFIGURATION
//  Edit this file, then run:  node src/build.js
//  Everything marked TODO must be replaced with your real details
//  before you run ads (Google & Meta reject ads that point to
//  pages with placeholder contact details).
// ============================================================

module.exports = {
  brand: "Edumentor",
  tagline: "Mentorship that gets students into the right college",
  domain: "https://www.edumentor.in", // TODO: your real domain (no trailing slash)

  // ---- Contact (shown on every page — must be real) ----
  phone: "+91 90000 00000",            // TODO
  phoneRaw: "+919000000000",           // TODO: same number, no spaces
  whatsapp: "919000000000",            // TODO: country code + number, digits only
  email: "admissions@edumentor.in",    // TODO
  address: "Office address, Area, City, State – PIN", // TODO: full office address (builds trust + Google Business Profile)
  city: "Bengaluru",                   // TODO: your main city
  hours: "Mon–Sat, 9:30 AM – 7:30 PM",
  foundedYear: "",                     // TODO e.g. "2018" — leave "" to hide
  gstin: "",                           // TODO optional: shown in footer, adds credibility

  // ---- Social profiles (used in footer + Organization schema) ----
  social: {
    instagram: "",  // "https://instagram.com/edumentor"
    facebook: "",
    youtube: "",
    linkedin: "",
  },

  // ---- Lead capture ----
  // Paste the Google Apps Script Web App URL here (setup steps at the top of apps-script/Code.gs).
  sheetUrl: "",

  // ---- Tracking (leave "" to disable) ----
  ga4Id: "",              // "G-XXXXXXX"
  googleAdsId: "",        // "AW-XXXXXXXXX"
  googleAdsLeadLabel: "", // conversion label, e.g. "AbCdEfGh123"
  metaPixelId: "",        // "123456789012345"
  googleSiteVerification: "", // Search Console HTML-tag token

  // ---- A short note from the team, shown on the home page. Write it in your own words. ----
  teamNote: "Every family we speak to gets the same thing from us: a straight answer about their options, even when it isn't what they hoped to hear. If we think a college isn't worth the fees, we'll say so.", // TODO: rewrite in your own words, e.g. why you started Edumentor
  teamSignoff: "Team Edumentor",
  // ---- Real photos make the biggest difference to trust. Put files in src/assets/img/ and set paths like "assets/img/team.jpg" ----
  photos: { hero: "", office: "" },

  // ---- Trust stats (ONLY real numbers — leave the array empty to hide) ----
  // Google/Meta ads policies and parents both punish inflated claims.
  stats: [
    // { value: "1,200+", label: "Students mentored" },
    // { value: "150+",   label: "Partner colleges" },
  ],

  // ---- Real testimonials only (with permission). Empty = section hidden ----
  testimonials: [
    // { name: "Parent of Aditi S.", text: "…", course: "B.E. CSE, 2025" },
  ],
};
