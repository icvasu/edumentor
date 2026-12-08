/**
 * Edumentor360 → Google Sheet lead collector
 * Setup (5 minutes):
 *  1. Create a Google Sheet named "Edumentor360 Leads".
 *  2. Extensions → Apps Script → paste this file → Save.
 *  3. (Optional) set NOTIFY_EMAIL below to get an email for every new lead.
 *  4. Deploy → New deployment → type "Web app"
 *       Execute as: Me    |    Who has access: Anyone
 *  5. Copy the Web App URL into src/config.js → sheetUrl, then run: node src/build.js
 *  6. Website posts: a "Posts" tab is created automatically. See docs/Content-Guide.md.
 *  After editing this script later: Deploy → Manage deployments → Edit → Version: New version → Deploy
 *  (keeps the same URL).
 */
const SHEET_NAME = "Leads";
const FEEDBACK_SHEET = "Feedback";
const FEEDBACK_COLUMNS = ["submitted_at", "name", "role", "rating", "message", "course", "college", "city", "phone", "publish", "approved", "page"];
const NOTIFY_EMAIL = ""; // e.g. "admissions@edumentor.in"
const COLUMNS = ["submitted_at", "name", "phone", "email", "course", "role", "city", "page", "page_title",
  "landing_page", "referrer", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "status", "notes"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) { sh.appendRow(COLUMNS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold"); }
    const p = e.parameter || {};
    // Basic validation + strip leading "=" "+" "-" "@" to block spreadsheet formula injection
    const clean = (v) => String(v || "").slice(0, 2000).replace(/^[=+\-@]+/, "");
    if (p.form_type === "feedback") {
      const fs = ss.getSheetByName(FEEDBACK_SHEET) || ss.insertSheet(FEEDBACK_SHEET);
      if (fs.getLastRow() === 0) { fs.appendRow(FEEDBACK_COLUMNS); fs.setFrozenRows(1); fs.getRange(1, 1, 1, FEEDBACK_COLUMNS.length).setFontWeight("bold"); }
      if (!clean(p.name) || !clean(p.message)) return out({ ok: false, error: "missing fields" });
      fs.appendRow(FEEDBACK_COLUMNS.map((c) => (c === "submitted_at" ? new Date() : c === "approved" ? "No" : clean(p[c]))));
      return out({ ok: true });
    }
    if (!/^[6-9]\d{9}$/.test(String(p.phone || ""))) return out({ ok: false, error: "invalid phone" });
    const row = COLUMNS.map((c) => (c === "status" ? "New" : c === "submitted_at" ? new Date() : clean(p[c])));
    sh.appendRow(row);
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, `New lead: ${clean(p.name)} – ${clean(p.course)}`,
        `Name: ${clean(p.name)}\nPhone: ${clean(p.phone)}\nEmail: ${clean(p.email)}\nCourse: ${clean(p.course)}\nRole: ${clean(p.role)}\nCity: ${clean(p.city)}\nPage: ${clean(p.page)}\nSource: ${clean(p.utm_source)} / ${clean(p.utm_campaign)}`);
    }
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
// ---- Website content: the team writes posts in the "Posts" tab; the website reads published ones. ----
const POSTS_SHEET = "Posts";
const POST_COLUMNS = ["date", "type", "title", "summary", "content", "image_url", "link", "status", "show_as_banner", "banner_until", "slug", "author"];
function setupPostsSheet() { // run once from the Apps Script editor (or it runs on first website visit)
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(POSTS_SHEET) || ss.insertSheet(POSTS_SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(POST_COLUMNS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, POST_COLUMNS.length).setFontWeight("bold");
    const rule = (list) => SpreadsheetApp.newDataValidation().requireValueInList(list, true).build();
    sh.getRange("B2:B1000").setDataValidation(rule(["News", "Blog", "Announcement"]));
    sh.getRange("H2:H1000").setDataValidation(rule(["Draft", "Published"]));
    sh.getRange("I2:I1000").setDataValidation(rule(["No", "Yes"]));
    sh.getRange("A2:A1000").setNumberFormat("yyyy-mm-dd"); sh.getRange("J2:J1000").setNumberFormat("yyyy-mm-dd");
    sh.getRange("E2:E1000").setWrap(true); sh.setColumnWidth(5, 420); sh.setColumnWidth(3, 260); sh.setColumnWidth(4, 300);
  }
  return sh;
}
function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== "posts") return out({ ok: true, service: "edumentor360" });
  const sh = setupPostsSheet();
  const rows = sh.getDataRange().getValues();
  const head = rows.shift().map(String);
  const posts = rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] instanceof Date ? Utilities.formatDate(r[i], "Asia/Kolkata", "yyyy-MM-dd") : String(r[i] == null ? "" : r[i])])))
    .filter((p) => p.status === "Published" && p.title);
  return out({ ok: true, posts: posts });
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
