/* Edumentor front-end: menu, lead popup, Google Sheet submission, tracking */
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
  function openModal(course) {
    if (!modal) return;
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
        if (!e.relatedTarget && e.clientY < 8 && !store.get("edu_popup_seen")) openModal();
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
      if (!CFG.sheetUrl) { console.warn("Edumentor: sheetUrl not set in src/config.js, so the lead was not stored."); done(); return; }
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
