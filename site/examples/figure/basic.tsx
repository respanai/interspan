import { Figure } from "interspan/react";

export default function FigureBasic() {
  return (
    <Figure
      src="/sample.jpg"
      alt="A street seen from above"
      ratio="16:9"
      caption="A caption, one line under the picture."
    />
  );
}
