import { useEffect, useRef } from "react";
import { usePlay } from "../hooks/usePlay.js";

const COLUMNS = [12, 24, 48, 96]; // from a few large squares to many small ones
const PAUSE = 130; // ms

/**
 * An image that starts as a few large squares, like the boxes of the story, and gets sharp in steps.
 * The idea comes from the pixelate filter of fancycomponents.dev.
 */
export default function PixelImage({ width, height, ...props }) {
  const [ref, play] = usePlay();
  const image = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    if (!play) return;
    const [img, squares] = [image.current, canvas.current];
    let timer = 0;

    function draw(step) {
      if (step === COLUMNS.length) {
        squares.hidden = true;
        return;
      }
      // A tiny copy of the image. The browser makes it large again without smoothing it.
      squares.width = COLUMNS[step];
      squares.height = Math.round((COLUMNS[step] * height) / width);
      const context = squares.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(img, 0, 0, squares.width, squares.height);
      if (play === "go") timer = setTimeout(() => draw(step + 1), step === 0 ? PAUSE * 2 : PAUSE);
    }
    const begin = () => draw(0);

    if (img.complete && img.naturalWidth) begin();
    else img.addEventListener("load", begin, { once: true });
    return () => {
      clearTimeout(timer);
      img.removeEventListener("load", begin);
    };
  }, [play, width, height]);

  return (
    <div className="pixels" ref={ref}>
      <img ref={image} width={width} height={height} {...props} />
      {play && <canvas ref={canvas} width="1" height="1" aria-hidden="true" />}
    </div>
  );
}
