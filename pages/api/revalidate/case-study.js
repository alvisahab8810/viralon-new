// pages/api/revalidate/case-study.js — rebuild the case study pages right now.
//
// HQ calls this after a case study is saved or deleted, so the change shows on
// the next page load instead of waiting out the pages' own `revalidate: 60`.
// That timer stays as the safety net for a call that never arrives.
//
// The caller proves itself with an HMAC made from NEWSLETTER_SECRET, the secret
// both apps already share. Keep the message string identical to
// viralon-payroll/utils/revalidateCaseStudy.js.
import crypto from "crypto";

const MESSAGE = "revalidate:case-study";
const SLUG = /^[a-z0-9-]+$/;

function allowed(req) {
  const expected = Buffer.from(
    crypto
      .createHmac("sha256", process.env.NEWSLETTER_SECRET)
      .update(MESSAGE)
      .digest("hex")
  );
  const given = Buffer.from(String(req.headers["x-revalidate-token"] || ""));
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }
  // No fallback secret: without a real one, anybody could make this call.
  if (!process.env.NEWSLETTER_SECRET) {
    return res.status(503).json({ success: false, message: "NEWSLETTER_SECRET is not set" });
  }
  if (!allowed(req)) {
    return res.status(401).json({ success: false, message: "Not allowed" });
  }

  const given = Array.isArray(req.body?.slugs) ? req.body.slugs : [];
  const slugs = [...new Set(given)]
    .filter((s) => typeof s === "string" && SLUG.test(s))
    .slice(0, 10);

  // The home rail and the listing draw every study, so they go too.
  const paths = [...slugs.map((s) => `/case-study/${s}`), "/case-study", "/"];
  const results = await Promise.allSettled(paths.map((p) => res.revalidate(p)));
  const failed = paths.filter((_, i) => results[i].status === "rejected");

  return res
    .status(failed.length ? 500 : 200)
    .json({ success: !failed.length, paths, failed });
}
