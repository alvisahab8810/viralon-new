// components/jobs/detail/JobModal.js — the full job description, as a pop-up.
//
// Everything the old page printed in one long column is in here: the post's own
// long-form fields, plus the "At A Glance" cards every role shares. A field may
// be editor HTML, a plain string or (older posts) an array of strings.
import React, { useEffect, useRef } from "react";
import Icon from "./Icon";

const hasContent = (v) =>
  Array.isArray(v)
    ? v.length > 0
    : String(v || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim() !== "";

function Block({ title, value }) {
  if (!hasContent(value)) return null;
  return (
    <section>
      <h3>{title}</h3>
      {Array.isArray(value) ? (
        <ul>
          {value.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      ) : value.includes("<") ? (
        <div dangerouslySetInnerHTML={{ __html: value }} />
      ) : (
        <p>{value}</p>
      )}
    </section>
  );
}

export default function JobModal({ post, name, shared, onClose, onApply }) {
  const box = useRef(null);

  // Esc closes, Tab stays inside, the page behind holds still, and focus goes
  // back to the button that opened it.
  useEffect(() => {
    const opener = document.activeElement;
    const root = document.documentElement;
    box.current?.focus();
    root.classList.add("jobp-lock");

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !box.current) return;
      const stops = box.current.querySelectorAll("a[href], button, [tabindex='0']");
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === box.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.classList.remove("jobp-lock");
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const chips = [
    post.jobType,
    post.location && `${post.location}, in office`,
    post.experience,
    post.qualification,
  ].filter(Boolean);

  return (
    <div className="jobp-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="jobp-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Full job description"
        tabIndex={-1}
        ref={box}
      >
        <div className="jobp-modal-head">
          <div>
            <span className="jobp-modal-kicker">FULL JOB DESCRIPTION</span>
            <h2>
              {name.lead} <span>{name.accent}</span>
            </h2>
            <ul className="jobp-chips">
              {chips.map((chip) => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          </div>
          <button type="button" className="jobp-modal-x" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="jobp-modal-body" tabIndex={0} role="region" aria-label="Job description text">
          <Block title="About Us" value={post.aboutUs} />
          <Block title="Job Overview" value={post.jobOverview} />
          <Block title="Key Responsibilities" value={post.responsibilities} />
          <Block title="Required Qualifications" value={post.requiredQualifications} />
          <Block title="What We Offer" value={post.whatWeOffer} />
          {shared.cards?.length > 0 && (
            <section>
              <h3>Viralon At A Glance</h3>
              <ul className="jobp-glance">
                {shared.cards.map((card, i) => (
                  <li key={i}>
                    <b>{card.title}</b>
                    {card.text}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Block title="How To Apply" value={post.howToApply} />
        </div>

        <div className="jobp-modal-foot">
          <span>{shared.note}</span>
          <div>
            <button type="button" className="jobp-modal-close" onClick={onClose}>
              Close
            </button>
            <a href="#apply" className="jobp-modal-apply" onClick={onApply}>
              APPLY NOW
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
