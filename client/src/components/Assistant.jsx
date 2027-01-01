import { FallingStop } from "./Stop.jsx";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useChat } from "../hooks/useChat.js";
import { useTyping } from "../hooks/useTyping.js";
import { fetchIndexInfo } from "../lib/api.js";
import { handleAnchorClick } from "../lib/scroll.js";

// The names of the notes in server/content. A new note without a name here shows its file name.
const NOTE_NAMES = {
  "glint.md": "Glint",
  "tapstudy.md": "TapStudy",
  "hermes.md": "Hermes",
  "campaign-budget-agent.md": "Ad budget agent",
  "ghost-data.md": "Ghost Data",
  "homelab.md": "Homelab",
  "about-me.md": "About me",
  "assistant.md": "This assistant",
};
const ORDER = Object.keys(NOTE_NAMES);
const noteName = (file) => NOTE_NAMES[file] ?? file.replace(/\.md$/, "");
const place = (file) => (ORDER.includes(file) ? ORDER.indexOf(file) : ORDER.length);

const QUESTIONS = ["What kind of role is Charalampos looking for?", "How does Hermes use RAG?", "What runs on the homelab?"];

/** Writes the answer letter by letter. `onGrow` runs after every step. */
function Answer({ text, active, onGrow }) {
  const shown = useTyping(text, active);
  useLayoutEffect(onGrow, [shown, onGrow]);
  // The rest of the word is there but invisible, so a word never starts on one line and jumps to the next.
  const rest = /^\S*/.exec(text.slice(shown))[0];
  return (
    <p className="chat__answer">
      {text.slice(0, shown)}
      {rest && <span className="chat__rest">{rest}</span>}
    </p>
  );
}

function Turn({ turn, active, onGrow }) {
  const waiting = turn.isRetrieving ? "Looking through the notes…" : turn.isThinking ? "Writing the answer…" : null;
  return (
    <>
      <p className="chat__question">{turn.question}</p>
      {waiting && <p className="chat__waiting">{waiting}</p>}
      {turn.hasText && <Answer text={turn.text} active={active} onGrow={onGrow} />}
      {turn.error && (
        <p className="chat__answer">
          {turn.error.message}
          {turn.error.type === "rate_limited" && (
            <>
              {" "}
              If you’re this curious,{" "}
              <a href="#contact" onClick={handleAnchorClick}>
                get in touch
              </a>
              .
            </>
          )}
        </p>
      )}
    </>
  );
}

function Chat({ chat }) {
  const [value, setValue] = useState("");
  const thread = useRef(null);
  const last = chat.history.at(-1);

  // The thread follows the answer, unless the visitor scrolled up to read something.
  const follow = useRef(true);
  const keepUp = useCallback(() => {
    if (follow.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, []);
  function onScroll(event) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    follow.current = scrollHeight - scrollTop - clientHeight < 24;
  }
  useEffect(() => {
    follow.current = true;
  }, [chat.history.length]);
  useEffect(keepUp, [chat.history, keepUp]);

  function send(event) {
    event.preventDefault();
    if (!value.trim()) return;
    chat.ask(value.trim());
    setValue("");
  }

  return (
    <>
      <div className="chat">
        <div className="chat__thread" ref={thread} onScroll={onScroll} tabIndex={chat.open ? 0 : -1} aria-label="Conversation" role="group">
          {chat.open ? (
            chat.history.map((turn, i) => <Turn key={i} turn={turn} active={i === chat.history.length - 1} onGrow={keepUp} />)
          ) : (
            <p className="chat__answer">Ask me about a project, the homelab, or the kind of job I’m looking for.</p>
          )}
        </div>
        {/* Announced once, when the answer is complete, instead of word by word. */}
        <p className="sr-only" aria-live="polite">
          {last?.done ? last.text || last.error?.message : ""}
        </p>
        <form className="chat__form" onSubmit={send}>
          <input
            aria-label="Ask a question"
            placeholder="Ask a question"
            maxLength={500}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <button type="submit" className="pill pill--light">
            Ask
          </button>
        </form>
      </div>
      <div className="chat__suggestions wide">
        {QUESTIONS.map((question) => (
          <button key={question} type="button" onClick={() => chat.ask(question)}>
            {question}
          </button>
        ))}
      </div>
    </>
  );
}

function Chunk({ chunk }) {
  const [open, setOpen] = useState(false);
  const longer = chunk.content.length > chunk.snippet.length;
  return (
    <li className="chunk">
      <div className="chunk__head">
        <span>{noteName(chunk.source)}</span>
        <span>{chunk.score.toFixed(2)} match</span>
      </div>
      <p>{open ? chunk.content : chunk.snippet}</p>
      {longer && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Show less" : "Read it all"}
        </button>
      )}
    </li>
  );
}

const SHORT = 3; // passages on a phone before "Show all", the same as in global.css

