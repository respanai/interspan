import { Heading, Stack, Table } from "interspan/pages";
import { Sparkline } from "interspan/charts";
import { ModelName } from "./model-name";

const DAYS = Array.from({ length: 12 }, (_, i) => `Dec ${i + 2}`);

/** Requests by model, the last 12 days. Each trend reads its day under the pointer. */
const MODELS = [
  { logo: "anthropic", name: "claude-opus-5-5", requests: "48,213", trend: [3104, 3420, 3215, 3702, 4108, 2810, 2655, 3940, 4215, 4502, 4330, 4821] },
  { logo: "openai", name: "gpt-5.2", requests: "31,904", trend: [4010, 3822, 3640, 3518, 3302, 3015, 3120, 2944, 3012, 3208, 3105, 3190] },
  { logo: "google", name: "gemini-3-pro", requests: "12,460", trend: [802, 915, 930, 1004, 948, 1102, 1210, 1144, 1206, 1318, 1240, 1246] },
  { logo: "mistral", name: "mistral-large-3", requests: "6,118", trend: [210, 260, 342, 410, 455, 498, 520, 547, 580, 602, 598, 611] },
] as const;

export default function Models() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Models" />
      <Table
        columns={[{ name: "Model", nowrap: true }, { name: "Requests", align: "end" }, { name: "12 days" }]}
        rows={MODELS.map((m) => [
          <ModelName key={m.name} logo={m.logo} name={m.name} />,
          m.requests,
          <Sparkline key={`${m.name}-trend`} values={m.trend} brand={m.logo} points={DAYS} label={`${m.name} requests by day`} />,
        ])}
      />
    </Stack>
  );
}
