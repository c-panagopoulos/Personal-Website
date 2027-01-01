import { usePlay } from "../hooks/usePlay.js";

/**
 * The last word of a section's title and its full stop, which looks like the one in the hero. The dot is
 * still text, for screen readers and for copying.
 */
export default function Stop({ children, innerRef, play }) {
  return (
    <span className="word-end" ref={innerRef} data-play={play}>
      {children}
      <span className="stop">.</span>
    </span>
  );
}

/**
 * In the hero the full stop grows into a container. Here a container falls in from the section above and
 * becomes the full stop. Only for sections where nothing else moves, because it tires when every title has it.
 */
export function FallingStop({ children }) {
  const [ref, play] = usePlay();
  return (
    <Stop innerRef={ref} play={play}>
      {children}
    </Stop>
  );
}
