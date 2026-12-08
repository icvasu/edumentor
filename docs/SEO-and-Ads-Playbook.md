# Edumentor360: SEO, Google Ads and Meta Ads Playbook

## 1. What is already built into the site
| Area | What the site does |
|---|---|
| Technical SEO | Static HTML (fast, fully crawlable). Every page has a unique title, meta description, canonical URL, Open Graph tags, `sitemap.xml` and `robots.txt`. |
| Structured data | `EducationalOrganization`, `BreadcrumbList`, `FAQPage` (on ~90 pages), `Course`, `CollegeOrUniversity`, `ItemList`. These help rich results and AI answers. |
| AI search (ChatGPT, Perplexity, Gemini, Claude) | `llms.txt` site summary. `robots.txt` explicitly allows GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot and Google-Extended. Pages answer real questions in plain Q&A form, which is what AI engines quote. |
| Internal linking | Stream → Course → Branch → College → Exam, with breadcrumbs everywhere. Every link is checked at build time. |
| Lead capture | Popup (after 15 s or on exit intent), a sticky side form on every guide, a mobile bottom bar (Call / WhatsApp / Enquire) and a floating WhatsApp button. Leads go to a Google Sheet with UTM, gclid and fbclid. |
| Conversion tracking | GA4 `generate_lead`, Google Ads conversion, Meta Pixel `Lead` and `Contact` (call or WhatsApp clicks). Set the IDs in `src/config.js`. |
| Ad landing pages | `/admission-engineering`, `/admission-mbbs`, `/admission-mba`: minimal navigation, form above the fold, noindex. |

## 2. Ad-policy compliance checklist (do this before running any ad)
Google and Meta both review the landing page. Education ads get rejected most often for **misrepresentation**.

- [ ] Real phone number, email, **full office address** and business hours in `src/config.js`. Placeholders get ads rejected.
- [ ] Privacy Policy and Terms are live (already built). They are linked from every form and footer.
- [ ] **Never** write "guaranteed seat", "100% admission", "seat without NEET" or "admission in IIT/AIIMS through donation" in ads or on the site. All of these are policy violations. MBBS seats without NEET are also illegal.
- [ ] Don't use college logos, or wording that suggests you *are* the college ("RVCE Admissions Office"). Use "Admission guidance for RVCE" instead. The site already includes a disclaimer.
- [ ] Stats and testimonials must be real. The config hides them until you add real ones.
- [ ] Google Ads: complete **Advertiser Verification** and link GA4 and Google Ads. Meta: verify the business and the domain in Business Manager.
- [ ] India's DPDP Act: the consent checkbox is already on every form.

## 3. Google Ads: recommended setup
**Campaign 1: Search, Engineering** → `/admission-engineering`
Ad groups and example keywords (phrase or exact match):
- Management quota: "btech management quota admission", "engineering direct admission bangalore", "comedk management quota"
- Low rank: "engineering admission low jee rank", "btech admission without jee"
- College-intent: "rvce admission", "bms college admission process", "pes university admission" (generic guidance wording only)
- Branch: "cse admission bangalore private college"

**Campaign 2: Search, Medical** → `/admission-mbbs`
- "mbbs admission management quota", "neet counselling guidance", "mbbs admission low neet score", "deemed university mbbs admission", "md ms admission management quota"

**Campaign 3: Search, MBA/BBA** → `/admission-mba`
- "mba direct admission", "mba admission without cat", "bba admission bangalore", "christ university bba admission"

**Settings:** Location targeting by target state or city plus top feeder cities (Patna, Lucknow, Kolkata, Delhi NCR, Hyderabad and others send many students to Bangalore, Pune and Chennai). Language: English + Hindi. Bid strategy: start with *Maximize Conversions*, then switch to *Target CPA* after 30+ conversions. Use call assets, sitelinks (After 12th, Colleges, Exams, Contact), callouts ("Free Counselling", "Transparent Fees") and lead form assets.

**Negative keywords:** jobs, salary, syllabus pdf, result, answer key, admit card, free coaching, notes, government college only, IIT (unless you guide for it).

**Peak season:** NEET/JEE results through counselling (May–September) for UG. NEET-PG counselling for PG. Raise budgets in these windows.

## 4. Meta (Facebook / Instagram) Ads
- Objective: **Leads** (Instant Form) *and* **Sales/Leads → Website** (pixel `Lead` event). Test both.
- Audiences: parents aged 38–55 plus students aged 17–20, in target states. Interests: JEE, NEET, Aakash, Allen, Physics Wallah, Engineering, MBBS. Build lookalikes from leads after you have 100+.
- Creative ideas: (1) "Low JEE rank? 3 legitimate routes to a top Bangalore college", a carousel of college cards. (2) A parent testimonial video (real only). (3) "NEET score 350–450? Here's what most parents don't know about counselling rounds."
- Use Meta's education ad rules: no "guaranteed admission", and no claims about personal attributes ("Are you failing?").

## 5. SEO roadmap (organic + AI search)
**Launch-day checklist (in this order):**
1. Put the real domain in `src/config.js` → `domain`, then rebuild and deploy.
2. **Google Search Console:** add the domain, verify, and submit `/sitemap.xml`.
3. **Bing Webmaster Tools:** import from Search Console (one click) and submit the sitemap. ChatGPT search uses Bing's index, so this step matters for AI answers.
4. Run `node scripts/ping-indexnow.js` to notify Bing about every page right away.
5. Create a **Google Business Profile** with exactly the same name, address and phone as the site.

**Already done in the code:** titles fit Google's ~60 characters, descriptions fit ~158 characters, every guide page shows "Updated <month year>" and carries `dateModified` (freshness helps both Google and AI answers), Organization + LocalBusiness schema with logo and hours, FAQ schema, a 1200×630 share image for WhatsApp/Facebook/Ads previews, `llms.txt`, AI crawlers allowed, IndexNow key file.

**Honest note:** no one can guarantee the #1 position on Google or in ChatGPT. Rankings come from the steps above plus time (usually 2–6 months for a new domain), real reviews on Google, links from other sites, and adding new useful pages regularly.

1. Connect **Google Search Console** and submit `sitemap.xml`. Put the verification token in `googleSiteVerification`.
2. Create a **Google Business Profile** for the office with the same name, address and phone as the site. Collect real reviews. This is the biggest local ranking factor for "education consultant near me".
3. Publish 2–4 blog or guide pages a month targeting questions such as "COMEDK cutoff for CSE", "MBBS fees in Karnataka private colleges", "KCET vs COMEDK". Reuse the page template.
4. Earn links from local news, school partnerships, education directories and YouTube descriptions.
5. Add a real `assets/og-image.png` (1200×630) for nicer WhatsApp and Facebook link previews.
6. Update college data each admission cycle. Freshness helps both Google and AI answers.
