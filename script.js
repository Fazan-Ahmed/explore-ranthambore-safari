/* ================= SITE_CONFIG =================
   CONTACT DETAILS: edit numbers/links HERE (also update the plain HTML links, which work without JavaScript).
   7665151817 is a phone number only — it is NOT WhatsApp. */
const SITE_CONFIG = {
  brandName: "Explore Ranthambore Safari",
  domain: "https://www.exploreranthamboresafari.in/",
  primaryPhone: "+918619152322",
  secondaryPhone: "+917665151817",
  whatsappUrl: "https://wa.me/message/SUCM2DBCG7WPD1"
};

/* EMAILJS: only the PUBLIC key goes here. Set the receiving email inside the EmailJS template.
   Template variables used: name, mobile, date, guests, nationality, type, shift.
   (guests and shift are optional: if those form fields are removed from the HTML, "-" is sent instead.) */
const EMAILJS = { serviceId: "service_j7eskfh", templateId: "template_w6ebk2b", publicKey: "z3fhOAPPiiDGlRKJD" };

const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const waLink = text => SITE_CONFIG.whatsappUrl + (text ? "?text=" + encodeURIComponent(text) : "");

// Apply config to links
$$("[data-tel=primary]").forEach(a => a.href = "tel:" + SITE_CONFIG.primaryPhone);
$$("[data-tel=secondary]").forEach(a => a.href = "tel:" + SITE_CONFIG.secondaryPhone);
$$("[data-wa]").forEach(a => a.href = SITE_CONFIG.whatsappUrl);
const y = $("#year"); if (y) y.textContent = new Date().getFullYear();

