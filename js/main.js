/* Instituut Neuville · interactie */
(function () {
  "use strict";

  /* ---------- Header schaduw bij scrollen + sticky knop gsm ---------- */
  var header = document.querySelector(".site-header");
  var mobileCta = document.querySelector(".mobile-cta");
  var booking = document.getElementById("afspraak");

  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);

    if (mobileCta && booking) {
      var b = booking.getBoundingClientRect();
      var inBooking = b.top < window.innerHeight && b.bottom > 0;
      mobileCta.classList.toggle("visible", y > 500 && !inBooking);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobiel menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("main-nav");

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
  }
  toggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("open"));
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Actieve link in menu ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".main-nav ul a"));
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) {
            l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) {
      var s = document.querySelector(l.getAttribute("href"));
      if (s) sectionObserver.observe(s);
    });
  }

  /* ---------- Scroll-animatie ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Prijslijst tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".price-tabs [role=tab]"));

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  // Klik op een behandeling opent meteen de juiste prijzen
  document.querySelectorAll(".treatment-card[data-tab]").forEach(function (card) {
    card.addEventListener("click", function () {
      var tab = document.getElementById("tab-" + card.dataset.tab);
      if (tab) selectTab(tab);
    });
  });

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = lightbox.querySelector("img");
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    var src = items[current].dataset.full;
    var alt = items[current].querySelector("img").alt;
    lbImg.src = src;
    lbImg.alt = alt;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lightbox-close").focus();
  }
  function closeLb() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (item, i) {
    item.addEventListener("click", function () { openLb(i); });
  });
  lightbox.querySelector(".lightbox-close").addEventListener("click", closeLb);
  lightbox.querySelector(".prev").addEventListener("click", function () { show(current - 1); });
  lightbox.querySelector(".next").addEventListener("click", function () { show(current + 1); });
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
  // Vegen op gsm
  var touchX = null;
  lightbox.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Afspraakformulier ---------- */
  var form = document.getElementById("booking-form");
  var status = form.querySelector(".form-status");
  var dateInput = document.getElementById("datum");
  dateInput.min = new Date().toISOString().split("T")[0];

  var PHONE_INTL = "32477501989"; // 0477 50 19 89
  var AUTO_OPEN = true; // WhatsApp of berichten meteen openen na versturen
  // Aanvragen via "Verstuur aanvraag" komen als e-mail binnen via FormSubmit.
  // De eerste aanvraag stuurt een activatiemail naar dit adres: één keer bevestigen.
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/charlotte.neuville2004@gmail.com";
  var SEND_FOR_REAL = true;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var via = (e.submitter && e.submitter.value) || "whatsapp";
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (el) {
      var valid = el.value.trim() !== "";
      el.closest(".field").classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      status.className = "form-status error";
      status.textContent = "Vul de aangeduide velden nog in.";
      var first = form.querySelector(".invalid input, .invalid select");
      if (first) first.focus();
      return;
    }

    var d = new FormData(form);
    var datum = d.get("datum");
    if (datum) {
      var parts = datum.split("-");
      var dt = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      datum = dt.toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" });
    }
    var lines = [
      "Hallo! Ik wil graag een afspraak maken.",
      "",
      "Naam: " + d.get("naam"),
      "Behandeling: " + d.get("behandeling"),
      "Voorkeursdatum: " + (datum || "geen voorkeur"),
      "Voorkeursmoment: " + d.get("moment")
    ];
    if (d.get("telefoon")) lines.push("Telefoon: " + d.get("telefoon"));
    if (d.get("bericht")) lines.push("", d.get("bericht"));
    var text = encodeURIComponent(lines.join("\n"));

    if (via === "direct") {
      var tel = document.getElementById("telefoon");
      if (tel.value.trim().length < 9) {
        tel.closest(".field").classList.add("invalid");
        status.className = "form-status error";
        status.textContent = "Vul je telefoonnummer in, zodat ik je kan terugbellen.";
        tel.focus();
        return;
      }
      sendDirect(d, datum, e.submitter);
      return;
    }

    var url, label, msg;
    if (via === "sms") {
      var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      url = "sms:+" + PHONE_INTL + (isIOS ? "&" : "?") + "body=" + text;
      label = "Open berichten";
      msg = "Je aanvraag staat klaar in je berichten-app. Druk daar op versturen en ik laat je snel iets weten.";
    } else {
      url = "https://wa.me/" + PHONE_INTL + "?text=" + text;
      label = "Open WhatsApp";
      msg = "Je aanvraag staat klaar in WhatsApp. Druk daar op versturen en ik laat je snel iets weten.";
    }

    // Toon altijd ook een knop, voor als het automatisch openen niet lukt
    status.className = "form-status ok";
    status.textContent = "";
    var p = document.createElement("span");
    p.textContent = msg;
    var link = document.createElement("a");
    link.href = url;
    link.className = "btn btn-primary status-link";
    link.textContent = label;
    if (via !== "sms") { link.target = "_blank"; link.rel = "noopener"; }
    var hint = document.createElement("small");
    hint.textContent = "Opent er niets? Tik dan op de knop.";
    status.appendChild(p);
    status.appendChild(link);
    status.appendChild(hint);

    if (AUTO_OPEN) window.location.href = url;
  });

  function sendDirect(d, datum, button) {
    var naam = String(d.get("naam")).trim();
    var payload = {
      "Naam": naam,
      "Telefoon": d.get("telefoon"),
      "Behandeling": d.get("behandeling"),
      "Voorkeursdatum": datum || "geen voorkeur",
      "Voorkeursmoment": d.get("moment"),
      "Bericht": d.get("bericht") || "-",
      _subject: "Nieuwe afspraakaanvraag: " + naam + " (" + d.get("behandeling") + ")",
      _template: "table",
      _captcha: "false",
      _honey: d.get("_honey") || ""
    };
    var buttons = form.querySelectorAll("button[type=submit]");
    var oldLabel = button ? button.innerHTML : "";
    buttons.forEach(function (b) { b.disabled = true; });
    if (button) button.textContent = "Bezig met versturen…";
    status.className = "form-status";
    status.textContent = "";

    function done(ok) {
      buttons.forEach(function (b) { b.disabled = false; });
      if (button) button.innerHTML = oldLabel;
      if (ok) {
        status.className = "form-status ok";
        status.textContent = "Bedankt, " + naam + "! Je aanvraag is verstuurd. Ik neem zo snel mogelijk contact met je op via " + d.get("telefoon") + ".";
        form.reset();
      } else {
        status.className = "form-status error";
        status.textContent = "Het versturen is niet gelukt. Probeer het later opnieuw, of bel me gerust op 0477 50 19 89.";
      }
    }

    if (!SEND_FOR_REAL) { setTimeout(function () { done(true); }, 600); return; }

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json().then(function (data) { return res.ok && String(data.success) === "true"; }); })
      .then(done)
      .catch(function () { done(false); });
  }

  form.addEventListener("input", function (e) {
    var f = e.target.closest(".field");
    if (f) f.classList.remove("invalid");
  });

  /* ---------- Jaartal ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
