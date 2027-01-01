import { PillLink } from "./Actions.jsx";
import Stop from "./Stop.jsx";
import { usePlay } from "../hooks/usePlay.js";
import { LINKS } from "../lib/links.js";

/** The containers of the story, once more. Two of them move apart and leave a place free. */
function Slot() {
  const [ref, play] = usePlay();
  return (
    <div className="slot" ref={ref} data-play={play} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={i === 5 ? "slot__free" : undefined} />
      ))}
    </div>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact__box">
        {/* The free place only shows on a wide screen, so a phone gets a title that needs no picture. */}
        <h2 className="wide">
          There’s room for one <Stop>more</Stop>
        </h2>
        <h2 className="narrow">
          Let’s <Stop>talk</Stop>
        </h2>
        <p className="wide">For an open role, a question about a project, or feedback on anything above.</p>
        <p className="narrow">About a role, a project, or anything you saw here. I&nbsp;usually reply within a day.</p>
        {/* The address is also text, because the button does nothing on a computer without a mail app.
            On a phone the button itself shows it. */}
        <p className="wide">
          Write to <b>{LINKS.email}</b>. I usually reply within a day.
        </p>
        <div className="contact__links">
          <PillLink href={`mailto:${LINKS.email}`} tone="dark">
            <span className="wide">Email me</span>
            <span className="narrow">{LINKS.email}</span>
          </PillLink>
          <PillLink href={LINKS.linkedin}>LinkedIn</PillLink>
          <PillLink href={LINKS.github}>GitHub</PillLink>
        </div>
        <Slot />
      </div>
      <footer className="wide">Charalampos Panagopoulos, Athens</footer>
    </section>
  );
}
