/* Edumentor360 front-end: menu, lead popup, Google Sheet submission, tracking */
(function () {
  var CFG = window.EDU || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    lget: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    lset: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // ---- Mobile menu ----
  var btn = $(".menu-btn"), nav = $(".nav");
  if (btn && nav) btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    document.body.classList.toggle("menu-open", open);
    // Fill exactly from under the header to the bottom of the screen, wherever the header sits
    if (open) nav.style.height = (window.innerHeight - nav.parentNode.getBoundingClientRect().bottom) + "px";
  });

  // ---- Capture ad attribution (UTM, gclid, fbclid) once per session ----
  var qs = new URLSearchParams(location.search);
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach(function (k) {
    if (qs.get(k)) store.set("edu_" + k, qs.get(k));
  });
  if (!store.get("edu_landing")) store.set("edu_landing", location.pathname);
  if (!store.get("edu_ref")) store.set("edu_ref", document.referrer || "direct");

  // ---- Popup ----
  var modal = $("#lead-modal");
  function openModal(course, hook) {
    if (!modal) return;
    var t = $("#lm-title", modal);
    if (t) { if (!t.dataset.orig) t.dataset.orig = t.textContent; t.textContent = hook || t.dataset.orig; }
    if (course) { var sel = $("select[name=course]", modal); if (sel) sel.value = course; }
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    var f = $("input[name=name]", modal); if (f) setTimeout(function () { f.focus(); }, 50);
    store.set("edu_popup_seen", "1");
    track("popup_open");
  }
  function closeModal() { if (modal) { modal.classList.remove("show"); modal.setAttribute("aria-hidden", "true"); } }
  $$("[data-open-lead]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openModal(el.getAttribute("data-course")); });
  });
  if (modal) {
    $$(".modal-close", modal).forEach(function (b) { b.addEventListener("click", closeModal); });
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
    var submitted = store.lget("edu_lead_done");
    if (!submitted && !store.get("edu_popup_seen") && !document.body.hasAttribute("data-no-popup")) {
      setTimeout(function () { if (!store.get("edu_popup_seen")) openModal(); }, (CFG.popupDelay || 15) * 1000);
      document.addEventListener("mouseout", function (e) {
        if (!e.relatedTarget && e.clientY < 8 && !store.get("edu_popup_seen")) openModal(null, "Before you go: is your college list realistic?");
      });
    }
  }

  // ---- Tracking helpers ----
  function track(name, params) {
    try { if (window.gtag) gtag("event", name, params || {}); } catch (e) {}
  }
  function trackLead(course) {
    try {
      if (window.gtag) {
        gtag("event", "generate_lead", { course: course, currency: "INR", value: 1 });
        if (CFG.adsId && CFG.adsLabel) gtag("event", "conversion", { send_to: CFG.adsId + "/" + CFG.adsLabel });
      }
      if (window.fbq) fbq("track", "Lead", { content_name: course });
    } catch (e) {}
  }
  $$("a[href^='tel:']").forEach(function (a) { a.addEventListener("click", function () { track("click_call"); try { window.fbq && fbq("track", "Contact"); } catch (e) {} }); });
  $$("a[href*='wa.me']").forEach(function (a) { a.addEventListener("click", function () { track("click_whatsapp"); try { window.fbq && fbq("track", "Contact"); } catch (e) {} }); });

  // ---- Lead forms ----
  function validate(form) {
    var ok = true;
    $$(".field", form).forEach(function (f) { f.classList.remove("invalid"); });
    function bad(name) { var el = form.elements[name]; if (el) { var w = el.closest(".field"); if (w) w.classList.add("invalid"); } ok = false; }
    var name = (form.elements.name.value || "").trim();
    var phone = (form.elements.phone.value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    var email = (form.elements.email.value || "").trim();
    if (name.length < 2) bad("name");
    if (!/^[6-9]\d{9}$/.test(phone)) bad("phone");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad("email");
    if (form.elements.course && !form.elements.course.value) bad("course");
    var c = form.elements.consent; if (c && !c.checked) { ok = false; c.closest(".consent").style.color = "#dc2626"; }
    return ok ? phone : false;
  }

  $$("form.lead-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var phone = validate(form);
      if (!phone) { var first = $(".invalid input, .invalid select", form); if (first) first.focus(); return; }
      form.classList.add("sending");
      var data = new URLSearchParams();
      var fd = new FormData(form);
      fd.forEach(function (v, k) { if (k !== "consent") data.append(k, v); });
      data.set("phone", phone);
      data.append("page", location.pathname);
      data.append("page_title", document.title);
      data.append("landing_page", store.get("edu_landing") || "");
      data.append("referrer", store.get("edu_ref") || "");
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach(function (k) { data.append(k, store.get("edu_" + k) || ""); });
      data.append("submitted_at", new Date().toISOString());

      var done = function () {
        form.classList.remove("sending");
        store.lset("edu_lead_done", "1");
        trackLead(fd.get("course"));
        var box = form.closest(".lead-wrap") || form.parentNode;
        var s = $(".form-success", box);
        if (s) { form.style.display = "none"; s.style.display = "block"; }
        if (CFG.thankYou) setTimeout(function () { location.href = CFG.thankYou + "?c=" + encodeURIComponent(fd.get("course") || ""); }, 1400);
      };
      if (!CFG.sheetUrl) { console.warn("Edumentor360: sheetUrl not set in src/config.js, so the lead was not stored."); done(); return; }
      fetch(CFG.sheetUrl, { method: "POST", mode: "no-cors", body: data }).then(done).catch(function () {
        form.classList.remove("sending");
        alert("Sorry, something went wrong. Please call or WhatsApp us — we'll help right away.");
      });
    });
  });

  // ---- Year ----
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Gentle fade-in on scroll. Skipped for reduced-motion users and old browsers. */
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("main > section:not(:first-child) .container").forEach(function (el) {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("rv"); io.observe(el); }
  });
})();


