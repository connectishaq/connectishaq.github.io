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
  if (DB.token()) document.querySelectorAll("[data-signin]").forEach((a) => { a.textContent = "My account"; });
});