// Mobile menu
const burger = $(".burger"), nav = $("#nav");
if (burger && nav) {
  burger.addEventListener("click", () => {
    const o = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", o);
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  });
  $$("#nav a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }));
}

// Back to top
const topBtn = $("#top");
if (topBtn) {
  addEventListener("scroll", () => { topBtn.hidden = scrollY < 500; }, {passive:true});
  topBtn.addEventListener("click", () => scrollTo({top:0}));
}

// FAQ: keep one open at a time
$$(".faq details").forEach(d => d.addEventListener("toggle", () => {
  if (d.open) $$(".faq details").forEach(o => { if (o !== d) o.open = false; });
}));

// Booking form
const form = $("#enq"); 
if (form) {
  const dt = $("#date"), today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dt.min = today.toISOString().slice(0,10);
  const status = $("#status");
  const successMsg = $("#successMsg"), errorMsg = $("#errorMsg");
  const submitBtn = form.querySelector('button[type="submit"]');

  // Success / error cards (hidden in HTML by default)
  const showCard = card => {
    form.style.display = "none";
    successMsg.hidden = true; errorMsg.hidden = true;
    card.hidden = false;
    card.focus();
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const showForm = () => {
    successMsg.hidden = true; errorMsg.hidden = true;
    form.style.display = "";
    status.textContent = "";
  };
  const again = $("#again");
  if (again) again.addEventListener("click", showForm);

  // Only use the fields that actually exist in the HTML form.
  // (guests and shift are commented out in the HTML, so they are skipped here.)
  const FIELDS = ["name","mobile","date","guests","nationality","type","shift"].filter(k => form.elements[k]);
  const has = k => FIELDS.includes(k);

  const val = () => {
    const v = Object.fromEntries(FIELDS.map(k => [k, form.elements[k].value.trim()]));
    const e = {};
    if (!/^\p{L}[\p{L} .'-]{1,59}$/u.test(v.name)) e.name = "Enter your full name (letters only).";
    const mob = v.mobile.replace(/[\s-]/g,"");
    if (!(/^[6-9]\d{9}$/.test(mob) || /^\+\d{8,15}$/.test(mob))) e.mobile = "Enter a valid 10-digit Indian mobile number, or a number with country code (e.g. +44...).";
    if (!v.date || v.date < dt.min) e.date = "Choose today or a future date.";
    if (has("guests") && !(+v.guests >= 1 && +v.guests <= 20)) e.guests = "Enter 1 to 20 guests.";
    if (!v.nationality) e.nationality = "Select nationality (Indian or Foreign national).";
    if (!v.type) e.type = "Select a safari type.";
    if (has("shift") && !v.shift) e.shift = "Select a shift.";
    if (has("guests") && v.type === "Gypsy" && +v.guests > 6) e.guests = "A Gypsy seats up to 6 guests. Please choose Canter or reduce the guests.";
    $$(".err").forEach(s => s.textContent = e[s.dataset.for] || "");
    return Object.keys(e).length ? null : v;
  };

  const msg = v => {
    const lines = [
      "Hello, I want to enquire about a Ranthambore safari.",
      "",
      `Name: ${v.name}`,
      `Mobile: ${v.mobile}`,
      `Safari Date: ${v.date}`
    ];
    if (has("guests")) lines.push(`Guests: ${v.guests}`);
    lines.push(`Nationality: ${v.nationality}`, `Safari Type: ${v.type}`);
    if (has("shift")) lines.push(`Preferred Shift: ${v.shift}`);
    lines.push("", `Website: ${SITE_CONFIG.brandName}`);
    return lines.join("\n");
  };

  $("#wa-send").addEventListener("click", () => {
    const v = val();
    if (v) open(waLink(msg(v)), "_blank", "noopener");
  });

  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const v = val();
    if (!v) { status.className = "bad"; status.textContent = "Please fix the highlighted fields."; return; }

    // If EmailJS settings are not valid, still show the error card to the visitor
    const ready = ![EMAILJS.serviceId, EMAILJS.templateId, EMAILJS.publicKey].some(x => x.startsWith("EMAILJS_"));
    if (!ready) { showCard(errorMsg); return; }

    status.className = ""; status.textContent = "Sending…";
    if (submitBtn) submitBtn.disabled = true;
    try {
      const r = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: EMAILJS.serviceId,
          template_id: EMAILJS.templateId,
          user_id: EMAILJS.publicKey,
          // guests and shift default to "-" when those fields are not in the form
          template_params: { guests: "-", shift: "-", ...v }
        })
      });
      if (!r.ok) throw new Error("EmailJS status " + r.status);
      form.reset();
      status.textContent = "";
      showCard(successMsg);
    } catch (err) {
      console.error("Enquiry send failed:", err);
      status.textContent = "";
      showCard(errorMsg);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// Hotels list + details
// const hl = $("#hotels"), hd = $("#hd");
// if (hl) {
//   $("#hmode").textContent = HOTEL_MODE === "PLACEHOLDER" ? "These are sample/placeholder listings. No hotel partnerships, prices or availability are shown or implied." : "";
//   hl.innerHTML = ["3-Star Hotels","4-Star Hotels","5-Star Hotels"].map(c => `<h2>${c}</h2>` + HOTELS.filter(h => h.stars === c).map(h => `<!-- HOTEL PLACEHOLDER: replace this card only after verified hotel information is available. -->
// <article class="card hcard"><div class="ph" role="img" aria-label="Image placeholder for ${esc(h.name)}"></div><div><h3>${esc(h.name)}</h3><p class="muted">${esc(h.stars)} · ${esc(h.location)}</p><p>${esc(h.short)}</p><p><strong>Facilities:</strong> ${esc(h.facilities)}</p><div class="cta"><a class="btn btn-a" href="/hotel-details.html?id=${encodeURIComponent(h.id)}">More Information</a><a class="btn btn-l dk" target="_blank" rel="noopener" href="${waLink("Hello, I want to enquire about: " + h.name)}">Enquire on WhatsApp</a></div></div></article>`).join("")).join("");
// }
// if (hd) {
//   const h = HOTELS.find(x => x.id === new URLSearchParams(location.search).get("id"));
//   hd.insertAdjacentHTML("beforeend", !h ? "<h1>Hotel not found</h1><p>Please choose a hotel from the catalogue.</p>" :
//     `<h1>${esc(h.name)}</h1>${HOTEL_MODE==="PLACEHOLDER"?'<p class="warn">Sample listing — details will be updated after verified hotel information is available.</p>':""}<p class="muted">${esc(h.stars)} · ${esc(h.location)}</p><h2>Overview</h2><p>${esc(h.overview)}</p><h2>Facilities</h2><p>${esc(h.facilities)}</p><h2>Room information</h2><p>${esc(h.rooms)}</p><h2>Nearby information</h2><p>${esc(h.nearby)}</p><a class="btn btn-a" target="_blank" rel="noopener" href="${waLink("Hello, I want to enquire about: " + h.name)}">Enquire on WhatsApp</a>`);
// }