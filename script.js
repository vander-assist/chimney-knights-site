/* Chimney Knights site — wired to Vander Assist (tenant subdomain chimney-knights-4b608e1c) */
const CK = {
  shop: "chimney-knights-4b608e1c",
  api: "https://api.vanderassist.com",
  bookUrl: "https://app.vanderassist.com/book/chimney-knights-4b608e1c",
  phone: "+19185582802",
  phoneDisplay: "(918) 558-2802",
  // When a public form is published in Vander Assist (Forms → audience "public") AND the API sends CORS
  // headers on POST /api/f/:shop/:slug, set this to that form's slug to post there instead.
  publicFormSlug: null
};
document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
const nav = document.getElementById("nav");
document.querySelector("[data-menu]")?.addEventListener("click", () => nav.classList.toggle("open"));
function visitorKey() {
  try { let k = localStorage.getItem("ck_visitor"); if (!k) { k = "ck-" + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)); localStorage.setItem("ck_visitor", k); } return k; }
  catch { return "ck-" + Date.now(); }
}
async function postJSON(path, body) {
  const res = await fetch(CK.api + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  let data = {}; try { data = await res.json(); } catch {}
  if (!res.ok) { const e = new Error(data.error || data.message || ("HTTP " + res.status)); e.status = res.status; throw e; }
  return data;
}
/* Contact / request-service form → Vander Assist lead (service request + owner task) */
const form = document.getElementById("contact-form");
if (form) form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const status = document.getElementById("form-status");
  const f = new FormData(form);
  if (f.get("companyWebsite")) return; // honeypot
  const name = String(f.get("name") || "").trim(), phone = String(f.get("phone") || "").trim(), message = String(f.get("message") || "").trim();
  if (!name || !phone || !message) { status.className = "form-status err"; status.textContent = "Please add your name, mobile phone and a few details."; return; }
  const care = form.sms_care.checked, promo = form.sms_marketing.checked;
  const summary = [ "[Website request] " + f.get("service"), f.get("city") ? "City: " + f.get("city") : "", message,
    "SMS consent — care/updates: " + (care ? "YES" : "no") + "; promotional: " + (promo ? "YES" : "no") + " (chimneyknights.com " + new Date().toISOString() + ")" ].filter(Boolean).join("\n");
  const btn = form.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = "Sending…";
  try {
    if (CK.publicFormSlug) {
      await postJSON("/api/f/" + CK.shop + "/" + CK.publicFormSlug, { answers: { name, phone, email: f.get("email") || "", city: f.get("city") || "", service: f.get("service"), message, sms_care: care, sms_marketing: promo } });
    } else {
      await postJSON("/api/chat/" + CK.shop + "/person", { name, phone, email: String(f.get("email") || ""), message: summary, visitorKey: visitorKey() });
    }
    window.location.href = "/thank-you.html";
  } catch (e) {
    status.className = "form-status err";
    status.innerHTML = "Sorry — we couldn't send that just now. Please call or text <a href='tel:" + CK.phone + "'><strong>" + CK.phoneDisplay + "</strong></a> or <a href='" + CK.bookUrl + "'><strong>book online</strong></a>.";
    btn.disabled = false; btn.textContent = "Send request";
  }
});
/* Web chat → Vander Assist AI chat, with call/book fallback */
const panel = document.getElementById("chat-panel"), body = document.getElementById("chat-body");
document.querySelector("[data-chat-open]")?.addEventListener("click", () => { panel.classList.toggle("open"); document.getElementById("chat-input")?.focus(); });
document.querySelector("[data-chat-close]")?.addEventListener("click", () => panel.classList.remove("open"));
function addMsg(text, who, html) { const d = document.createElement("div"); d.className = "chat-msg " + who; if (html) d.innerHTML = text; else d.textContent = text; body.appendChild(d); body.scrollTop = body.scrollHeight; }
document.getElementById("chat-form")?.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const input = document.getElementById("chat-input"); const message = input.value.trim().slice(0, 300); if (!message) return;
  addMsg(message, "user"); input.value = "";
  const typing = document.createElement("div"); typing.className = "chat-msg bot"; typing.textContent = "…"; body.appendChild(typing);
  try { const r = await postJSON("/api/chat/" + CK.shop, { message, visitorKey: visitorKey() }); typing.remove(); addMsg(r.reply || "Thanks! We'll follow up shortly.", "bot"); }
  catch (e) { typing.remove(); addMsg("Our chat assistant isn't available right now. Please call or text <a href='tel:" + CK.phone + "'><strong>" + CK.phoneDisplay + "</strong></a>, <a href='" + CK.bookUrl + "'><strong>book online</strong></a>, or <a href='/contact.html'><strong>send a request</strong></a>.", "bot", true); }
});
