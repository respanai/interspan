import { RadarChart } from "interspan/charts";

export default function RadarChartBasic() {
  return (
    <RadarChart
      label="Support agent, last 90 days"
      names={{ own: "Support agent", middle: "Typical agent" }}
      data={[
        { name: "Accuracy", value: 82 },
        { name: "Speed", value: 46 },
        { name: "Cost", value: 58 },
        { name: "Recall", value: 71 },
        { name: "Safety", value: 90 },
        { name: "Tool use", value: 64 },
      ]}
    />
  );
}
