import { Figures } from "interspan/pages";

export default function FiguresSmall() {
  return (
    <Figures
      size="small"
      items={[
        { name: "Cost", value: "$1.62", lead: true },
        { name: "Length", value: "2:54:00", lead: true },
        { name: "Started", value: "Dec 29, 00:12" },
        { name: "Ended", value: "Dec 29, 03:06" },
      ]}
    />
  );
}
