import { ArrowOut, PillLink, TextLink } from "./Actions.jsx";
import Hackathon from "./Hackathon.jsx";
import { usePlay } from "../hooks/usePlay.js";
import { LINKS } from "../lib/links.js";

function Point({ title, children }) {
  return (
    <div>
      <h4>{title}</h4>
      <p>{children}</p>
    </div>
  );
}

function Parts({ parts }) {
  return (
    <dl className="parts wide">
      {Object.entries(parts).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Always the last thing of a project, after the reader knows what it is. */
function ProjectActions({ name, links, tone }) {
  return (
    <div className="project__actions">
      <PillLink href={links.demo} tone={tone} of={name} className="pill--demo">
        Try the live demo
        <ArrowOut />
      </PillLink>
      <PillLink href={links.repo} of={name}>
        GitHub
      </PillLink>
    </div>
  );
}

function Glint() {
  return (
    <article className="project project--glint">
      <div className="glint__row">
        <div className="project__media">
          <picture>
            <source media="(max-width: 899px)" srcSet="/images/glint-glasses.webp" width="840" height="451" />
            <img src="/images/glint-today.webp" width="1200" height="675" alt="Glint with example emails, showing only the important ones" />
          </picture>
        </div>
        <div className="glint__intro">
          <div className="project__text">
            <p className="project__name">Glint</p>
            <h3>The emails that matter, on my smart glasses.</h3>
            <p className="project__body">A model on my own server reads my Gmail and picks the few that need me.</p>
            <p className="project__stack narrow">TypeScript, React, PostgreSQL, Gemma 4</p>
          </div>
          <ProjectActions name="Glint" links={LINKS.glint} tone="dark" />
        </div>
      </div>
      <div className="glint__row wide">
        <img src="/images/glint-glasses.webp" width="840" height="451" loading="lazy" alt="The email list as the glasses show it" />
        <div className="points">
          <Point title="Private">The model runs on my server, and email bodies are never stored.</Point>
          <Point title="Hard to trick">Four layers against prompt injection, tested with ten attacks.</Point>
          <Point title="One language">TypeScript end to end, with types shared by the server, web and glasses.</Point>
          <Point title="Explained">
            The reasons behind it are in{" "}
            <TextLink href={LINKS.glint.decisions} of="Glint">
              37 decision records
            </TextLink>
            .
          </Point>
        </div>
      </div>
      <Parts parts={{ Frontend: "React 19", Backend: "Express 5, Zod", Database: "PostgreSQL", AI: "Gemma 4, llama.cpp" }} />
    </article>
  );
}

function TapStudy() {
  const [ref, play] = usePlay();
  return (
    <article className="project project--rise" ref={ref} data-play={play}>
      <div className="project__media">
        <img src="/images/tapstudy.webp" width="1496" height="731" loading="lazy" alt="TapStudy dashboard with study time per day, AI insights and recent sessions" />
      </div>
      <div className="project__text">
        <p className="project__name">TapStudy</p>
        <h3>A study tracker you start by tapping your phone.</h3>
        <p className="project__body wide">One tap on the NFC tag on my desk starts a session, and the next tap ends it.</p>
        <p className="project__body narrow">
          A local model explains my stats, and describes the chart for screen readers.
        </p>
      </div>
      <div className="points wide">
        <Point title="AI insights">Code calculates the numbers, and a local model only puts them into words.</Point>
        <Point title="Chart in words">
          The same model describes the chart for screen readers. If it fails, code does it.
        </Point>
        <Point title="Live demo">A read-only copy with sample data. The real server stays private.</Point>
        <Point title="Stack">React, Express, PostgreSQL, Ollama</Point>
      </div>
      <p className="project__stack narrow">React, Express, PostgreSQL, Ollama</p>
      <ProjectActions name="TapStudy" links={LINKS.tapstudy} tone="blue" />
    </article>
  );
}

function Hermes() {
  const [ref, play] = usePlay();
  return (
    <article className="project project--rise project--hermes" ref={ref} data-play={play}>
      <div className="project__media">
        <img src="/images/hermes.webp" width="1190" height="581" loading="lazy" alt="The Hermes chat, asking how it can help" />
      </div>
      <div className="project__text">
        <p className="project__name">Hermes</p>
        <h3>A support chatbot that answers from a shop’s documents.</h3>
        <p className="project__body wide">
          It finds the passages that match a question and answers from them (RAG). The shop is fictional.
        </p>
        <p className="project__body narrow">
          It finds the passages that match a question on my own server, and answers from them (RAG).
        </p>
      </div>
      <div className="points wide">
        <Point title="Local search">
          Chunking, embeddings and search run on my own server. Only the final answer uses an outside API.
        </Point>
        <Point title="Escalation">
          It flags a chat that needs a person, and can send the whole conversation to a webhook.
        </Point>
        <Point title="Admin panel">It tracks containment and handle time, like the call centres I worked in. Behind a login.</Point>
        <Point title="Stack">React, Express, pgvector, Groq</Point>
      </div>
      <p className="project__stack narrow">React, Express, pgvector, Groq</p>
      <ProjectActions name="Hermes" links={LINKS.hermes} tone="blue" />
    </article>
  );
}

export default function Work() {
  return (
    <section id="work" aria-label="Work">
      <div className="projects">
        <Glint />
        <TapStudy />
        <Hermes />
      </div>
      <Hackathon />
    </section>
  );
}
