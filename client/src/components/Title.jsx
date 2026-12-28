import { Fragment } from "react";
import { usePlay } from "../hooks/usePlay.js";

/**
 * A heading whose words rise from behind a line, one after the other, as in Glint. A "\n" breaks the line.
 * `end` stands right after the last word and does not rise with it.
 */
export default function Title({ children, as: Tag = "h2", className, end }) {
  const [ref, play] = usePlay();
  const lines = children.split("\n").map((line) => line.split(" "));
  const last = lines.flat().length - 1;
  let order = 0;

  function word(text) {
    const index = order++;
    const rising = (
      <span className="word">
        <span style={{ "--order": index }}>{text}</span>
      </span>
    );
    if (!end || index < last) return rising;
    return (
      <span className="word-end">
        {rising}
        {end}
      </span>
    );
  }

  return (
    <Tag ref={ref} className={className} data-play={play}>
      {lines.map((words, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {words.map((text, j) => (
            <Fragment key={j}>
              {j > 0 && " "}
              {word(text)}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </Tag>
  );
}
