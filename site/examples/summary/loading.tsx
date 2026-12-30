"use client";
import { Summary, type SummaryProps } from "interspan/charts";
import { HoverCard, Name, Text } from "interspan/pages";
import { useState } from "react";

const ATLAS = { name: "Atlas", href: "#atlas" };
const LABELS = [{ label: "Balance" }, { label: "Spend, 7d" }, { label: "Requests" }];

export default function SummaryLoading() {
  const [read, setRead] = useState<Partial<SummaryProps>>({ loading: true, figures: LABELS });
  const load = () => {
    if (!read.loading) return;
    setTimeout(() => setRead({ line: "Team plan", figures: [{ label: "Balance", value: 182.4, format: "money" }, { label: "Spend, 7d", value: 3820, format: "money" }, { label: "Requests", value: 48_213 }] }), 1200);
  };
  return (
    <Text size="body">
      Read as the pointer arrives:{" "}
      <HoverCard onArrive={load} preview={<Summary {...ATLAS} {...read} />}>
        <Name {...ATLAS} />
      </HoverCard>
    </Text>
  );
}
