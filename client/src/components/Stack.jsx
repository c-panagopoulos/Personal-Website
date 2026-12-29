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

const NAMES = ["TypeScript", "React", "Node.js", "PostgreSQL"];

/**
 * A literal stack. The server at the bottom carries the rest, so it lands first and the others fall
 * on top of it, each in its empty place. A phone shows only the main names, and they fall the same way.
 */
export default function Stack() {
  const [bottom, play] = usePlay("4%");
  const [lowest, playNames] = usePlay();
  const fall = (i, all) => ({ "--order": all.length - 1 - i });

  return (
    <section id="stack" className="block stack">
      <h2 className="wide">What I build with.</h2>
      <h2 className="narrow">What I build with</h2>
      <div className="layers wide" data-play={play}>
        {LAYERS.map((layer, i) => (
          <div key={layer.name} className="layers__place" ref={i === LAYERS.length - 1 ? bottom : null}>
            <div className="layer" style={fall(i, LAYERS)}>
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
          </div>
        ))}
      </div>
      <div className="stack__short narrow">
        <ul data-play={playNames}>
          {NAMES.map((name, i) => (
            <li key={name} style={fall(i, NAMES)} ref={i === NAMES.length - 1 ? lowest : null}>
              {name}
            </li>
          ))}
        </ul>
        <p className="quiet">Also JavaScript, Express, RAG, local LLMs, Linux and Docker.</p>
      </div>
    </section>
  );
}
