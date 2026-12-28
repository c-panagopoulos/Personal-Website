import { usePlay } from "../hooks/usePlay.js";

/** "Top 12%", marked with a highlighter. The idea comes from Text Highlighter of fancycomponents.dev. */
export default function Rank({ top }) {
  const [ref, play] = usePlay();
  const text = `Top ${top}%`;
  return (
    <strong className="result">
      <span className="marked" ref={ref} data-play={play} data-text={text}>
        {text}
      </span>
    </strong>
  );
}
