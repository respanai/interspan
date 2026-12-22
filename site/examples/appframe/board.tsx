"use client";
import { useState, type MouseEvent } from "react";
import {
  AppFrame,
  Heading,
  Cell,
  Grid,
  Inspector,
  InspectorSection,
  Properties,
  Rows,
  Segmented,
  Text,
} from "interspan/pages";

const STAGES = ["Queued", "Running", "Review", "Done"] as const;
const RUNS = [
  { id: "R-210", name: "Loading dock", stage: "Queued" },
  { id: "R-211", name: "Lobby night", stage: "Queued" },
  { id: "R-212", name: "Parking lot", stage: "Running" },
  { id: "R-213", name: "Back gate", stage: "Running" },
  { id: "R-214", name: "Hard hats", stage: "Review" },
  { id: "R-215", name: "Spill", stage: "Review" },
  { id: "R-216", name: "Crowd count", stage: "Review" },
  { id: "R-217", name: "Door held", stage: "Done" },
  { id: "R-218", name: "Pallet drop", stage: "Done" },
  { id: "R-219", name: "Forklift near miss", stage: "Done" },
  { id: "R-220", name: "Loading dock, take 2", stage: "Done" },
];

export default function AppFrameBoard() {
  const [view, setView] = useState("board");
  const [chosen, setChosen] = useState<string | null>("R-212");
  const run = RUNS.find((r) => r.id === chosen);
  // Each run links to itself; a click opens it beside the board.
  const open = (e: MouseEvent) => {
    const href = (e.target as Element).closest("a[href^='#R-']")?.getAttribute("href");
    if (!href) return;
    e.preventDefault();
    setChosen(href.slice(1));
  };
  return (
    <AppFrame
      label="Runs by stage"
      toolbar={
        <Heading
          size="title"
          title="Training runs"
          description="Dock safety · updated 2 minutes ago"
          actions={
            <Segmented
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: "board", label: "Board" },
                { value: "list", label: "List" },
              ]}
            />
          }
        />
      }
      axis={
        view === "board" ? (
          <Grid>
            {STAGES.map((stage) => (
              <Cell key={stage} span={1}>
                <Text
                  size="label"
                  tone="secondary"
                >{`${stage} · ${RUNS.filter((r) => r.stage === stage).length}`}</Text>
              </Cell>
            ))}
          </Grid>
        ) : undefined
      }
      status={
        <Text size="label" tone="secondary">
          {`${RUNS.length} runs this week`}
        </Text>
      }
      inspector={
        run ? (
          <Inspector title={run.name} description={run.id} onClose={() => setChosen(null)}>
            <InspectorSection name="Run">
              <Properties
                items={[
                  { name: "Stage", value: run.stage },
                  { name: "Machine", value: "gpu-02" },
                  { name: "Took", value: "48m" },
                ]}
              />
            </InspectorSection>
          </Inspector>
        ) : null
      }
    >
      <div onClick={open}>
        {view === "board" ? (
          <Grid>
            {STAGES.map((stage) => (
              <Cell key={stage} span={1}>
                <Rows
                  items={RUNS.filter((r) => r.stage === stage).map((r) => ({
                    href: `#${r.id}`,
                    title: r.name,
                  }))}
                />
              </Cell>
            ))}
          </Grid>
        ) : (
          <Rows items={RUNS.map((r) => ({ href: `#${r.id}`, lead: r.id, title: r.name, trail: r.stage }))} />
        )}
      </div>
    </AppFrame>
  );
}
