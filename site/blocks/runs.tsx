"use client";
import { useState, type MouseEvent } from "react";
import {
  AppFrame,
  Cell,
  Grid,
  Inspector,
  InspectorSection,
  Page,
  Properties,
  Rows,
  Segmented,
  Heading,
  Text,
  type Property,
} from "interspan/pages";

type Stage = "Queued" | "Running" | "Review" | "Done";
type Run = {
  id: string;
  name: string;
  stage: Stage;
  machine: string;
  started: string;
  took: string;
  late?: boolean;
  data: string;
  clips: string;
};

const STAGES: Stage[] = ["Queued", "Running", "Review", "Done"];
const MACHINES = ["gpu-01", "gpu-02", "gpu-03", "gpu-04"];
const NAMES = [
  "Loading dock",
  "Lobby night",
  "Parking lot",
  "Back gate",
  "Forklift near miss",
  "Hard hats",
  "Spill",
  "Crowd count",
  "Door held",
  "Pallet drop",
];
const TOOK = ["12m", "48m", "1h 4m", "2h 10m", "35m", "3h 2m", "22m", "1h 40m"];

// Thirty-one runs spread over the four stages, more done than queued, as a real week is.
const RUNS: Run[] = Array.from({ length: 31 }, (_, i) => {
  const stage = STAGES[i < 4 ? 0 : i < 7 ? 1 : i < 13 ? 2 : 3];
  return {
    id: `R-${210 + i}`,
    name: `${NAMES[i % NAMES.length]}${i >= NAMES.length ? `, take ${Math.floor(i / NAMES.length) + 1}` : ""}`,
    stage,
    machine: MACHINES[i % MACHINES.length],
    started:
      stage === "Queued"
        ? "Not yet"
        : `${1 + (i % 11)}:${String((i * 7) % 60).padStart(2, "0")} ${i % 3 ? "PM" : "AM"}`,
    took: stage === "Queued" ? "None yet" : TOOK[i % TOOK.length],
    late: stage === "Running" && i === 5,
    data: `Dock safety, week ${48 + (i % 3)}`,
    clips: `${(120 + i * 37).toLocaleString("en-US")}`,
  };
});

/** Training runs as a board: a column per stage, their names held at the top while the runs scroll under them, and the
 * chosen run in an inspector over the board's right. */
export default function Runs() {
  const [view, setView] = useState("board");
  const [chosen, setChosen] = useState<string | null>(null);
  // Each run is a link to itself, so it can be shared; a click here opens it beside the board instead.
  const open = (e: MouseEvent) => {
    const href = (e.target as Element).closest("a[href^='#R-']")?.getAttribute("href");
    if (!href) return;
    e.preventDefault();
    setChosen(href.slice(1));
  };
  const run = RUNS.find((r) => r.id === chosen);
  const close = () => setChosen(null);
  const facts: Property[] = run
    ? [
        { name: "Stage", value: run.late ? "Running, late" : run.stage, tone: run.late ? "warning" : undefined },
        { name: "Machine", value: run.machine },
        { name: "Started", value: run.started },
        { name: "Took", value: run.took, tone: run.stage === "Queued" ? "secondary" : undefined },
      ]
    : [];
  return (
    <Page
      layout="screen"
      brand={{
        logo: (
          <Text as="span" size="heading">
            Tidewater
          </Text>
        ),
        href: "#",
        label: "Tidewater",
      }}
      home="#"
      links={[
        { name: "Runs", href: "#", current: true },
        { name: "Datasets", href: "#datasets" },
        { name: "Models", href: "#models" },
      ]}
    >
      <AppFrame
        label="Runs by stage"
        toolbar={
          <Heading
            title="Training runs"
            description="Dock safety · 4 machines · updated 2 minutes ago"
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
          view === "list" ? undefined : (
            <Grid>
              {STAGES.map((stage) => (
                <Cell key={stage} span={1}>
                  <Text size="label" tone="secondary">
                    {`${stage} · ${RUNS.filter((r) => r.stage === stage).length}`}
                  </Text>
                </Cell>
              ))}
            </Grid>
          )
        }
        status={
          <>
            <Text size="label" tone="secondary">
              {`${RUNS.length} runs this week · 1 late`}
            </Text>
            <Text size="label" tone="tertiary">
              Times in PST
            </Text>
          </>
        }
        inspector={
          run ? (
            <Inspector title={run.name} description={`${run.id} · ${run.machine}`} onClose={close}>
              <InspectorSection name="Run">
                <Properties items={facts} />
              </InspectorSection>
              <InspectorSection name="Data">
                <Properties
                  items={[
                    { name: "Dataset", value: run.data },
                    { name: "Clips", value: run.clips },
                  ]}
                />
              </InspectorSection>
            </Inspector>
          ) : null
        }
      >
        <div onClick={open}>
          {view === "list" ? (
            <Rows items={RUNS.map((r) => ({ href: `#${r.id}`, lead: r.id, title: r.name, trail: r.stage }))} />
          ) : (
            <Grid>
              {STAGES.map((stage) => (
                <Cell key={stage} span={1}>
                  <Rows
                    items={RUNS.filter((r) => r.stage === stage).map((r) => ({
                      href: `#${r.id}`,
                      title: r.name,
                      trail: r.took === "None yet" ? undefined : r.took,
                    }))}
                  />
                </Cell>
              ))}
            </Grid>
          )}
        </div>
      </AppFrame>
    </Page>
  );
}
