import { BarChart } from "interspan/charts";

const teams = [
  { team: "Gateway", claude: 9420, codex: 3180, other: 610 },
  { team: "Tracing", claude: 6240, codex: 4070, other: 0 },
  { team: "Evals", claude: 3110, codex: 2260, other: 430 },
  { team: "Docs", claude: 1280, codex: 340, other: 90 },
];

export default function BarChartParts() {
  return (
    <BarChart
      label="Lines changed by team and agent"
      data={teams}
      x="team"
      y={[
        { key: "claude", name: "Claude Code", logo: "claude-code" },
        { key: "codex", name: "Codex", logo: "codex" },
        { key: "other", name: "Other" },
      ]}
      horizontal
      values
    />
  );
}
