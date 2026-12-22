"use client";
import { useState } from "react";
import { Cell, Grid, Inspector, InspectorSection, Properties, Rows, Text, type BadgeTone } from "interspan/pages";

type Creator = { value: string; title: string; description: string; trail: number; tone: BadgeTone; verdict: string; since: string; why: string };

const CREATORS: Creator[] = [
  { value: "mara", title: "Mara Okafor", description: "@mara · English", trail: 42, tone: "success", verdict: "Keep", since: "March", why: "Films night shifts in a care home. Clear audio, steady frames." },
  { value: "li", title: "Li Wen", description: "@liwen · Chinese", trail: 17, tone: "warning", verdict: "Review", since: "June", why: "Good falls footage, but faces are not blurred in 6 clips." },
  { value: "sam", title: "Sam Ortiz", description: "@samortiz · Spanish", trail: 9, tone: "neutral", verdict: "New", since: "Last week", why: "Not reviewed yet." },
];

export default function InspectorColumn() {
  const [chosen, setChosen] = useState("li");
  const [view, setView] = useState("Creators");
  const creator = CREATORS.find((c) => c.value === chosen) ?? CREATORS[0];
  return (
    <Grid columns={3} views={["Creators", "Detail"]} view={view} onViewChange={setView}>
      <Cell span={1}>
        <Rows
          label="Creators"
          items={CREATORS.map(({ value, title, description, trail }) => ({ value, title, description, trail }))} value={chosen}
          onChange={(value) => {
            setChosen(value);
            setView("Detail");
          }}
        />
      </Cell>
      <Cell span={2}>
        <Inspector title={creator.title} status={{ label: creator.verdict, tone: creator.tone }} description={`${creator.description} · since ${creator.since}`}>
          <InspectorSection name="Clips">
            <Properties
              items={[
                { name: "Sent", value: creator.trail },
                { name: "Kept", value: Math.round(creator.trail * 0.7) },
                { name: "Language", value: creator.description.split(" · ")[1] },
              ]}
            />
          </InspectorSection>
          <InspectorSection name="Why">
            <Text>{creator.why}</Text>
          </InspectorSection>
        </Inspector>
      </Cell>
    </Grid>
  );
}
