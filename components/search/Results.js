// components/search/Results.js — "Not Just Numbers" on /search.
//
// Structurally the brand page's "Why it matters" band: same #EFEFF0 ground,
// same 55/60 heading, same three white cards with the artwork bled to the card
// edges and a blue pill pinned bottom-right. The one real difference is the
// head of each card — a large orange figure instead of a short title.
//
// It carries its own .search-results / .sr- prefix rather than borrowing the
// brand page's .brand-why / .bw- classes. The two sections look alike today,
// but they are separate pages with separate sign-off, and sharing the classes
// would mean a card-height tweak here silently moved /brand as well. The cost
// is a duplicated block of CSS; the benefit is that either page can be tuned
// without touching the other.
//
// The figures are the copy's whole argument, so they are read aloud as part of
// the sentence rather than being decorative — no aria-hidden on them.
//
// Styles are at the end of custome.css, responsive steps at the end of
// responsive.css. Artwork is the Figma export in public/assets/others —
// transparent PNGs 558 wide, so it is contained and bottom-aligned, not
// cropped to fill.
import React from "react";
import Link from "next/link";
import SliderNav, { useSliderTrack } from "../home/SliderNav";

// The copy the page ships with; a stored band overrides a line at a time.
const COPY = {
  eyebrow: "Results",
  headA: "Not Just Numbers",
  accent: "Measured Results",
  ctaText: "Have a look",
};

const CARDS = [
  {
    figure: "240%",
    body:
      "People who already know why you are worth choosing convert at a different rate. Same budget, lower cost per enquiry.",
    img: "/assets/others/figure1.png",
    href: "/case-study",
  },
  {
    figure: "125%",
    body:
      "When price is the first question, nothing else was given to decide on. Brand is what gives them something else.",
    img: "/assets/others/figure2.png",
    href: "/case-study",
  },
  {
    figure: "250%",
    body:
      "Consistency across every touchpoint is what turns a buyer into someone who recommends you.",
    img: "/assets/others/figure3.png",
    href: "/case-study",
  },
];

export default function Results({ d = {} }) {
  const c = { ...COPY };
  for (const k of Object.keys(COPY)) if (d[k]) c[k] = d[k];
  const cards = d.cards?.length ? d.cards : CARDS;

  // On a phone the cards become the same swipeable rail the homepage uses,
  // arrows and all. The hooks run at every width; only CSS decides whether the
  // list is a grid or a scroller, so nothing changes on desktop.
  const { trackRef, atStart, atEnd, updateEdges, scrollByCard } =
    useSliderTrack(".sr-card");

  return (
    <section className="search-results">
      <div className="container">
        <p className="sr-eyebrow">{c.eyebrow}</p>

        <h2 className="sr-heading">
          {c.headA} <span className="sr-accent">{c.accent}</span>
        </h2>

        <ul className="sr-cards" ref={trackRef} onScroll={updateEdges}>
          {cards.map((card, i) => (
            <li className="sr-card" key={i}>
              <p className="sr-figure">{card.figure}</p>
              <p className="sr-card-body">{card.body}</p>

              <div className="sr-card-art">
                <img src={card.img} alt="" loading="lazy" />
              </div>

              {/* Sits over the artwork, pinned to the bottom of the card, so
                  every button lines up across the row whatever the copy does. */}
              <Link href={card.href || "#"} className="sr-card-cta">
                {c.ctaText}
                <span className="sr-card-arrow" aria-hidden="true">
                  &#8599;
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Phone only -- `.sr-nav-below` is display:none above 560, where the
            cards are a grid and there is nothing to scroll. */}
        <div className="sr-nav-below">
          <SliderNav atStart={atStart} atEnd={atEnd} onScroll={scrollByCard} />
        </div>
      </div>
    </section>
  );
}
