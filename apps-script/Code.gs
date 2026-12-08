/**
 * Edumentor360 → Google Sheet lead collector
 * Setup (5 minutes):
 *  1. Create a Google Sheet named "Edumentor360 Leads".
 *  2. Extensions → Apps Script → paste this file → Save.
 *  3. (Optional) set NOTIFY_EMAIL below to get an email for every new lead.
 *  4. Deploy → New deployment → type "Web app"
 *       Execute as: Me    |    Who has access: Anyone
 *  5. Copy the Web App URL into src/config.js → sheetUrl, then run: node src/build.js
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
function doGet() { return out({ ok: true, service: "edumentor-leads" }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
