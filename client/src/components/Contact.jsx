import { PillLink, TextLink } from "./Actions.jsx";
import Title from "./Title.jsx";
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
        <Title className="wide">There’s room for one more.</Title>
        <Title className="narrow">Let’s talk.</Title>
        <p className="wide">
          For an open role, a question about a project, or feedback on anything above. I usually reply within a day.
        </p>
        <p className="narrow">About a role, a project, or anything you saw here. I usually reply within a day.</p>
        <div className="contact__links">
          <PillLink href={`mailto:${LINKS.email}`} tone="dark">
            {LINKS.email}
          </PillLink>
          <TextLink href={LINKS.github}>GitHub</TextLink>
          <TextLink href={LINKS.linkedin}>LinkedIn</TextLink>
        </div>
        <Slot />
      </div>
      <footer className="wide">Charalampos Panagopoulos, Athens</footer>
    </section>
  );
}
