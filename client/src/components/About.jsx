import { FallingStop } from "./Stop.jsx";

const LESSONS = [
  ["Listen first", "Until I understand what someone actually needs."],
  ["Explain it simply", "Technical things, in plain language."],
  ["Own the case", "Until it’s resolved."],
];

export default function About() {
  return (
    <section id="about" className="block about">
      <div className="about__text">
        <h2>
          I’m looking for my first developer <FallingStop>role</FallingStop>
        </h2>
        <p className="quiet wide">
          I work full-time in customer and technical support, and in my free time I build projects like these.
        </p>
        <p className="wide">
          Now I want to do it full-time, as a junior full-stack web developer. I’m based in Athens and open to remote,
          hybrid or on-site work.
        </p>
        <p className="narrow">
          I work in customer and technical support, and build projects like these in my free time. Now I want to do it
          full-time, as a junior full-stack web developer. Athens, remote, hybrid or on-site.
        </p>
      </div>
      <div className="lessons">
        <h3 className="eyebrow">What support has taught me</h3>
        <ul>
          {LESSONS.map(([title, text]) => (
            <li key={title}>
              <strong>
                {title}
                <span className="narrow-inline">.</span>
              </strong>
              <span className="wide">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
