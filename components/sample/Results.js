// components/sample/Results.js — the card rail under the hero on /sample.
//
// This page's own band. It reads like the /paid-ads results row because the
// frame is the same family — the #EFEFF0 floor, the orange eyebrow, the orange
// half of the heading, the purple pill — but nothing is shared: its own markup,
// its own .smr-* classes and its own CSS block at the end of custome.css. The
// cards differ from that row in two ways the screenshot asks for: the artwork
// sits across the top of the card rather than on its floor, and a date tab
// straddles the bottom edge of the picture.
//
// The cards sit in a snapping scroller rather than a grid, so the row is a
// slider at every width and a fifth study can be added without the layout
// having to be rethought.
//
// Artwork is standing in from public/assets/img/our-work; swapping a file path
// below is the whole job when the real exports arrive.
import React from "react";
import Link from "next/link";

const CARDS = [
  {
    kicker: "Travel · Kashmir",
    figure: "100%",
    body: "lower cost per qualified enquiry in one season",
    client: "Tourwatchout",
    img: "/assets/img/our-work/champion-tutors.webp",
    href: "/case-study/tourwatchout",
  },
  {
    kicker: "Automotive · Car Care",
    figure: "Rs 1k",
    body: "cost per booked job, down from Rs 10,000",
    client: "Colomoto",
    img: "/assets/img/our-work/colomoto.webp",
    date: { day: "25", month: "Aug" },
    href: "/case-study/colomoto",
  },
  {
    kicker: "Real Estate · NCR",
    figure: "200%",
    body: "lower cost per qualified site visit, same budget",
    client: "Rajpreet Infra",
    img: "/assets/img/our-work/hitech.webp",
    date: { day: "05", month: "Jul" },
    href: "/case-study/rajpreet-infra",
  },
  {
    kicker: "Skincare · Marketplace",
    figure: "10x",
    body: "return on marketplace ad spend",
    client: "Episoul",
    img: "/assets/img/our-work/episoul.webp",
    date: { day: "25", month: "Aug" },
    href: "/case-study/episoul",
  },
];

// `d` is one section's stored content on a CRM-built page; /sample passes
// nothing and gets the constants above. A card stores its date as two plain
// fields rather than a nested object, because that is what an admin form can
// edit; either one present is enough to draw the tab.
export default function Results({ d = {} }) {
  const cards = d.cards?.length ? d.cards : CARDS;

  return (
    <section className="smp-results">
      <div className="container">
        <p className="smr-eyebrow">{d.eyebrow || "Lorem ipsum"}</p>

        <h2 className="smr-heading">
          {d.headA || "Lorem Ipsum Is A"}{" "}
          <span className="smr-accent">{d.accent || "Standard Placeholder"}</span>
        </h2>

        <ul className="smr-track">
          {cards.map((card) => (
            <li className="smr-card" key={card.client}>
              <div className="smr-art">
                <img src={card.img} alt="" loading="lazy" />

                {/* Only some studies carry a date, so the tab is drawn only
                    where there is one -- an empty box would read as a gap. */}
                {card.date || card.day || card.month ? (
                  <span className="smr-date">
                    <span className="smr-day">{card.date?.day || card.day}</span>
                    <span className="smr-month">{card.date?.month || card.month}</span>
                  </span>
                ) : null}
              </div>

              <div className="smr-body">
                <p className="smr-kicker">{card.kicker}</p>
                {/* The figure is the card's whole argument, so it is read as
                    part of the sentence rather than treated as decoration. */}
                <p className="smr-figure">{card.figure}</p>
                <p className="smr-line">{card.body}</p>

                <p className="smr-client">
                  Client: <span className="smr-client-name">{card.client}</span>
                </p>

                <Link href={card.href || "/case-study"} className="smr-cta">
                  Read Case Study
                  <span className="smr-arrow" aria-hidden="true">
                    &#8599;
                  </span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
