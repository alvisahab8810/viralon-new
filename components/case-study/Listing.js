// components/case-study/Listing.js — the index at /case-study: every study
// published from the payroll admin (Website → Case Studies), newest-first
// behind whatever order the home rail was given.
//
// The banner is the design's; every published study is shown, with no filter
// chips or search box above the grid.
//
// Like the rest of components/case-study/*, this is the site's look copied
// rather than a shared section reused: the cards are drawn from database
// records, and a shared component would carry an edit here onto pages that
// have to stay fixed. Styles live at the end of custome.css, responsive steps
// at the end of responsive.css, every rule prefixed .csl- because style.css
// sets `.bg-dark h1..h6 { color: white }`.
import React from "react";
import Link from "next/link";

import Form from "../home/Form";
import { caseStudyImage } from "../../utils/caseStudyImage";

const HERO_IMAGE = "/assets/others/case-study-hero.webp";

// How many cards go by before the query panel is dropped into the grid. Two
// rows of four, which is what the design shows.
const CTA_EVERY = 8;

const summary = (study) => study?.home?.body || study?.hero?.intro || "";

// The grid is cut into runs of CTA_EVERY so the panel can sit between them.
function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

export default function Listing({ studies = [] }) {
  const runs = chunk(studies, CTA_EVERY);

  return (
    <>
      <section className="csl-hero">
        <img alt="" className="csl-hero-banner" src={HERO_IMAGE} />
        <div className="container">
          <h1 className="csl-hero-title">Case Studies</h1>
          <p className="csl-hero-intro">
            Explore our portfolio of transformative design projects that have
            helped brands stand out and achieve exceptional results.
          </p>
        </div>
      </section>

      <section className="csl-section">
        {studies.length ? (
          runs.map((run, i) => (
            <React.Fragment key={i}>
              <div className="container">
                <div className="csl-grid">
                  {run.map((study) => {
                    const img = caseStudyImage(study);
                    const body = summary(study);
                    const stats = (study.hero?.stats || []).slice(0, 3);
                    return (
                      <Link
                        className="csl-card"
                        href={`/case-study/${study.slug}`}
                        key={study.slug}
                      >
                        <span className="csl-media">
                          {img ? (
                            <img alt={study.brandName || "Case study"} src={img} />
                          ) : null}
                        </span>

                        <span className="csl-body">
                          <span className="csl-card-head">
                            <span className="csl-card-title">
                              {study.brandName}
                            </span>
                            <span className="csl-arrow" aria-hidden="true">
                              ↗
                            </span>
                          </span>

                          {body ? <span className="csl-text">{body}</span> : null}

                          {study.tags?.length ? (
                            <span className="csl-tags">
                              {study.tags.slice(0, 3).map((tag) => (
                                <span className="csl-tag" key={tag}>
                                  {tag}
                                </span>
                              ))}
                            </span>
                          ) : null}

                          {stats.length ? (
                            <span className="csl-stats">
                              {stats.map((stat) => (
                                <span className="csl-stat" key={stat.label}>
                                  <span className="csl-stat-value">
                                    {stat.value}
                                  </span>
                                  <span className="csl-stat-label">
                                    {stat.label}
                                  </span>
                                </span>
                              ))}
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* The panel breaks the grid up every two rows. The last run is
                  left alone: the page already closes with one. */}
              {i < runs.length - 1 ? (
                <div className="csl-query">
                  <Form />
                </div>
              ) : null}
            </React.Fragment>
          ))
        ) : (
          // Nothing is published yet; an empty grid reads as a broken layout.
          <div className="container">
            <p className="csl-empty">
              The first write-ups are being finished. In the meantime,{" "}
              <Link href="/contact-us">tell us what you are working on</Link>.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