/* Rotating word in the hero hook line */
(function () {
  var el = document.querySelector(".rotator");
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var words = el.getAttribute("data-words").split("|"), i = 0;
  setInterval(function () {
    el.classList.add("out");
    setTimeout(function () { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove("out"); }, 280);
  }, 2400);
})();

/* Hero globe: a slowly turning 3D sphere of dots with the college cities and travelling arcs.
   Plain canvas 2D (no three.js) so the page stays light. Pauses off-screen; static for reduced motion. */
(function () {
  var cv = document.getElementById("orbit");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d"), W = 0, H = 0, R = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Fibonacci sphere points
  var pts = [], N = 420, ga = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < N; i++) { var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
  // Cities placed on a band of the sphere (seeded so the layout is stable)
  var names = (cv.getAttribute("data-cities") || "").split("|").filter(Boolean), seed = 7;
  function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  var cities = names.map(function (n, k) {
    var lon = (k / names.length) * Math.PI * 2 + rnd() * 0.4, lat = (rnd() - 0.5) * 1.1;
    return { n: n, v: [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)] };
  });
  var arcs = [];
  for (var a = 0; a < cities.length; a++) arcs.push([a, (a + 1 + Math.floor(rnd() * 3)) % cities.length, rnd()]);
  var tilt = -0.35, rot = 0, raf = 0, visible = true, last = 0;
  function proj(v) {
    var c = Math.cos(rot), s = Math.sin(rot);
    var x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c;
    var ct = Math.cos(tilt), st = Math.sin(tilt);
    var y = v[1] * ct - z * st; z = v[1] * st + z * ct;
    return [W / 2 + x * R, H / 2 + y * R, z];
  }
  function slerp(p, q, t) {
    var d = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))) || 1e-6, s = Math.sin(d);
    var a = Math.sin((1 - t) * d) / s, b = Math.sin(t * d) / s, lift = 1 + 0.28 * Math.sin(Math.PI * t);
    return [(a * p[0] + b * q[0]) * lift, (a * p[1] + b * q[1]) * lift, (a * p[2] + b * q[2]) * lift];
  }
  function size() {
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height; R = Math.min(W, H) * 0.36;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    // halo
    var g = ctx.createRadialGradient(W / 2, H / 2, R * 0.2, W / 2, H / 2, R * 1.35);
    g.addColorStop(0, "rgba(96,165,250,.16)"); g.addColorStop(1, "rgba(96,165,250,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.35, 0, 7); ctx.fill();
    // dots
    for (var i = 0; i < pts.length; i++) {
      var p = proj(pts[i]); var f = (p[2] + 1) / 2;
      ctx.fillStyle = "rgba(147,197,253," + (0.12 + f * 0.6) + ")";
      ctx.beginPath(); ctx.arc(p[0], p[1], 0.6 + f * 1.3, 0, 7); ctx.fill();
    }
    // arcs with a travelling glow
    ctx.lineWidth = 1.4;
    arcs.forEach(function (ar) {
      var A = cities[ar[0]].v, B = cities[ar[1]].v, steps = 40, head = ((t / 2600) + ar[2]) % 1;
      for (var k = 0; k < steps; k++) {
        var p1 = proj(slerp(A, B, k / steps)), p2 = proj(slerp(A, B, (k + 1) / steps));
        if (p1[2] < -0.15 && p2[2] < -0.15) continue;
        var near = Math.max(0, 1 - Math.abs(k / steps - head) * 6);
        ctx.strokeStyle = "rgba(251,191,36," + (0.18 + near * 0.8) * ((p1[2] + 1.2) / 2.2) + ")";
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      }
    });
    // cities
    ctx.font = "600 12px 'Work Sans', system-ui, sans-serif"; ctx.textBaseline = "middle";
    cities.forEach(function (c) {
      var p = proj(c.v); if (p[2] < -0.05) return;
      var f = Math.min(1, (p[2] + 0.05) * 2), pulse = 4 + 3 * Math.abs(Math.sin(t / 700 + p[0]));
      ctx.fillStyle = "rgba(251,191,36," + 0.25 * f + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], pulse + 3, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(251,191,36," + f + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, 7); ctx.fill();
      if (p[2] > 0.25) {
        var lx = p[0] + 9, tw = ctx.measureText(c.n).width;
        if (lx + tw > W - 6) lx = p[0] - 9 - tw;
        ctx.fillStyle = "rgba(226,232,240," + f + ")"; ctx.fillText(c.n, lx, p[1]);
      }
    });
  }
  function loop(t) {
    if (!visible) { raf = 0; return; }
    rot += last ? Math.min(t - last, 50) * 0.00018 : 0; last = t;
    draw(t); raf = requestAnimationFrame(loop);
  }
  size();
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(cv); else addEventListener("resize", size);
  if (still) return;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting; if (visible && !raf) { last = 0; raf = requestAnimationFrame(loop); }
  }).observe(cv);
  raf = requestAnimationFrame(loop);
})();

