import { handleAnchorClick } from "../lib/scroll.js";

function linkProps(href) {
  if (href.startsWith("#")) return { href, onClick: handleAnchorClick };
  if (href.startsWith("mailto:")) return { href };
  return { href, target: "_blank", rel: "noreferrer" };
}

/** Round means clickable. `tone` is light, blue, dark or outline. `of` tells screen readers which project. */
export function PillLink({ href, tone = "light", of, className = "", children }) {
  return (
    <a className={`pill pill--${tone} ${className}`} {...linkProps(href)}>
      {children}
      {of && <span className="sr-only"> of {of}</span>}
    </a>
  );
}

export function TextLink({ href, of, className = "", children }) {
  return (
    <a className={`text-link ${className}`} {...linkProps(href)}>
      {children}
      {of && <span className="sr-only"> of {of}</span>}
    </a>
  );
}

export function ArrowOut() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M5 15L15 5M7 5h8v8" />
    </svg>
  );
}

export function ArrowDown() {
  return (
    <svg className="arrow-down" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M10 3v14M4 11l6 6 6-6" />
    </svg>
  );
}
