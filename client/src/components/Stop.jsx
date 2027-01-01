import { usePlay } from "../hooks/usePlay.js";

/**
 * The last word of a section's title and its full stop. In the hero the full stop grows into a container,
 * and here a container falls in from the section above and becomes the full stop. It is the one movement
 * that every section shares. The dot is still text, for screen readers and for copying.
 */
export default function Stop({ children }) {
  const [ref, play] = usePlay();
  return (
    <span className="word-end" ref={ref} data-play={play}>
      {children}
      <span className="stop">.</span>
    </span>
  );
}
