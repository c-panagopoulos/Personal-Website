// Moves the page to a section of this page, for every link that starts with "#".

// The section that the visitor chose from the navigation, until they scroll by themselves.
let chosen = null;
export const chosenSection = () => chosen;
for (const event of ["wheel", "touchmove", "keydown"]) {
  window.addEventListener(event, () => (chosen = null), { passive: true });
}

const FAR = 1.5; // windows. A shorter way scrolls as usual.
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

let cancelSkip = () => {};

/** Where the page has to be to show the section at the top, below the bar of the phone layout. */
function topOf(el) {
  // The work section can stick to the window, but the box around it always keeps its place.
  const place = el.closest(".hold") ?? el;
  const bar = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const top = place.getBoundingClientRect().top + window.scrollY - bar;
  return Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight));
}

/** Scrolls to a position in `time` milliseconds. Any input of the visitor stops it. */
function glideTo(top, time, signal) {
  const input = new AbortController();
  const from = window.scrollY;
  const begin = performance.now();
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(event, () => input.abort(), { passive: true, signal: input.signal });
  }
  requestAnimationFrame(function step(now) {
    if (signal.aborted || input.signal.aborted) return input.abort();
    const t = Math.min(1, Math.max(0, (now - begin) / time));
    window.scrollTo({ top: from + (top - from) * ease(t), behavior: "instant" });
    if (t < 1) requestAnimationFrame(step);
    else input.abort();
  });
}

/**
 * Goes to a section far away without the sections between, as in Glint: the page fades out, and
 * comes back just before the section while it glides into place.
 */
async function skipTo(el) {
  cancelSkip();
  const run = new AbortController();
  const main = document.getElementById("main");
  const out = main.animate({ opacity: [1, 0] }, { duration: 300, easing: "ease-in", fill: "forwards" });
  cancelSkip = () => {
    run.abort();
    out.cancel();
  };
  await out.finished.catch(() => {});
  if (run.signal.aborted) return;

  const top = topOf(el);
  const soft = { duration: 800, delay: 120, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" };
  if (el.closest(".hold")) {
    // Just before the work section the story still draws an empty card. So the page goes all the way,
    // and the finished card rises by itself. Only the section moves, because the story measures the page.
    window.scrollTo({ top, behavior: "instant" });
    el.animate({ transform: ["translateY(12vh)", "none"] }, soft);
  } else {
    const side = top > window.scrollY ? -1 : 1;
    window.scrollTo({ top: top + side * window.innerHeight * 0.2, behavior: "instant" });
    glideTo(top, 1000, run.signal);
  }
  main.animate({ opacity: [0, 1] }, soft);
  out.cancel();
}

export function scrollToTarget(el) {
  chosen = el.id;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: topOf(el), behavior: "instant" });
  } else if (Math.abs(topOf(el) - window.scrollY) > window.innerHeight * FAR) {
    skipTo(el);
  } else {
    cancelSkip();
    window.scrollTo({ top: topOf(el), behavior: "smooth" });
  }
}

export function handleAnchorClick(event) {
  const href = event.currentTarget.getAttribute("href");
  if (!href || !href.startsWith("#")) return;
  const el = document.querySelector(href);
  if (!el) return;
  event.preventDefault();
  scrollToTarget(el);
}
