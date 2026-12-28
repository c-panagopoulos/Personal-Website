import { PillLink, TextLink } from "./Actions.jsx";
import { useGravity } from "../hooks/useGravity.js";
import { usePlay } from "../hooks/usePlay.js";
import { LINKS } from "../lib/links.js";

const CHECK = [
  ["Find", "Vulnerabilities, errors and old versions."],
  ["Decide", "Fixed rules in code choose what matters."],
  ["Explain", "A local model with no tools writes it in plain words."],
  ["Approve", "A notification on my phone, with a button."],
  ["Upgrade", "Backup first. If it fails, the old version and data come back."],
];

/** Every box falls a little differently, but the same way on every visit. */
const fall = (i) => ({ "--delay": `${((i * 37) % 60) / 100}s`, "--tilt": `${((i * 53) % 40) - 20}deg` });

function Room({ name, via, children, boxes = 0, apps = [] }) {
  return (
    <div className="room">
      <div className={apps.length ? "room__boxes" : "room__boxes wide"} aria-hidden="true">
        {apps.map((app, i) => (
          <span key={app} className={app === "This site" ? "room__app wide" : "room__app"} style={fall(i)}>
            {app}
          </span>
        ))}
        {Array.from({ length: boxes }, (_, i) => (
          <span key={i} style={fall(i)} />
        ))}
      </div>
      <h3>{name}</h3>
      <p className="room__via">{via}</p>
      <p className="quiet wide">{children}</p>
    </div>
  );
}

export default function Homelab() {
  const [server, play] = usePlay();
  const gravity = useGravity(server, play);
  return (
    <section id="homelab" className="block homelab">
      <div className="split split--end">
        <h2>One small server that runs my projects.</h2>
        <p className="quiet wide">
          A Dell OptiPlex Micro with 16 GB of memory, behind a UPS. My previous mini PC froze six times and left nothing
          in the logs, so I moved everything here.
        </p>
      </div>

      <div className="server" ref={server} data-play={play} data-gravity={gravity}>
        <div className="server__rooms">
          <Room name="Public projects" via="Visitors, through Cloudflare Tunnel" apps={["Glint", "Hermes", "TapStudy", "This site"]}>
            Their own container and network, with no port open on my router.
          </Room>
          <Room name="Development" via="Me, through a VS Code tunnel" boxes={2}>
            Kept apart, so a bad package cannot reach my files.
          </Room>
          <Room name="Personal services" via="Me, through Tailscale" boxes={12}>
            Files, passwords, automations and the local model.
          </Room>
        </div>
        <div className="server__foot quiet">
          <span>
            If a public project is hacked, the attacker reaches nothing else.
            {gravity === "on" && <span className="server__dare"> Try to throw a box out.</span>}
          </span>
          <span className="wide">Debian 13, Incus, Docker</span>
        </div>
      </div>

      <div className="check wide">
        <h3>Every morning it checks itself. Code decides, the model explains, I approve.</h3>
        <ol>
          {CHECK.map(([name, text]) => (
            <li key={name}>
              <strong>{name}</strong>
              {text}
            </li>
          ))}
        </ol>
      </div>
      <p className="check-short narrow">
        Every morning it checks itself. Code decides, a local model explains, and I approve the fix from my phone.
      </p>

      <div className="actions">
        <PillLink href={LINKS.homelab.repo} of="the homelab">
          GitHub
        </PillLink>
        <TextLink href={LINKS.homelab.decisions} of="the homelab">
          6 decision records
        </TextLink>
      </div>
    </section>
  );
}
