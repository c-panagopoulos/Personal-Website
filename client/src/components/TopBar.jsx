import { useCallback, useEffect, useRef, useState } from "react";
import { useSectionProgress } from "../hooks/useSectionProgress.js";
import { scrollToTarget } from "../lib/scroll.js";
import { LINKS } from "../lib/links.js";
import { SECTIONS, SECTION_IDS } from "../lib/sections.js";

/**
 * The phone version of the rail. It says where you are, and a tap opens the list of sections.
 * It sits at the top, away from the thumb, so nobody opens it by accident while scrolling.
 */
export default function TopBar() {
  const [open, setOpen] = useState(false);
  const fills = useRef([]);
  const button = useRef(null);

  const fill = useCallback((index, part) => {
    fills.current.forEach((el, i) => {
      el.style.transform = `scaleX(${i < index ? 1 : i === index ? part : 0})`;
    });
  }, []);
  const current = useSectionProgress(SECTION_IDS, fill);

  useEffect(() => {
    if (!open) return;
    const main = document.getElementById("main");
    main.inert = true;
    document.documentElement.classList.add("is-locked");

    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    // The bar disappears on a wide window, and the page must not stay locked.
    const wide = window.matchMedia("(min-width: 900px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      main.inert = false;
      document.documentElement.classList.remove("is-locked");
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  function go(event, id) {
    event.preventDefault();
    setOpen(false);
    // Wait until the page is unlocked, because a locked page does not scroll.
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToTarget(document.getElementById(id))));
  }

  return (
    <nav className="topbar" aria-label="Sections">
      <button
        ref={button}
        type="button"
        className="topbar__button"
        aria-expanded={open}
        aria-controls="topbar-list"
        onClick={() => setOpen(!open)}
      >
        <span>
          {SECTIONS[current].name}
          <span className="sr-only">, all sections</span>
        </span>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7l5 5 5-5" />
        </svg>
      </button>
      <div className="topbar__line" aria-hidden="true">
        {SECTIONS.map((section, i) => (
          <span key={section.id}>
            <span ref={(el) => (fills.current[i] = el)} />
          </span>
        ))}
      </div>
      <div id="topbar-list" className="topbar__list" data-open={open}>
        {SECTIONS.map((section, i) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={i === current ? "true" : undefined}
            onClick={(event) => go(event, section.id)}
          >
            {section.name}
          </a>
        ))}
        <a className="topbar__email" href={`mailto:${LINKS.email}`}>
          {LINKS.email}
        </a>
      </div>
    </nav>
  );
}
