import { useId, useState } from "react";
import { usePlay } from "../hooks/usePlay.js";

/**
 * A screenshot that does what its project does, once, when it comes into view. The moving parts lie
 * over the image in its own pixels, and go away at the end, so what stays is only the image.
 */
function LiveImage({ src, width, height, alt, align, last, children }) {
  const [ref, play] = usePlay();
  const [done, setDone] = useState(false);
  return (
    <div className="live" ref={ref} data-play={play}>
      <img src={src} width={width} height={height} loading="lazy" alt={alt} />
      {play && !done && (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio={`xMid${align} slice`}
          aria-hidden="true"
          onAnimationEnd={(event) => event.target.dataset.order === String(last) && setDone(true)}
        >
          {children}
        </svg>
      )}
    </div>
  );
}

// The bars of the chart: left edge and top, in pixels of the image. All stand on the same line.
const BARS = [
  [409, 479], [460, 523], [511, 436], [561, 540], [587, 471], [638, 505], [688, 419], [739, 488], [765, 453],
  [815, 383], [841, 505], [892, 436], [917, 532], [942, 462], [968, 445], [993, 488], [1019, 401], [1044, 505],
  [1069, 367], [1095, 471], [1120, 383],
];
const FLOOR = 609;

/** The chart of TapStudy. A piece of the wall covers every bar, and gets shorter from below, so the bar grows. */
export function ChartImage(props) {
  return (
    <LiveImage width={1496} height={731} align="YMin" last={BARS.length - 1} {...props}>
      {BARS.map(([x, top], i) => (
        <rect
          key={x}
          className="live__cover"
          data-order={i}
          style={{ "--order": i }}
          x={x - 2}
          y={top - 3}
          width="24"
          height={FLOOR - top + 3}
        />
      ))}
    </LiveImage>
  );
}

// The messages of the chat: left, top, width and height. The customer writes on the right.
const MESSAGES = [
  [21, 0, 629, 125],
  [230, 131, 628, 62],
  [21, 199, 629, 83],
  [358, 288, 500, 41],
  [21, 335, 629, 83],
];

/** The chat of Hermes. The place of every message is empty until it comes, from the side of who wrote it. */
export function ChatImage(props) {
  const id = useId();
  return (
    <LiveImage width={880} height={430} align="YMax" last={MESSAGES.length - 1} {...props}>
      {MESSAGES.map(([x, y, width, height]) => (
        <rect key={y} className="live__empty" x={x} y={y} width={width} height={height} />
      ))}
      {MESSAGES.map(([x, y, width, height], i) => (
        <g key={y} className="live__message" data-order={i} style={{ "--order": i, "--from": i % 2 ? "28px" : "-28px" }}>
          <clipPath id={`${id}${i}`}>
            <rect x={x} y={y} width={width} height={height} rx="16" />
          </clipPath>
          <image href={props.src} width="880" height="430" clipPath={`url(#${id}${i})`} />
        </g>
      ))}
    </LiveImage>
  );
}
