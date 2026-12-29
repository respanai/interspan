import { Against } from "interspan/charts";

export default function MeterAgainst() {
  return (
    <Against
      items={[
        { name: "Length", value: 10440, usual: 6120, label: "1:42:00" },
        { name: "Per hour", value: 0.55, usual: 0.56, label: "$0.56" },
      ]}
    />
  );
}