/* Feedback form → Google Sheet ("Feedback" tab) */
(function () {
  var form = document.querySelector("form.feedback-form");
  if (!form) return;
  var CFG = window.EDU || {};
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll(".field").forEach(function (f) { f.classList.remove("invalid"); });
    function bad(n) { var w = form.elements[n].closest(".field"); if (w) w.classList.add("invalid"); ok = false; }
    if ((form.elements.name.value || "").trim().length < 2) bad("name");
    if ((form.elements.message.value || "").trim().length < 5) bad("message");
    var phone = (form.elements.phone.value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) bad("phone");
    if (!ok) { var f = form.querySelector(".invalid input, .invalid textarea"); if (f) f.focus(); return; }
    var data = new URLSearchParams(new FormData(form));
    data.set("phone", phone);
    if (!data.get("publish")) data.set("publish", "No");
    data.append("page", location.pathname);
    data.append("submitted_at", new Date().toISOString());
    var done = function () {
      form.style.display = "none";
      var s = form.parentNode.querySelector(".form-success"); if (s) s.style.display = "block";
      try { if (window.gtag) gtag("event", "feedback_submit", { rating: data.get("rating") }); } catch (x) {}
    };
    if (!CFG.sheetUrl) { console.warn("Edumentor360: sheetUrl not set; feedback not stored."); done(); return; }
    form.classList.add("sending");
    fetch(CFG.sheetUrl, { method: "POST", mode: "no-cors", body: data }).then(done).catch(function () {
      form.classList.remove("sending");
      var b = form.querySelector("button[type=submit]"); if (b) b.textContent = "Couldn't send. Please try again";
    });
  });
})();
