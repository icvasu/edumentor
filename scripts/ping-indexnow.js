// Tell Bing (and Yandex, Seznam…) about every page via IndexNow. ChatGPT search relies heavily on Bing's index.
// Run AFTER the site is live on your real domain:  node scripts/ping-indexnow.js
const fs = require("fs"), path = require("path");
const C = require("../src/config");
const xml = fs.readFileSync(path.join(__dirname, "..", "dist", "sitemap.xml"), "utf8");
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const host = new URL(C.domain).host;
fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: C.indexNowKey, keyLocation: `${C.domain}/${C.indexNowKey}.txt`, urlList }),
}).then((r) => console.log(`IndexNow: HTTP ${r.status} for ${urlList.length} URLs (200/202 = accepted)`));
