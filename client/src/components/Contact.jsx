import { PillLink, TextLink } from "./Actions.jsx";
import { LINKS } from "../lib/links.js";

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact__box">
        <h2>There’s room for one more.</h2>
        <p className="wide">
          For an open role, a question about a project, or feedback on anything above. I usually reply within a day.
        </p>
        <div className="contact__links">
          <PillLink href={`mailto:${LINKS.email}`} tone="dark">
            {LINKS.email}
          </PillLink>
          <TextLink href={LINKS.github}>GitHub</TextLink>
          <TextLink href={LINKS.linkedin}>LinkedIn</TextLink>
        </div>
      </div>
      <footer className="wide">Charalampos Panagopoulos, Athens</footer>
    </section>
  );
}
