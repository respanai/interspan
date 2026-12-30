import { Summary } from "interspan/charts";
import { HoverCard, Name, Text, Time } from "interspan/pages";

const SPEND = [310, 420, 380, 610, 540, 720, 840];
const DAYS = ["Dec 15", "Dec 16", "Dec 17", "Dec 18", "Dec 19", "Dec 20", "Dec 21"];

export default function SummaryBasic() {
  const card = (
    <Summary
      name="Atlas"
      href="#atlas"
      line="Team plan, Maya Patel"
      figures={[
        { label: "Balance", value: 182.4, format: "money", note: "3 days" },
        { label: "Spend, 7d", value: 3820, format: "money", previous: 3210, goodWhen: "neither" },
        { label: "Requests", value: 48_213, previous: 51_400, goodWhen: "neither" },
      ]}
      trend={{ label: "Spend, 7 days", values: SPEND, points: DAYS, format: "money" }}
      facts={[
        { name: "Error rate", value: "4.2%", tone: "warning" },
        { name: "Last active", value: <Time value="2026-12-21T18:56:00Z" /> },
      ]}
      list={{
        label: "Top models",
        format: "money",
        items: [
          { name: "Claude Opus 5.5", value: 2410 },
          { name: "Gemini 3 Pro", value: 980 },
          { name: "GPT-6 Luna", value: 430 },
        ],
      }}
      links={[
        { label: "Usage", href: "#usage" },
        { label: "Routes", href: "#routes" },
        { label: "Payments", href: "#payments" },
      ]}
    />
  );
  return (
    <Text size="body">
      The largest account this week is{" "}
      <HoverCard preview={card}>
        <Name name="Atlas" href="#atlas" />
      </HoverCard>
      .
    </Text>
  );
}
