// Deploy dist/ to Cloudflare as a single Worker (free plan, no Git connection needed).
// Usage:  node src/build.js && CLOUDFLARE_ACCOUNT_ID=<id> CLOUDFLARE_API_TOKEN=<token> node scripts/deploy-cloudflare.js
// shortcut: the whole site is embedded in one script (fine up to Cloudflare's 3 MB compressed limit,
// about 3x today's size). Move to Cloudflare Pages + GitHub once the account's Git connection is set up.
const fs = require("fs"), path = require("path");
const DIST = path.join(__dirname, "..", "dist");
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || "proxy-injected";
const NAME = process.env.WORKER_NAME || "edumentor";
if (!ACCOUNT && !process.env.DRY_RUN) { console.error("Set CLOUDFLARE_ACCOUNT_ID"); process.exit(1); }

const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "application/javascript; charset=utf-8", xml: "application/xml; charset=utf-8", txt: "text/plain; charset=utf-8", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon", json: "application/json" };
const files = {};
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f), rel = "/" + path.relative(DIST, full).split(path.sep).join("/");
    if (fs.statSync(full).isDirectory()) { walk(full); continue; }
    if (rel === "/_headers") continue;
    const ext = f.split(".").pop().toLowerCase(), type = TYPES[ext] || "application/octet-stream";
    const bin = !/^(text|application\/(javascript|xml|json))|svg/.test(type);
    files[rel] = [type, bin ? 1 : 0, bin ? fs.readFileSync(full).toString("base64") : fs.readFileSync(full, "utf8")];
  }
})(DIST);

const C = require("../src/config");
const handler = fs.readFileSync(path.join(__dirname, "..", "src", "worker", "handler.js"), "utf8");
const worker = `const F = ${JSON.stringify(files)};\nconst CONTENT_URL = ${JSON.stringify(C.sheetUrl || "")};\nconst SITE = ${JSON.stringify(C.domain)};\n` + handler;

const api = (p, init = {}) => fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}${p}`, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, ...(init.headers || {}) } }).then((r) => r.json());

if (process.env.DRY_RUN) { fs.writeFileSync(process.env.DRY_RUN, worker); console.log("Wrote", process.env.DRY_RUN); process.exit(0); }

(async () => {
  console.log(`Packing ${Object.keys(files).length} files, ${(worker.length / 1024 / 1024).toFixed(2)} MB uncompressed`);
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify({ main_module: "worker.js", compatibility_date: "2024-09-23" })], { type: "application/json" }));
  form.append("worker.js", new Blob([worker], { type: "application/javascript+module" }), "worker.js");
  const up = await api(`/workers/scripts/${NAME}`, { method: "PUT", body: form });
  if (!up.success) { console.error("Upload failed:", JSON.stringify(up.errors)); process.exit(1); }
  console.log("Uploaded worker:", NAME);
  let sub = await api("/workers/subdomain");
  if (!sub.success || !sub.result || !sub.result.subdomain) {
    sub = await api("/workers/subdomain", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subdomain: process.env.WORKERS_SUBDOMAIN || NAME }) });
    if (!sub.success) { console.error("Could not create workers.dev subdomain:", JSON.stringify(sub.errors)); process.exit(1); }
  }
  const en = await api(`/workers/scripts/${NAME}/subdomain`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: true, previews_enabled: false }) });
  if (!en.success) console.error("Enable workers.dev route:", JSON.stringify(en.errors));
  console.log(`LIVE: https://${NAME}.${sub.result.subdomain}.workers.dev`);
})();
