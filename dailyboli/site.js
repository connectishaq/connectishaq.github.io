// DailyBoli website: shared helpers (no libraries).
// WHATSAPP is the number customers message to sign up. It is the Meta test number for now:
// change it to the business number at launch (digits only, with country code).
const DB = {
  API: "https://ljbvhzjdgunhjwzddfmo.supabase.co/functions/v1/site-api",
  WHATSAPP: "15556411030",

  async call(action, data = {}, signedIn = false) {
    const headers = { "Content-Type": "application/json" };
    const token = signedIn ? DB.token() : "";
    if (token) headers.Authorization = "Bearer " + token;
    const res = await fetch(DB.API, { method: "POST", headers, body: JSON.stringify({ action, ...data }) });
    let body = {};
    try { body = await res.json(); } catch { /* empty */ }
    if (res.status === 401 && signedIn) DB.signOut(false);
    return { ok: res.ok, status: res.status, ...body };
  },

  // sign-in token lives in this browser only
  token() { try { const t = JSON.parse(localStorage.getItem("db_session") || "null"); return t && t.expires * 1000 > Date.now() ? t.token : ""; } catch { return ""; } },
  saveToken(token, expires) { try { localStorage.setItem("db_session", JSON.stringify({ token, expires })); } catch { /* private mode */ } },
  signOut(reload = true) { try { localStorage.removeItem("db_session"); } catch { /* */ } if (reload) location.href = "account.html"; },

  joinLink(text = "JOIN") { return `https://wa.me/${DB.WHATSAPP}?text=${encodeURIComponent(text)}`; },

  esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },

  // dates are shown in Pakistan time
  when(iso, withTime = true) {
    if (!iso) return "";
    const d = new Date(iso);
    const opts = { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" };
    if (withTime) Object.assign(opts, { hour: "numeric", minute: "2-digit" });
    return d.toLocaleString("en-GB", opts).replace(",", "");
  },
  left(iso) {
    const ms = new Date(iso) - Date.now();
    if (ms <= 0) return { text: "Closed", soon: true };
    const days = Math.floor(ms / 86400000), hours = Math.floor((ms % 86400000) / 3600000);
    if (days === 0) return { text: `${hours}h left`, soon: true };
    return { text: days === 1 ? "1 day left" : `${days} days left`, soon: days <= 3 };
  },
  // Many portals post titles in ALL CAPS. Show them in Title Case, keeping codes (IESCO, RCC, HT/LT, 72/2026-27) as they are.
  nice(text) {
    const t = String(text ?? "").trim();
    const letters = t.replace(/[^A-Za-z]/g, "");
    if (letters.length < 12 || letters.replace(/[^A-Z]/g, "").length / letters.length < 0.6) return t;
    const ACR = new Set("IESCO LESCO PESCO MEPCO FESCO GEPCO HESCO SEPCO QESCO TESCO IESCO KE NHA WAPDA NTDC PSO SNGPL SSGC OGDCL PPL PIA PTCL FBR SBP PAA HIT TMC DHQ THQ BHU RHC PPRA EPADS NIT RFP EOI RFQ ICB NCB GST KV KVA MVA LED CCTV IT PC AC DC UPS ICU CT MRI ICT CDA LDA KDA KMC MCL PHA WASA PDA NUST LUMS IBA AKU QAU FBISE CMH PAF PN GHQ PCSIR NADRA NTN ATL HEC NDMA PDMA UNDP UNICEF WHO WFP USAID GIZ JICA ADB SMBZAN NIH PIMS NICVD JPMC KP AJK GB ISB LHR KHI PSDP ADP SDG BOQ BOT EV CNG LPG HSD POL OEM SS MS GI PVC HDPE UPVC DI RCC TV".split(" "));
    const SMALL = new Set(["a", "an", "and", "as", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "with", "via", "per", "into", "x"]);
    let first = true;
    return t.split(/(\s+)/).map((w) => {
      if (/^\s+$/.test(w)) return w;
      const core = w.replace(/^[("'\[#]+|[)"'.,:;\]]+$/g, "");
      const keep = /\d/.test(core) || /[\/&]/.test(core) || ACR.has(core) || (core.length > 1 && core.length <= 4 && !/[AEIOUY]/.test(core));
      let out;
      if (/[a-z]/.test(core) && core !== "x") out = w;   // words already in normal case stay as they are
      else if (core === "X") out = w.replace("X", "x");
      else if (keep) out = w;
      else {
        const low = w.toLowerCase();
        out = !first && SMALL.has(core.toLowerCase()) ? low : low.replace(/[a-z]/, (c) => c.toUpperCase());
      }
      if (/[A-Za-z]/.test(core)) first = false;
      return out;
    }).join("");
  },
  // What visitors see after the free results: 3 blurred stand-in rows (no real tender in them) and a sign-up box.
  lockedBlock(locked, what, up = "") {
    if (!locked) return "";
    const fake = ["Supply and installation of equipment for district office", "Repair and maintenance works at government building", "Procurement of goods for the financial year 2026-27"];
    const rows = fake.map((t, i) => `<div class="lk-row" aria-hidden="true"><strong>${t}</strong><span>Department of Works · ${["Punjab", "Sindh", "Federal PPRA"][i]}</span><span>${6 + i * 3} days left · closes Jan 2027</span></div>`).join("");
    return `<div class="lk"><div class="lk-rows">${rows}</div><div class="lk-box">
      <strong>${locked.toLocaleString()} more ${DB.esc(what)} open right now</strong>
      <p>Get every one of them on WhatsApp: only your trades, every morning by 8, with closing-date changes and reminders.</p>
      <a class="btn" data-join href="${DB.joinLink()}" target="_blank" rel="noopener">Start 7-day free trial</a>
      <span>Already a customer? <a href="${up}account.html">Sign in</a> to see all of them here.</span></div></div>`;
  },
  logo: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>',
  // "Bidding documents" link: the official page we read the tender from
  officialName(source) {
    return { ppra: "PPRA (EPMS)", sindh: "Sindh EPADS", kp: "KP EPADS", punjab: "PPRA Punjab", balochistan: "BPPRA",
             ajk: "AJ&K PPRA", gb: "GB PPRA", worldbank: "World Bank", orgs: "the organisation's website",
             newspaper: "the newspaper page" }[source] || "the official page";
  },
};

// Every page: WhatsApp links get the right number, and the header shows "My account" when signed in.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-join]").forEach((a) => { a.href = DB.joinLink(a.dataset.join || "JOIN"); a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll(".brand i").forEach((i) => { i.innerHTML = DB.logo; });
  if (DB.token()) document.querySelectorAll("[data-signin]").forEach((a) => { a.textContent = "My account"; });
});
