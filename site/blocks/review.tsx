"use client";
import { useState } from "react";
import { Button, Kbd, Page, Row, Segmented, Slider, Stack, Table, Text } from "interspan/pages";
import { Progress } from "interspan/charts";

const CLIPS = [
  { id: "C-1041", stream: "Loading dock", length: "0:42", labels: "Forklift, person", state: "Labeled" },
  { id: "C-1042", stream: "Loading dock", length: "1:08", labels: "Pallet", state: "Labeled" },
  { id: "C-1043", stream: "Lobby", length: "0:31", labels: "None yet", state: "Open" },
  { id: "C-1044", stream: "Lobby", length: "0:55", labels: "None yet", state: "Open" },
  { id: "C-1045", stream: "Parking lot", length: "2:14", labels: "Car, person", state: "Skipped" },
  { id: "C-1046", stream: "Back gate", length: "0:19", labels: "None yet", state: "Open" },
];

const NAV = [
  { name: "Work", items: [{ name: "Review", href: "#review" }, { name: "Label", href: "#label" }, { name: "Evaluate", href: "#evaluate" }] },
  { name: "Data", items: [{ name: "Streams", href: "#streams" }, { name: "Datasets", href: "#datasets" }] },
];

/** A review queue for a labeling team: how far the job has come, the tool and zoom, the clips, and the keys that move through them. */
export default function Review() {
  const [tool, setTool] = useState("select");
  const [zoom, setZoom] = useState(100);
  const [at, setAt] = useState(2);
  const clip = CLIPS[at];
  const next = () => setAt((n) => Math.min(CLIPS.length - 1, n + 1));
  return (
    <Page layout="app"
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#review", label: "Tidewater" }}
      home="#review"
      nav={{ groups: NAV, current: "#review" }}
    >
      <Stack gap={40}>
        <Stack gap={24}>
          <Text as="h1" size="title">
            Review
          </Text>
          <Progress
            label="Dock safety, week 50"
            total={1240}
            parts={[
              { name: "Reviewed", value: 612 },
              { name: "Labeled", value: 318 },
              { name: "Skipped", value: 46 },
            ]}
          />
        </Stack>
        <Row gap={24}>
          <Segmented
            label="Tool"
            value={tool}
            onChange={setTool}
            options={[
              { value: "select", label: "Select", keys: "A" },
              { value: "draw", label: "Draw", keys: "I" },
              { value: "track", label: "Track", keys: "T" },
            ]}
          />
          <Slider label="Zoom" hideLabel min={50} max={200} step={10} value={zoom} onChange={setZoom} />
          <Text size="label" tone="tertiary">
            {zoom}%
          </Text>
        </Row>
        <Table
          columns={[{ name: "Clip", nowrap: true }, { name: "Stream" }, { name: "Length", align: "end" }, { name: "Labels" }, { name: "State", tone: "secondary", narrow: true }]}
          rows={CLIPS.map((c, i) => [i === at ? `${c.id}, open` : c.id, c.stream, c.length, c.labels, c.state])}
        />
        <Row spread>
          <Text size="label" tone="secondary">
            {clip ? `${clip.id} of ${CLIPS.length} in this batch` : ""}
          </Text>
          <Row gap={8}>
            <Button onClick={() => setAt((n) => Math.max(0, n - 1))}>
              Previous <Kbd>K</Kbd>
            </Button>
            <Button onClick={next}>
              Next <Kbd>J</Kbd>
            </Button>
            <Button variant="primary" onClick={next}>
              Approve <Kbd>Command</Kbd>
              <Kbd>Enter</Kbd>
            </Button>
          </Row>
        </Row>
      </Stack>
    </Page>
  );
}