/** On a wide screen the list scrolls, and a button says how many are below. On a phone it opens with a button. */
function Passages({ chunks }) {
  const list = useRef(null);
  const [below, setBelow] = useState(0);
  const [all, setAll] = useState(false);

  const count = useCallback(() => {
    const end = list.current.getBoundingClientRect().bottom;
    const hidden = [...list.current.children].filter((el) => el.getBoundingClientRect().bottom > end + 1);
    setBelow(hidden.length);
  }, []);

  useEffect(() => {
    count();
    // "Read it all" makes a passage longer.
    const observer = new ResizeObserver(count);
    [list.current, ...list.current.children].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chunks, count]);

  function scrollOn() {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.current.scrollBy({ top: list.current.clientHeight * 0.7, behavior: calm ? "auto" : "smooth" });
  }

  function toggle(event) {
    const button = event.currentTarget;
    flushSync(() => setAll(!all));
    // The page gets shorter above the finger, so it follows the button.
    if (all) button.scrollIntoView({ block: "center", behavior: "instant" });
  }

  return (
    <>
      <ul
        className="chunks"
        ref={list}
        tabIndex={0}
        aria-label="Passages used in this answer"
        data-more={below > 0}
        data-short={!all}
        onScroll={count}
      >
        {chunks.map((chunk, i) => (
          <Chunk key={i} chunk={chunk} />
        ))}
      </ul>
      {below > 0 && (
        <button type="button" className="chunks__more wide" onClick={scrollOn}>
          {below} more
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 2v10M3 8l4 4 4-4" />
          </svg>
        </button>
      )}
      {chunks.length > SHORT && (
        <button type="button" className="chunks__all narrow" aria-expanded={all} onClick={toggle}>
          {all ? "Show fewer" : `Show all ${chunks.length}`}
        </button>
      )}
    </>
  );
}

function Sources({ chat, notes }) {
  const used = new Set(chat.sources.map((chunk) => chunk.source));
  const all = [...new Set([...notes, ...used])].sort((a, b) => place(a) - place(b));
  return (
    <>
      <h3>{used.size ? "Where this answer came from" : "What it has read"}</h3>
      {all.length > 0 && (
        <ul className="notes">
          {all.map((file) => (
            // The notes light up one after the other, the best match first.
            <li
              key={file}
              className={used.has(file) ? "note note--used" : "note"}
              style={{ transitionDelay: used.has(file) ? `${[...used].indexOf(file) * 0.16}s` : undefined }}
            >
              {noteName(file)}
              <span className="note__type">.md</span>
              {used.has(file) && <span className="sr-only">, used in this answer</span>}
            </li>
          ))}
        </ul>
      )}
      {used.size ? (
        <Passages key={chat.history.length} chunks={chat.sources} />
      ) : (
        <p className="quiet">
          {chat.done && !chat.error
            ? "Nothing in the notes was close enough to this question."
            : "Ask something, and the notes it used light up here, with the exact passages."}
        </p>
      )}
    </>
  );
}

function Tabs({ tab, setTab, count }) {
  const tabs = [
    { id: "chat", label: "Chat" },
    { id: "sources", label: count ? `Sources (${count})` : "Sources" },
  ];

  function onKeyDown(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = tab === "chat" ? "sources" : "chat";
    setTab(next);
    document.getElementById(`tab-${next}`).focus();
  }

  return (
    <div className="tabs" role="tablist" aria-label="Assistant" onKeyDown={onKeyDown}>
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={tab === id}
          aria-controls={`panel-${id}`}
          tabIndex={tab === id ? 0 : -1}
          onClick={() => setTab(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const SWIPE = 36; // px

/** Swipe left for the sources and right for the chat. It changes under the finger, not when it lifts. */
function useTabSwipe(setTab) {
  const start = useRef(null);
  return {
    onTouchStart(event) {
      const inField = event.target.closest("input");
      start.current = event.touches.length === 1 && !inField ? event.touches[0] : null;
    },
    onTouchMove(event) {
      if (!start.current) return;
      const dx = event.touches[0].clientX - start.current.clientX;
      const dy = event.touches[0].clientY - start.current.clientY;
      if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      start.current = null;
      setTab(dx < 0 ? "sources" : "chat");
    },
  };
}

/** On a wide screen the chat and its sources stand side by side. On a phone, two tabs switch between them. */
export default function Assistant() {
  const chat = useChat();
  const [tab, setTab] = useState("chat");
  const [notes, setNotes] = useState([]);
  const swipe = useTabSwipe(setTab);

  useEffect(() => {
    const controller = new AbortController();
    fetchIndexInfo(controller.signal)
      .then((info) => setNotes(info.sources))
      .catch(() => {}); // Without the list, the notes appear with the first answer.
    return () => controller.abort();
  }, []);

  return (
    <section id="assistant" className="block assistant" data-tab={tab} {...swipe}>
      <div className="split split--end">
        <h2>
          Skip the READMEs.
          <br />
          Just <FallingStop>ask</FallingStop>
        </h2>
        <p className="quiet wide">
          This assistant has read them all. It answers only from what they say, and shows you where it found it.
        </p>
        <p className="quiet narrow">This assistant has read them all, and shows you where it found each answer.</p>
      </div>
      <Tabs tab={tab} setTab={setTab} count={chat.sources.length} />
      <div className="assistant__panels">
        <div id="panel-chat" className="assistant__chat" role="tabpanel" aria-labelledby="tab-chat">
          <Chat chat={chat} />
        </div>
        <div id="panel-sources" className="assistant__sources" role="tabpanel" aria-labelledby="tab-sources">
          <Sources chat={chat} notes={notes} />
        </div>
      </div>
    </section>
  );
}
