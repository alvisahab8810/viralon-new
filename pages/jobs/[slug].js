// pages/jobs/[slug].js — one open role.
//
// The role comes from the shared DB (CRM → HR → Job Positions). The words and
// photos every role shares come from the "job-detail" page record (CRM →
// Website → Pages → Job page), and the questions from the careers FAQ set.
// Long-form fields may be rich-text HTML (from the admin editor) or legacy
// plain strings / arrays (seed data); the pop-up renders both.
import React from "react";
import Topbar from "../../components/header/Header";
import Offcanvas from "../../components/header/Offcanvas";
import Footer from "../../components/footer/Footer";
import JobPage from "../../components/jobs/detail/JobPage";
import dbConnect from "../../utils/dbConnect";
import JobPost from "../../models/JobPost";
import { getPageFaq } from "../../utils/pageFaq";
import { getSiteSections } from "../../utils/sitePageContent";

export default function JobDetail({ post, faq, sections }) {
  return (
    <div className="jobp-page">
      <Topbar />
      <Offcanvas />
      {/* Keyed so moving between two roles starts with an empty form. */}
      <JobPage key={post.slug} post={post} faq={faq} sections={sections} />
      <Footer />
    </div>
  );
}

// Heal docs saved through a stale [String] schema, which cast editor HTML
// into a one-element array — join back into a single HTML string so it
// renders as real markup instead of literal text.
const unwrapRich = (v) => {
  let out =
    Array.isArray(v) && v.some((x) => typeof x === "string" && x.includes("<"))
      ? v.join("")
      : v;
  if (typeof out === "string") {
    // The admin editor wraps list-item text in <p>, which our CSS would give
    // paragraph margins — unwrap so bullets space exactly like the old markup.
    out = out
      .replace(/<li><p>/g, "<li>")
      .replace(/<\/p><\/li>/g, "</li>")
      .replace(/<\/p><p>(?=[^<]*<\/li>)/g, "<br>");
  }
  return out;
};
const RICH_FIELDS = [
  "aboutUs", "jobOverview", "howToApply",
  "responsibilities", "requiredQualifications", "whatWeOffer",
];

// A rich field as plain lines, one per bullet or paragraph.
const toLines = (v) =>
  (Array.isArray(v) ? v.join("\n") : String(v || ""))
    .replace(/<\/(li|p|div|h[1-6])>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

// What the short bands show when the CRM's own short fields are empty: the
// role's existing long-form text, never an invented line.
function withFallbacks(post) {
  const words = RICH_FIELDS.flatMap((f) => toLines(post[f])).join(" ").split(/\s+/).length;
  const firstLine = toLines(post.jobOverview)[0] || "";
  return {
    ...post,
    lead: post.lead || firstLine.match(/^.*?[.!?](?=\s|$)/)?.[0] || firstLine,
    tasks: post.tasks?.length
      ? post.tasks.slice(0, 6)
      : toLines(post.responsibilities).slice(0, 6).map((text) => ({ title: "", text })),
    offerLines: toLines(post.whatWeOffer),
    readMinutes: Math.max(1, Math.round(words / 200)),
    // Formatted here so the server and the browser print the same date.
    posted: new Date(post.createdAt).toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
    }),
  };
}

export async function getServerSideProps({ params }) {
  try {
    await dbConnect();
    const post = await JobPost.findOne({ slug: params.slug, status: "open" }).lean();
    if (!post) return { notFound: true };
    for (const f of RICH_FIELDS) post[f] = unwrapRich(post[f]);
    const [faq, sections] = await Promise.all([
      // Every role shares the careers FAQ set (Website → FAQs → career).
      getPageFaq("career"),
      getSiteSections("job-detail"),
    ]);
    return { props: { post: JSON.parse(JSON.stringify(withFallbacks(post))), faq, sections } };
  } catch {
    return { notFound: true };
  }
}
