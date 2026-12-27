import Title from "./Title.jsx";
import { usePlay } from "../hooks/usePlay.js";

const LAYERS = [
  {
    name: "Frontend",
    main: ["TypeScript", "JavaScript", "React"],
    also: "Vite, Tailwind, Bootstrap",
    why: "Every live project here has a React frontend. Glint is TypeScript end to end.",
  },
  { name: "Backend", main: ["Node.js", "Express"], also: "SSE, Zod", why: "One language from the browser to the server." },
  {
    name: "AI",
    main: ["RAG", "Local LLMs"],
    also: "Ollama, llama.cpp, Groq, Claude",
    why: "The model writes or judges. Code does the maths and checks the result.",
  },
  {
    name: "Data",
    main: ["PostgreSQL"],
    also: "pgvector",
    why: "The vectors for RAG live next to the data, so there is no second database to run.",
  },
  {
    name: "Infrastructure",
    main: ["Linux", "Docker"],
    also: "Incus, Tailscale, Cloudflare Tunnel, n8n, Git",
    why: "Every live demo stands on a server I set up and look after.",
  },
];

/** A literal stack. The server at the bottom carries the rest. A phone shows only the main names. */
export default function Stack() {
  const [layers, playLayers] = usePlay();
  const [names, playNames] = usePlay();
  return (
    <section id="stack" className="block stack">
      <Title className="wide">What I build with.</Title>
      <h2 className="narrow">What I build with</h2>
      <div className="layers wide" ref={layers} data-play={playLayers}>
        {LAYERS.map((layer, i) => (
          <div key={layer.name} className="layer" style={{ "--order": LAYERS.length - 1 - i }}>
            <h3>{layer.name}</h3>
            <div>
              <ul>
                {layer.main.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="layer__also">{layer.also}</p>
            </div>
            <p>{layer.why}</p>
          </div>
        ))}
      </div>
      <div className="stack__short narrow">
        <ul ref={names} data-play={playNames}>
          {["TypeScript", "React", "Node.js", "PostgreSQL"].map((name, i) => (
            <li key={name} className="word">
              <span style={{ "--order": i * 2 }}>{name}</span>
            </li>
          ))}
        </ul>
        <p className="quiet">Also JavaScript, Express, RAG, local LLMs, Linux and Docker.</p>
      </div>
    </section>
  );
}
