import { Versus } from "interspan/charts";

export default function MeterVersus() {
  return (
    <Versus
      label="Maya and Ken, last 90 days"
      own={{ name: "Maya" }}
      other={{ name: "Ken" }}
      rows={[
        { name: "Accuracy", own: 82, other: 60 },
        { name: "Speed", own: 46, other: 88 },
        { name: "Recall", own: 71, other: null },
      ]}
    />
  );
}
