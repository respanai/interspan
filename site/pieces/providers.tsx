import { Heading, Stack, Table } from "interspan/pages";
import { Sparkline } from "interspan/charts";
import { ModelName } from "./model-name";

const MINUTES = Array.from({ length: 10 }, (_, i) => `14:${String(i * 6).padStart(2, "0")}`);

/** Time to first token by provider, the last hour. */
const PROVIDERS = [
  { name: "Anthropic", logo: "anthropic", p50: "412 ms", trend: [430, 420, 418, 425, 410, 405, 412, 409, 415, 412] },
  { name: "OpenAI", logo: "openai", p50: "388 ms", trend: [360, 372, 380, 395, 401, 392, 385, 390, 386, 388] },
  { name: "Google", logo: "google", p50: "521 ms", trend: [480, 495, 510, 530, 545, 540, 528, 520, 518, 521] },
  { name: "Mistral", logo: "mistral", p50: "644 ms", trend: [700, 690, 672, 660, 655, 650, 648, 640, 646, 644] },
] as const;

export default function Providers() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Time to first token" />
      <Table
        columns={[{ name: "Provider", nowrap: true }, { name: "p50", align: "end" }, { name: "Last hour" }]}
        rows={PROVIDERS.map((p) => [
          <ModelName key={p.name} logo={p.logo} name={p.name} />,
          p.p50,
          <Sparkline key={`${p.name}-trend`} values={p.trend} brand={p.logo} points={MINUTES} format="duration" label={`${p.name} time to first token`} />,
        ])}
      />
    </Stack>
  );
}
