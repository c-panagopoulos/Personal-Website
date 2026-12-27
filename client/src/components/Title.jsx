import { Fragment } from "react";
import { usePlay } from "../hooks/usePlay.js";

/** A heading whose words rise from behind a line, one after the other, as in Glint. A "\n" breaks the line. */
export default function Title({ children, as: Tag = "h2", className }) {
  const [ref, play] = usePlay();
  let order = 0;
  return (
    <Tag ref={ref} className={className} data-play={play}>
      {children.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(" ").map((word, j) => (
            <Fragment key={j}>
              {j > 0 && " "}
              <span className="word">
                <span style={{ "--order": order++ }}>{word}</span>
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </Tag>
  );
}
