// Cloudflare Worker request handler. scripts/deploy-cloudflare.js prepends:
//   const F = {...static files...}; const CONTENT_URL = "<Apps Script URL or empty>"; const SITE = "<domain>";
// Serves the static site and renders team posts (News / Blog / Announcement) from the Google Sheet "Posts" tab.

const SEC = { "X-Frame-Options": "SAMEORIGIN", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "camera=(), microphone=(), geolocation=()" };
const TTL = 5 * 60 * 1000; // posts refresh every 5 minutes
let memo = { at: 0, posts: [] };

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
const safeUrl = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(String(u).trim()) ? String(u).trim() : "");
// Google Drive share links → direct image URL
const imgUrl = (u) => { const m = String(u).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]{20,})/); return m ? `https://lh3.googleusercontent.com/d/${m[1]}` : safeUrl(u); };
const fmtDate = (d) => { const t = new Date(d + "T00:00:00+05:30"); return isNaN(t) ? "" : t.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }); };
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

// Tiny, safe formatter: blank line = paragraph, "## " heading, "- " bullet, **bold**, [text](https://link)
function md(text) {
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (m, t, u) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`);
  return String(text).replace(/\r/g, "").split(/\n{2,}/).map((block) => {
    const lines = block.split("\n").filter((l) => l.trim());
    if (!lines.length) return "";
    if (lines.every((l) => /^\s*[-•]\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-•]\s+/, ""))}</li>`).join("")}</ul>`;
    if (/^##\s+/.test(lines[0])) return `<h2>${inline(lines[0].replace(/^##\s+/, ""))}</h2>` + (lines.length > 1 ? `<p>${lines.slice(1).map(inline).join("<br>")}</p>` : "");
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("\n");
}

async function getPosts() {
  if (!CONTENT_URL) return [];
  if (Date.now() - memo.at < TTL) return memo.posts;
  try {
    const r = await fetch(CONTENT_URL + (CONTENT_URL.includes("?") ? "&" : "?") + "action=posts", { redirect: "follow" });
    const d = await r.json();
    const seen = new Set();
    const posts = (d.posts || []).map((p) => {
      const type = ["News", "Blog", "Announcement"].includes(p.type) ? p.type : "News";
      let slug = slugify(p.slug || `${p.title}`) || "post";
      while (seen.has(slug)) slug += "-2";
      seen.add(slug);
      return { ...p, type, slug, date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : "", image: imgUrl(p.image_url || ""), link: safeUrl(p.link || "") };
    }).filter((p) => !p.date || p.date <= today()) // scheduled posts appear on their date
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    memo = { at: Date.now(), posts };
  } catch (e) { memo.at = Date.now() - TTL + 30000; } // on error keep old posts, retry in 30s
  return memo.posts;
}

const card = (p) => `<a class="ucard" href="update-${p.slug}">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : `<span class="ucard-ph t-${p.type.toLowerCase()}">${esc(p.type)}</span>`}
<span class="ucard-body"><span class="umeta"><span class="utype t-${p.type.toLowerCase()}">${esc(p.type)}</span>${p.date ? ` · ${fmtDate(p.date)}` : ""}</span><b>${esc(p.title)}</b>${p.summary ? `<span class="usum">${esc(p.summary)}</span>` : ""}</span></a>`;

function bannerHtml(posts) {
  const t = today();
  const a = posts.find((p) => (p.type === "Announcement" || String(p.show_as_banner).toLowerCase() === "yes") && (!p.banner_until || p.banner_until >= t));
  if (!a) return "";
  return `<div class="announce"><div class="container"><span class="announce-tag">${a.type === "Announcement" ? "Announcement" : "New"}</span><a href="${a.link ? esc(a.link) : `update-${a.slug}`}"${a.link ? ' target="_blank" rel="noopener"' : ""}>${esc(a.title)} →</a></div></div>`;
}
function latestHtml(posts) {
  const list = posts.filter((p) => p.type !== "Announcement").slice(0, 3);
  if (!list.length) return "";
  return `<section class="section"><div class="container"><div class="section-head"><h2>Latest admission news &amp; updates</h2><p class="lead">Written by our team, updated regularly.</p></div><div class="ugrid">${list.map(card).join("")}</div><p class="mt-2"><a href="updates">All updates →</a></p></div></section>`;
}
function listHtml(posts, type) {
  const tabs = ["All", "News", "Blog", "Announcement"].map((t) => `<a class="utab${(type || "All") === t ? " on" : ""}" href="updates${t === "All" ? "" : "?type=" + t}">${t === "Announcement" ? "Announcements" : t}</a>`).join("");
  const list = type ? posts.filter((p) => p.type === type) : posts;
  return `<div class="utabs">${tabs}</div>${list.length ? `<div class="ugrid">${list.map(card).join("")}</div>` : `<p class="lead">No updates here yet. Check back soon, or <a href="#" data-open-lead>ask us directly</a>.</p>`}`;
}

function html(body, status = 200) {
  const h = new Headers(SEC); h.set("Content-Type", "text/html; charset=utf-8"); h.set("Cache-Control", "public, max-age=120");
  return new Response(body, { status, headers: h });
}
function fileBody(f) { if (!f[1]) return f[2]; const s = atob(f[2]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }

export default {
  async fetch(req) {
    const url = new URL(req.url); const p = decodeURIComponent(url.pathname);
    // One canonical host: www → bare domain (permanent)
    if (url.hostname.startsWith("www.")) return Response.redirect(`https://${url.hostname.slice(4)}${url.pathname}${url.search}`, 301);
    if (p.length > 1 && p.endsWith("/")) return Response.redirect(url.origin + p.slice(0, -1) + url.search, 301);
    if (p === "/index.html") return Response.redirect(url.origin + "/" + url.search, 301);

    // Dynamic: single post
    const pm = p.match(/^\/update-([a-z0-9-]+?)(?:\.html)?$/);
    if (pm && pm[1] !== "__s__") {
      const posts = await getPosts();
      const post = posts.find((x) => x.slug === pm[1]);
      if (!post) return html(fileBody(F["/404.html"]), 404);
      const desc = post.summary || String(post.content).replace(/\s+/g, " ").slice(0, 155);
      const art = { "@context": "https://schema.org", "@type": post.type === "Blog" ? "BlogPosting" : "NewsArticle", headline: post.title, description: desc, datePublished: post.date || undefined, dateModified: post.date || undefined, image: post.image || undefined, author: { "@type": "Organization", name: post.author || "Edumentor360" }, mainEntityOfPage: `${SITE}/update-${post.slug}` };
      const body = `${post.image ? `<img class="upost-img" src="${esc(post.image)}" alt="${esc(post.title)}">` : ""}${md(post.content || post.summary || "")}${post.link ? `<p><a class="btn btn-ghost" href="${esc(post.link)}" target="_blank" rel="noopener">Read the official notice ↗</a></p>` : ""}`;
      const more = posts.filter((x) => x.slug !== post.slug && x.type !== "Announcement").slice(0, 3);
      let out = fileBody(F["/update-__s__.html"])
        .replace(/__T__/g, esc(post.title)).replace(/__D__/g, esc(desc)).replace(/__s__/g, post.slug)
        .replace(/__TYPE__/g, esc(post.type)).replace("__DATE__", post.date ? fmtDate(post.date) : "").replace("__AUTHOR__", esc(post.author || "Edumentor360 team"))
        .replace("<!--POST-->", body).replace("<!--MORE-->", more.length ? `<h2>More updates</h2><div class="ugrid">${more.map(card).join("")}</div>` : "")
        .replace("noindex,follow", "index,follow,max-image-preview:large")
        .replace("</head>", `<script type="application/ld+json">${JSON.stringify(art).replace(/</g, "\\u003c")}</script>${post.image ? `<meta property="og:image" content="${esc(post.image)}">` : ""}</head>`)
        .replace("<!--ANNOUNCE-->", bannerHtml(posts));
      return html(out);
    }
    // Dynamic: sitemap of posts
    if (p === "/sitemap-updates.xml") {
      const posts = await getPosts();
      const x = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/updates</loc></url>\n${posts.map((q) => `<url><loc>${SITE}/update-${q.slug}</loc>${q.date ? `<lastmod>${q.date}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>`;
      return new Response(x, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
    }

    // Static files
    const key = p === "/" ? "/index.html" : F[p] ? p : F[p + ".html"] ? p + ".html" : null;
    if (!key || key === "/update-__s__.html") return html(fileBody(F["/404.html"]).replace("<!--ANNOUNCE-->", ""), 404);
    const f = F[key];
    if (f[0].startsWith("text/html")) {
      const posts = await getPosts();
      let out = f[2].replace("<!--ANNOUNCE-->", bannerHtml(posts));
      if (key === "/index.html") out = out.replace("<!--LATEST-->", latestHtml(posts));
      if (key === "/updates.html") { const t = url.searchParams.get("type"); out = out.replace("<!--UPDATES-->", listHtml(posts, ["News", "Blog", "Announcement"].includes(t) ? t : "")); }
      return html(req.method === "HEAD" ? null : out);
    }
    const h = new Headers(SEC); h.set("Content-Type", f[0]);
    h.set("Cache-Control", key.startsWith("/assets/") ? "public, max-age=604800" : "public, max-age=300");
    return new Response(req.method === "HEAD" ? null : fileBody(f), { headers: h });
  },
};
