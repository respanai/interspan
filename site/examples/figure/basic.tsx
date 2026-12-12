import { Figure } from "interspan/pages";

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
