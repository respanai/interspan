import { RadarChart } from "interspan/charts";

const six = (values: readonly number[]) =>
  ["Accuracy", "Speed", "Cost", "Recall", "Safety", "Tool use"].map((name, i) => ({ name, value: values[i] })) as unknown as Parameters<typeof RadarChart>[0]["data"];

export default function RadarChartAgainst() {
  return <RadarChart label="Maya and Ken, last 90 days" names={{ own: "Maya", middle: "Ken" }} data={six([82, 46, 58, 71, 90, 64])} against={six([60, 88, 50, 34, 72, 64])} />;
}
