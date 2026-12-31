// components/jobs/detail/JobPage.js — the whole /jobs/<role> page.
//
// Two sources feed it. `post` is the role (CRM → HR → Job Positions) and
// `sections` is what every role shares (CRM → Website → Pages → Job page,
// utils/pageSchemas/jobDetail.js). A fact nobody has filled in is left out, or
// taken from the post's long-form text; nothing is ever made up here.
//
// The site header and footer are put around it by pages/jobs/[slug].js.
// Styles are at the end of custome.css and responsive.css, prefixed .jobp.
import React, { useCallback, useEffect, useRef, useState } from "react";
import ApplyForm from "./ApplyForm";
import Icon from "./Icon";
import JobModal from "./JobModal";
import jobDetail from "../../../utils/pageSchemas/jobDetail";

const defaults = (type) => jobDetail.SECTION_MAP[type].d;
const CARD_ICONS = ["building", "graph", "people"];

// Posts are saved in capitals ("SEO EXECUTIVE"); the design sets them in title
// case. Short words are left alone when they are abbreviations.
const SMALL = { AND: "and", OF: "of", FOR: "for", THE: "the" };
const titleCase = (title) =>
  title !== title.toUpperCase()
    ? title
    : title
        .split(/\s+/)
        .map((w) => SMALL[w] || (w.length <= 3 ? w : w[0] + w.slice(1).toLowerCase()))
        .join(" ");

function splitName(title) {
  const words = titleCase(title.trim()).split(/\s+/);
  const accent = words.pop();
  return { lead: words.join(" "), accent, full: [...words, accent].join(" ") };
}

function Point({ icon, title, text }) {
  if (!title && !text) return null;
  return (
    <li>
      <span className="jobp-point-icon">
        <Icon name={icon} />
      </span>
      <span>
        <b>{title}</b> {text}
      </span>
    </li>
  );
}

