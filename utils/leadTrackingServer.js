// utils/leadTrackingServer.js — the tracking block saved with every lead.
// The visitor's IP, browser and Facebook ids exist only while they are on the
// site, so they are kept with the lead; HQ sends them on when the lead's status
// changes (viralon-payroll/utils/serverTracking.js).
import { isIP } from "net";

const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function leadTracking(req) {
  const t = req.body?.tracking || {};
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim()
    || req.socket?.remoteAddress || "";
  return {
    event_id:     text(t.event_id, 100),
    fbc:          text(t.fbc, 1000),
    fbp:          text(t.fbp, 200),
    ga_client_id: text(t.ga_client_id, 100),
    page_url:     text(t.page_url, 2000),
    client_ip:    isIP(ip) ? ip : "",
    user_agent:   text(req.headers["user-agent"], 1000),
  };
}
