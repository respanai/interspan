import { Figures } from "interspan/pages";

export default function FiguresSmall() {
  return (
    <Figures
      size="small"
      items={[
        { name: "Size", value: "720p" },
        { name: "Frame rate", value: "5 fps" },
        { name: "Questions", value: "3" },
      ]}
    />
  );
}
