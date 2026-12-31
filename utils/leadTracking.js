// utils/leadTracking.js — the two things every lead form does besides saving:
// remember where the visitor came from, and announce the conversion.
//
// components/home/Form.js (the popup / "READY TO COLLABORATE?" form) carries its
// own copy of this logic and is deliberately left alone. This module exists so
// the contact page's form behaves identically without that file being edited.

/* Ad click ids + UTM tags from the landing URL, remembered for the session so
   they still travel with the lead if the visitor browses a few pages first.
   They go to the CRM with the lead and into the dataLayer for GTM. */
export function readSource() {
  if (typeof window === "undefined") return {};
  let stored = {};
  try { stored = JSON.parse(sessionStorage.getItem("vl_src") || "{}"); } catch { }
  const p = new URLSearchParams(window.location.search);
  const get = (k, was) => p.get(k) || was || "";
  const src = {
    gclid:       get("gclid", stored.gclid),
    fbclid:      get("fbclid", stored.fbclid),
    utmSource:   get("utm_source", stored.utmSource),
    utmMedium:   get("utm_medium", stored.utmMedium),
    utmCampaign: get("utm_campaign", stored.utmCampaign),
    utmTerm:     get("utm_term", stored.utmTerm),
    utmContent:  get("utm_content", stored.utmContent),
    landingPage: stored.landingPage || window.location.pathname,
    referrer:    stored.referrer || document.referrer || "",
  };
  try { sessionStorage.setItem("vl_src", JSON.stringify(src)); } catch { }
  return src;
}

const getCookie = (n) =>
  document.cookie.split("; ").find((c) => c.startsWith(n + "="))?.split("=").slice(1).join("=") || "";

const sha256 = async (text) => {
  if (!text) return "";
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return ""; // no crypto.subtle off https — a lead must still go through
  }
};

const newId = () => {
  try { return crypto.randomUUID(); }
  catch { return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`; }
};

// Digits with the country code in front, once: 919876543210. The /your-brands-bff
// forms take free text, so a typed +91 or a leading 0 is dropped first.
const fullPhone = (phone, countryCode) => {
  let d = String(phone || "").replace(/\D/g, "").replace(/^0+/, "");
  const cc = String(countryCode || "91").replace(/\D/g, "");
  if (cc === "91" && d.length === 12 && d.startsWith("91")) d = d.slice(2);
  return d ? cc + d : "";
};

/* What server tracking needs, read at the moment of submit. The whole object is
   posted with the lead (the CRM uses it again when the lead is Qualified or
   Won), and fireLead sends the same event_id to GTM so Meta counts the browser
   and the server copy as one lead. */
export async function getTracking({ email, phone, countryCode = "91", fbclid } = {}) {
  const click = fbclid || readSource().fbclid;
  return {
    event_id: newId(),
    fbp: getCookie("_fbp"),
    fbc: getCookie("_fbc") || (click ? `fb.1.${Date.now()}.${click}` : ""),
    ga_client_id: getCookie("_ga").split(".").slice(-2).join("."),
    page_url: window.location.href,
    em_hash: await sha256(String(email || "").trim().toLowerCase()),
    ph_hash: await sha256(fullPhone(phone, countryCode)),
  };
}

/* Conversion signal: one viralon_lead per saved lead, only after the API said
   success. GTM (GTM-TFHSH9W4) turns it into the Meta / Google Ads / GA4 events,
   so nothing calls fbq or gtag directly — that would count the lead twice.
   GTM reads these exact names; only hashed email and phone go in. */
export function fireLead(tracking, { lead_id = "", running_ads = "" } = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "viralon_lead",
      event_id: tracking.event_id,
      lead_id,
      running_ads,
      em_hash: tracking.em_hash,
      ph_hash: tracking.ph_hash,
    });
  } catch { }
}

/* The one qualifying question every form asks. Same wording and same order in
   all three (popup, contact page, blog sidebar), so the CRM sees one answer
   set and not three. */
export const RUNNING_ADS_LABEL = "Are you running ads at the moment?";

export const RUNNING_ADS = [
  "Yes, ourselves",
  "Yes, through an agency",
  "Not yet",
];
