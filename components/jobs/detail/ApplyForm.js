// components/jobs/detail/ApplyForm.js — "Apply in 60 seconds".
//
// Posts to /api/careers/apply, the same endpoint the old form used, so every
// application still lands in the CRM under HR → Careers. The CV is optional,
// but a portfolio link or a CV has to be there: with neither, there is nothing
// to look at. The API checks the same rule.
import React, { useState } from "react";
import { toast } from "react-hot-toast";
import Icon from "./Icon";

const MAX_CV = 5 * 1024 * 1024;

// "+91 98765 43210", "098765 43210" and "9876543210" are all the same number.
function indianMobile(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits.length === 10 ? digits : "";
}

export default function ApplyForm({ post, days, whatsappUrl }) {
  const [cvName, setCvName] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const fieldCount = post.roleQuestion ? 5 : 4;
  const inDays = days ? ` within ${days} working days` : "";

  const pickCv = (e) => {
    const file = e.target.files?.[0];
    if (file && !/\.pdf$/i.test(file.name)) {
      toast.error("The CV has to be a PDF.");
      e.target.value = "";
    } else if (file && file.size > MAX_CV) {
      toast.error("The CV must be under 5MB.");
      e.target.value = "";
    }
    setCvName(e.target.files?.[0]?.name || "");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const body = new FormData(form);
    const cv = body.get("resume");

    const mobile = indianMobile(body.get("mobile"));
    if (!mobile) {
      toast.error("Please enter a 10 digit WhatsApp number.");
      form.elements.mobile.focus();
      return;
    }
    if (!body.get("portfolioLink").trim() && !cv?.size) {
      toast.error("Please add a portfolio link or upload your CV.");
      form.elements.portfolioLink.focus();
      return;
    }

    body.set("mobile", mobile);
    body.set("appliedPosition", post.title);
    if (!cv?.size) body.delete("resume");
    if (post.roleQuestion) body.set("roleQuestion", post.roleQuestion);

    setSending(true);
    setSent(false);
    try {
      const res = await fetch("/api/careers/apply", { method: "POST", body });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || "Submission failed!");
      toast.success("Application submitted!");
      form.reset();
      setCvName("");
      setSent(true);
    } catch (err) {
      toast.error(err.message || "Error submitting form.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form id="apply" className="jobp-form" onSubmit={submit}>
      <div className="jobp-form-head">
        <h2>
          Apply in <span>60 seconds</span>
        </h2>
        <span className="jobp-form-pill jobp-wide">No cover letter</span>
        <span className="jobp-form-pill jobp-phone">{fieldCount} fields</span>
      </div>
      <p className="jobp-form-note jobp-wide">
        We read every application and reply{inDays}, yes or no.
      </p>

      <div className="jobp-form-pair">
        <label>
          Full name
          <input name="name" type="text" placeholder="Your name" autoComplete="name" required />
        </label>
        <label>
          WhatsApp number
          <input name="mobile" type="tel" placeholder="+91" autoComplete="tel" required />
        </label>
      </div>
      <label>
        Email
        <input name="email" type="email" placeholder="you@email.com" autoComplete="email" required />
      </label>
      <label>
        {post.portfolioLabel || "Portfolio Link"}
        <input
          name="portfolioLink"
          type="text"
          inputMode="url"
          autoCapitalize="none"
          placeholder={post.portfolioHint || "https://"}
        />
      </label>
      {post.roleQuestion && (
        <label>
          {post.roleQuestion}
          <textarea name="roleAnswer" rows={2} maxLength={2000} placeholder="One line is fine" />
        </label>
      )}
      <label className="jobp-cv">
        <Icon name="upload" />
        <span>{cvName || "Upload CV (PDF, optional)"}</span>
        <input name="resume" type="file" accept=".pdf,application/pdf" onChange={pickCv} />
      </label>

      <button type="submit" className="jobp-send" disabled={sending}>
        {sending ? "SENDING…" : "SEND MY APPLICATION"}
      </button>
      <p className="jobp-form-foot" role="status">
        {sent && (
          <b>
            Application submitted. We&apos;ll reply{inDays}, yes or no.
          </b>
        )}
      </p>
      <p className="jobp-form-foot">
        Questions first?{" "}
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          Message the team on WhatsApp
        </a>
      </p>
      <p className="jobp-form-foot jobp-phone">We reply{inDays}, yes or no.</p>
    </form>
  );
}
