import { Figure } from "interspan/react";

export default function FigureVideo() {
  return (
    <Figure
      video="/sample.mp4"
      poster="/sample-poster.jpg"
      alt="A street seen from above, the view moving slowly across it"
      ratio="16:9"
      caption="A loop with no sound. It stands still when motion is reduced."
    />
  );
}