function Hero({ post, d, name, onOpen, whatsappUrl }) {
  const facts = [
    ["Salary", post.salary || d.salary],
    ["Experience", post.experience],
    ["Where", [post.location, post.jobType?.toLowerCase()].filter(Boolean).join(", "), "jobp-wide"],
    ["Type", post.jobType, "jobp-phone"],
  ].filter(([, value]) => value);
  // The role's own best thing, or the shared line until it has one.
  const usp = post.uspTitle || post.uspText ? [post.uspTitle, post.uspText] : [d.p2Title, d.p2Text];
  const longest = Math.max(name.lead.length, name.accent.length);

  return (
    <section className="jobp-hero container jobp-wrap">
      <div className="jobp-intro">
        <div className="jobp-status">
          <span className="jobp-hiring">
            NOW HIRING
            {post.location && <span className="jobp-phone"> · {post.location.toUpperCase()}</span>}
          </span>
          <span className="jobp-posted jobp-wide">Posted {post.posted}</span>
        </div>
        <div className="jobp-title">
          <h1 className={longest > 12 ? "is-long" : undefined}>
            {name.lead && <span className="jobp-title-lead">{name.lead} </span>}
            <span className="jobp-title-accent">{name.accent}</span>
          </h1>
          <p>
            {d.lead} {post.lead}
          </p>
        </div>
        {facts.length > 0 && (
          <dl className="jobp-facts">
            {facts.map(([label, value, only]) => (
              <div key={label} className={only}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="jobp-points jobp-wide">
          <Point icon="globe" title={d.p1Title} text={d.p1Text} />
          <Point icon="chart" title={usp[0]} text={usp[1]} />
          <Point icon="dollar" title={d.p3Title} text={d.p3Text} />
        </ul>
        <button type="button" className="jobp-jd" onClick={onOpen}>
          <Icon name="doc" />
          View full job description
          <span className="jobp-wide">{post.readMinutes} min read</span>
        </button>
      </div>
      <ApplyForm post={post} days={d.replyDays} whatsappUrl={whatsappUrl} />
    </section>
  );
}

function Why({ post, d, name }) {
  const own = { figure: post.statFigure, label: post.statLabel, text: post.statText };
  // A role's own figure takes the place of the shared third one.
  const stats = own.figure ? [...(d.stats || []).slice(0, 2), own] : d.stats || [];

  return (
    <section className="jobp-why">
      <div className="container jobp-wrap">
        <div className="jobp-why-head">
          <h2>
            Why {post.rolePlural || `${name.full}s`} Pick <span>Viralon</span>
          </h2>
          <p className="jobp-wide">{d.note}</p>
        </div>
        <ul className="jobp-stats">
          {stats.map((s, i) => (
            <li key={i}>
              <strong>{s.figure}</strong>
              <b>{s.label}</b>
              <span className="jobp-wide">{s.text}</span>
            </li>
          ))}
        </ul>
        <ul className="jobp-perks jobp-wide">
          {(d.cards || []).map((c, i) => (
            <li key={i}>
              <i>
                <Icon name={CARD_ICONS[i % CARD_ICONS.length]} size={24} />
              </i>
              <div>
                <b>{c.title}</b>
                <span>{c.text}</span>
              </div>
            </li>
          ))}
        </ul>
        {d.summary && (
          <div className="jobp-summary jobp-phone" dangerouslySetInnerHTML={{ __html: d.summary }} />
        )}
      </div>
    </section>
  );
}

function Role({ post, d, onOpen }) {
  const notFor = [d.notFor, ...(post.notFitPoints || [])].filter(Boolean);
  const loves = post.fitPoints?.length > 0;
  const good = loves ? post.fitPoints : post.offerLines;

  return (
    <section className="jobp-role container jobp-wrap">
      <div className="jobp-role-head">
        <h2>
          The Role In <span>30 Seconds</span>
        </h2>
        <button type="button" className="jobp-readmore" onClick={onOpen}>
          <Icon name="doc" size={18} />
          Read the full job description
        </button>
      </div>
      <div className="jobp-role-grid">
        {post.tasks.length > 0 && (
          <ol className="jobp-tasks">
            {post.tasks.map((t, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  {t.title && <b>{t.title}</b>}
                  {t.text && <p>{t.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
        <div className="jobp-fit">
          {good.length > 0 && (
            <div className="jobp-fit-yes">
              <h3>{loves ? "You'll love it here if" : "What We Offer"}</h3>
              <ul>
                {good.map((x, i) => (
                  <li key={i}>
                    <i>
                      <Icon name="check" size={13} />
                    </i>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {notFor.length > 0 && (
            <div className="jobp-fit-no">
              <h3>It&apos;s not for you if</h3>
              <ul>
                {notFor.map((x, i) => (
                  <li key={i}>
                    <i>
                      <Icon name="close" size={13} />
                    </i>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// Three in a row on a wide screen. On a phone the row becomes a slider: it moves
// on by itself until somebody swipes it or picks a dot.
function Photos({ photos }) {
  const row = useRef(null);
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  const count = photos.length;

  const go = useCallback((i, behavior = "smooth") => {
    const el = row.current;
    const slide = el?.children[i];
    if (slide) el.scrollTo({ left: slide.offsetLeft - el.children[0].offsetLeft, behavior });
  }, []);

  useEffect(() => {
    if (touched || count < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => {
      const el = row.current;
      if (el && el.scrollWidth > el.clientWidth + 1) go((at + 1) % count);
    }, 3500);
    return () => clearTimeout(timer);
  }, [at, touched, count, go]);

  const onScroll = () => {
    const el = row.current;
    const step = count > 1 ? el.children[1].offsetLeft - el.children[0].offsetLeft : 0;
    if (step) setAt(Math.min(count - 1, Math.round(el.scrollLeft / step)));
  };

  return (
    <div className="jobp-slider">
      <div
        className="jobp-photos"
        ref={row}
        onScroll={onScroll}
        onPointerDown={() => setTouched(true)}
      >
        {photos.map(([src, alt]) => (
          <img key={alt} src={src} alt={alt} loading="lazy" />
        ))}
      </div>
      {count > 1 && (
        <div className="jobp-dots jobp-phone">
          {photos.map(([, alt], i) => (
            <button
              key={alt}
              type="button"
              aria-label={`Photo ${i + 1}: ${alt}`}
              aria-current={i === at ? "true" : undefined}
              onClick={() => {
                setTouched(true);
                go(i);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Steps({ post, d, name }) {
  const photos = [
    [d.photoTeam, "Team at work"],
    [post.teamPhoto || d.photoThis, "Team meeting"],
    [d.photoOffice, "Office"],
  ].filter(([src]) => src);

  return (
    <section className="jobp-steps-band container jobp-wrap">
      <h2>
        {d.days ? (
          <>
            From Apply To Offer In <span>{d.days} Days</span>
          </>
        ) : (
          <>
            From Apply To <span>Offer</span>
          </>
        )}
      </h2>
      <ol className="jobp-steps">
        {(d.steps || []).map((s, i) => (
          <li key={i}>
            <small>{s.label}</small>
            <b>{s.title}</b>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      {photos.length > 0 && <Photos photos={photos} />}
    </section>
  );
}

function Answers({ faq, d }) {
  const items = (faq?.items || []).filter((it) => it?.question && it?.answer);
  if (!items.length) return null;
  return (
    <section className="jobp-answers container jobp-wrap">
      <h2>
        {d.title} <span>{d.accent}</span>
      </h2>
      <ul>
        {items.map((it, i) => (
          <li key={i}>
            <h3>{it.question}</h3>
            <div dangerouslySetInnerHTML={{ __html: it.answer }} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Closing({ post, d }) {
  return (
    <section className="jobp-closing">
      <div className="container jobp-wrap">
        <div>
          <h2>{post.closingLine || d.title}</h2>
          <p>{d.note}</p>
        </div>
        <a href="#apply">{d.button}</a>
      </div>
    </section>
  );
}

const BANDS = { why: Why, role: Role, steps: Steps, answers: Answers, closing: Closing };

export default function JobPage({ post, faq, sections }) {
  const [open, setOpen] = useState(false);
  const [formSeen, setFormSeen] = useState(false);
  const page = useRef(null);
  const name = splitName(post.title);

  const show = useCallback(() => setOpen(true), []);
  const hide = useCallback(() => setOpen(false), []);
  const apply = (e) => {
    e.preventDefault();
    setOpen(false);
    // After the pop-up has let go of the page and handed focus back.
    setTimeout(() => {
      document.getElementById("apply")?.scrollIntoView({ block: "start" });
      document.querySelector("#apply input")?.focus({ preventScroll: true });
    }, 0);
  };

  // The phone bar would sit on top of the form's own button, so it steps aside
  // while the form is on screen.
  useEffect(() => {
    const form = page.current?.querySelector("#apply");
    if (!form || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setFormSeen(entry.isIntersecting));
    io.observe(form);
    return () => io.disconnect();
  }, []);

  // The form and the pop-up are not optional; the bands between them can be
  // moved or switched off in the CRM.
  const data = (type) => ({
    ...defaults(type),
    ...sections.find((s) => s.type === type)?.data,
  });
  const top = data("apply");
  const whatsappUrl = `https://wa.me/${top.whatsapp.replace(/\D/g, "")}`;

  return (
    <div className="jobp" ref={page}>
      <main>
        <Hero post={post} d={top} name={name} onOpen={show} whatsappUrl={whatsappUrl} />
        {sections.map((s) => {
          const Band = BANDS[s.type];
          if (!Band || s.on === false) return null;
          return (
            <Band
              key={s.id}
              post={post}
              faq={faq}
              name={name}
              onOpen={show}
              d={{ ...defaults(s.type), ...s.data }}
            />
          );
        })}
      </main>

      <div className={`jobp-bar${formSeen ? " is-hidden" : ""}`}>
        <div>
          <b>{name.full}</b>
          {post.salary || [post.location, post.jobType].filter(Boolean).join(" · ")}
        </div>
        <a href="#apply">Apply now</a>
      </div>

      {open && (
        <JobModal post={post} name={name} shared={data("popup")} onClose={hide} onApply={apply} />
      )}
    </div>
  );
}
