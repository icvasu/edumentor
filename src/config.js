// ============================================================
//  EDUMENTOR — SITE CONFIGURATION
//  Edit this file, then run:  node src/build.js
//  Everything marked TODO must be replaced with your real details
//  before you run ads (Google & Meta reject ads that point to
//  pages with placeholder contact details).
// ============================================================

module.exports = {
  brand: "Edumentor360",
  tagline: "Mentorship that gets students into the right college",
  domain: "https://edumentor360.rv-direct.workers.dev", // TODO: switch to your GoDaddy domain once it is connected

  // ---- Contact (shown on every page — must be real) ----
  phone: "+91 95182 47644",
  phoneRaw: "+919518247644",
  whatsapp: "919518247644",          // assumed same as phone; change if WhatsApp is on another number
  email: "",                           // TODO: new email coming; hidden on the site while empty
  address: "Office address, Area, City, State – PIN", // TODO: full office address (builds trust + Google Business Profile)
  city: "Bengaluru",                   // TODO: your main city
  hours: "Mon–Sat, 9:30 AM – 7:30 PM",
  openingHours: "Mo-Sa 09:30-19:30",  // same hours in Google's format
  indexNowKey: "4263dc0e967dd8586f9d8c76c73d90d1", // IndexNow key for Bing/ChatGPT search; keep as is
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
  teamNote: "Every family we speak to gets the same thing from us: a straight answer about their options, even when it isn't what they hoped to hear. If we think a college isn't worth the fees, we'll say so.", // TODO: rewrite in your own words, e.g. why you started Edumentor360
  teamSignoff: "Team Edumentor360",
  // ---- Real photos make the biggest difference to trust. Put files in src/assets/img/ and set paths like "assets/img/team.jpg" ----
  photos: { hero: "", office: "" },

  // ---- Trust stats (ONLY real numbers — leave the array empty to hide) ----
  // Google/Meta ads policies and parents both punish inflated claims.
  stats: [
    // { value: "1,200+", label: "Students mentored" },
    // { value: "150+",   label: "Partner colleges" },
  ],

  // ---- Legal (shown in the Privacy Policy, needed for Google & Meta ads) ----
  legalName: "",                 // TODO: registered business name, e.g. "Edumentor360 Education Services LLP"
  grievanceOfficer: { name: "", email: "" }, // TODO: person who handles data/privacy complaints (DPDP Act)

  // ---- Reviews ----
  // Real reviews only, with the family's permission. They come in through the
  // Feedback page (Sheet → "Feedback" tab); copy the approved ones here.
  // Until this list has entries, the site shows a "Share your experience" card instead.
  googleReviewsUrl: "", // TODO: your Google Business Profile reviews link
  testimonials: [
    // { name: "Ramesh K.", role: "Parent", rating: 5, text: "…", course: "B.E. CSE", college: "RVCE", city: "Patna", year: "2026" },
  ],
};
