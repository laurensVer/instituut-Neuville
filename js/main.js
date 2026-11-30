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
  var PHONE_LOCAL = "0477 50 19 89";
  var EMAIL = "charlotte.neuville2004@gmail.com";

  // Toegangssleutel van Web3Forms (gratis, aan te maken op web3forms.com met het
  // e-mailadres waarop de aanvragen moeten toekomen). Zolang dit leeg is, opent
  // "Verstuur via de website" het e-mailprogramma van de bezoeker als noodoplossing.
  var WEB3FORMS_KEY = "";

  var AUTO_OPEN = false; // WhatsApp of berichten meteen openen na versturen

  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isMobile = isIOS || /Android|Mobile/i.test(ua);
  var inFrame = false;
  try { inFrame = window.self !== window.top; } catch (err) { inFrame = true; }

  var actions = form.querySelector(".form-actions");
  var btnWeb = actions.querySelector('[value="web"]');
  var btnWa = actions.querySelector('[value="whatsapp"]');
  var btnSms = actions.querySelector('[value="sms"]');

  // Gsm: WhatsApp als hoofdknop. Computer: versturen via de website als hoofdknop, geen sms.
  if (isMobile) {
    btnWa.className = "btn btn-primary";
    btnWeb.className = "btn btn-ghost";
    actions.insertBefore(btnWa, btnWeb);
  } else {
    btnSms.hidden = true;
    form.classList.add("is-desktop");
  }

  // Sms-link die werkt op iPhone én Android: sms:+32...?&body=...
  function smsUrl(text) {
    return "sms:+" + PHONE_INTL + (text ? "?&body=" + text : "");
  }

  // In een ingesloten venster (bv. een voorbeeldweergave) mag een sms-link
  // de pagina zelf niet verlaten; open hem dan in een nieuw venster.
  if (inFrame) {
    document.querySelectorAll('a[href^="sms:"]').forEach(function (a) {
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  // Onthoud op welke knop geklikt werd (e.submitter werkt niet in oudere Safari)
  var chosen = isMobile ? "whatsapp" : "web";
  actions.querySelectorAll('button[type="submit"]').forEach(function (btn) {
    btn.addEventListener("click", function () { chosen = btn.value || chosen; });
  });

  function setError(text, focusEl) {
    status.className = "form-status error";
    status.textContent = text;
    if (focusEl) focusEl.focus();
  }

  function showResult(msg, url, label, newWindow, hintText) {
    status.className = "form-status ok";
    status.textContent = "";
    var p = document.createElement("span");
    p.textContent = msg;
    status.appendChild(p);
    if (url) {
      var link = document.createElement("a");
      link.href = url;
      link.className = "btn btn-primary status-link";
      link.textContent = label;
      if (newWindow) { link.target = "_blank"; link.rel = "noopener"; }
      status.appendChild(link);
    }
    if (hintText) {
      var hint = document.createElement("small");
      hint.textContent = hintText;
      status.appendChild(hint);
    }
  }

  function setBusy(busy) {
    actions.querySelectorAll("button").forEach(function (b) { b.disabled = busy; });
    btnWeb.classList.toggle("is-busy", busy);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var via = (e.submitter && e.submitter.value) || chosen;

    // Verplichte velden
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (el) {
      var valid = el.value.trim() !== "";
      el.closest(".field").classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      setError("Vul de aangeduide velden nog in.", form.querySelector(".invalid input, .invalid select"));
      return;
    }

    var tel = document.getElementById("telefoon");
    var mail = document.getElementById("email");
    // Via de website: ik moet je kunnen terugcontacteren
    if (via === "web" && !tel.value.trim() && !mail.value.trim()) {
      tel.closest(".field").classList.add("invalid");
      mail.closest(".field").classList.add("invalid");
      setError("Vul je telefoonnummer of e-mailadres in, zodat ik je kan contacteren.", tel);
      return;
    }
    if (mail.value.trim() && !mail.checkValidity()) {
      mail.closest(".field").classList.add("invalid");
      setError("Dit e-mailadres lijkt niet te kloppen.", mail);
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
    if (d.get("email")) lines.push("E-mail: " + d.get("email"));
    if (d.get("bericht")) lines.push("", d.get("bericht"));
    var plain = lines.join("\n");
    var text = encodeURIComponent(plain);
    var subject = "Afspraakaanvraag – " + d.get("naam");
    var mailtoUrl = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + text;

    if (via === "web") {
      // Geen sleutel ingesteld: noodoplossing via het e-mailprogramma
      if (!WEB3FORMS_KEY) {
        showResult("Je aanvraag staat klaar als e-mail. Verstuur ze vanuit je e-mailprogramma en ik laat je snel iets weten.",
          mailtoUrl, "Open e-mail", false,
          "Opent er niets? Stuur dan een mailtje naar " + EMAIL + " of bel " + PHONE_LOCAL + ".");
        if (AUTO_OPEN) window.location.href = mailtoUrl;
        return;
      }
      if (d.get("botcheck")) return; // spam

      setBusy(true);
      status.className = "form-status";
      status.textContent = "Bezig met versturen…";
      var payload = {
        access_key: WEB3FORMS_KEY,
        subject: subject,
        from_name: "Website Instituut Neuville",
        Naam: d.get("naam"),
        Telefoon: d.get("telefoon") || "-",
        "E-mail": d.get("email") || "-",
        Behandeling: d.get("behandeling"),
        Voorkeursdatum: datum || "geen voorkeur",
        Voorkeursmoment: d.get("moment"),
        Bericht: d.get("bericht") || "-"
      };
      if (d.get("email")) payload.replyto = d.get("email");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok || res.j.success === false) throw new Error(res.j.message || "Versturen mislukt");
          form.reset();
          showResult("Bedankt! Je aanvraag is goed bij mij toegekomen. Ik neem zo snel mogelijk contact met je op om je afspraak te bevestigen.");
        })
        .catch(function () {
          showResult("Het versturen is helaas niet gelukt. Probeer het via e-mail of WhatsApp, of bel me even.",
            mailtoUrl, "Verstuur via e-mail", false,
            "Of bel/sms naar " + PHONE_LOCAL + ".");
        })
        .then(function () { setBusy(false); });
      return;
    }

    var url, label, msg;
    if (via === "sms") {
      url = smsUrl(text);
      label = "Open berichten";
      msg = "Je aanvraag staat klaar in je berichten-app. Druk daar op versturen en ik laat je snel iets weten.";
    } else {
      url = "https://wa.me/" + PHONE_INTL + "?text=" + text;
      label = "Open WhatsApp";
      msg = "Je aanvraag staat klaar in WhatsApp. Druk daar op versturen en ik laat je snel iets weten.";
    }
    showResult(msg, url, label, via !== "sms" || inFrame,
      via === "sms" && !isMobile ? "Zit je aan een computer? Daar werkt sms vaak niet. Gebruik dan WhatsApp of verstuur via de website." : "");

    if (AUTO_OPEN) window.location.href = url;
  });

  form.addEventListener("input", function (e) {
    var f = e.target.closest(".field");
    if (f) f.classList.remove("invalid");
    if (e.target.id === "telefoon" || e.target.id === "email") {
      document.getElementById("telefoon").closest(".field").classList.remove("invalid");
      document.getElementById("email").closest(".field").classList.remove("invalid");
    }
  });

  /* ---------- Jaartal ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
