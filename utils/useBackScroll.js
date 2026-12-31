import { useEffect } from "react";
import Router from "next/router";

/*
 * Back / forward returns the visitor to the spot they left.
 *
 * The browser's own attempt fails here: it runs before the previous page has
 * been rendered again, and the site-wide `scroll-behavior: smooth` turns it
 * into an animation that never arrives. So the position is stored per history
 * entry on the way out and put back, instantly, once the page is in place.
 *
 * Ordinary link clicks still open at the top.
 */

const PREFIX = "vp_scroll_";
const SETTLE_MS = 1000;

const entryKey = () => window.history.state?.key;

function save(key) {
  if (!key) return;
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify({ y: window.scrollY }));
  } catch {}
}

function read(key) {
  try {
    return JSON.parse(sessionStorage.getItem(PREFIX + key));
  } catch {
    return null;
  }
}

// Holds the position for a moment, because the page can still change height
// while its images arrive. Any input from the visitor ends it at once.
function restore({ y }) {
  const until = performance.now() + SETTLE_MS;
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"];
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    inputs.forEach((e) => window.removeEventListener(e, stop));
  };

  const apply = () => {
    if (Math.abs(window.scrollY - y) > 1) {
      window.scrollTo({ top: y, behavior: "instant" });
    }
    if (performance.now() < until) frame = requestAnimationFrame(apply);
    else stop();
  };

  inputs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  apply();
  return stop;
}

export default function useBackScroll() {
  useEffect(() => {
    let current = entryKey(); // history entry of the page on screen
    let popped = null; // entry a back/forward press is heading to
    let popping = false;
    let stop = () => {};

    Router.beforePopState((state) => {
      // The address has already changed by now, the page has not.
      save(current);
      popped = state.key;
      popping = true;
      return true;
    });

    const onStart = () => {
      stop();
      // On a link click the address is still that of the page being left.
      if (!popping) save(entryKey());
      popping = false;
    };

    // Moving between anchors of one page is left to the browser.
    const onHash = () => {
      popping = false;
      popped = null;
      current = entryKey();
    };

    const onComplete = () => {
      current = entryKey();
      const saved = current && current === popped ? read(current) : null;
      popped = null;
      if (saved) stop = restore(saved);
    };

    Router.events.on("routeChangeStart", onStart);
    Router.events.on("routeChangeComplete", onComplete);
    Router.events.on("hashChangeComplete", onHash);
    return () => {
      stop();
      Router.beforePopState(() => true);
      Router.events.off("routeChangeStart", onStart);
      Router.events.off("routeChangeComplete", onComplete);
      Router.events.off("hashChangeComplete", onHash);
    };
  }, []);
}
