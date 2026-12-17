"use client";
import { useState } from "react";
import { Beside, Button, CodeBlock, Dialog, Properties, Stack, Text } from "interspan/pages";

const CHANNELS = ["Email", "LinkedIn", "Forum"] as const;

const DRAFT: Record<(typeof CHANNELS)[number], string> = {
  Email: "Subject: Night shifts, fewer false alarms\n\nA week of hallway footage from a care home.\nIt flagged every fall we staged.\n\nCan we run the same test on yours?",
  LinkedIn: "Most fall alerts at night are false.\nWe ran a week of hallway footage through it.\n\nWhat we found, and what it still misses:",
  Forum: "How many fall alerts in a shift turn out to be nothing?\nWhat does a good one look like?",
};

function Notes() {
  return (
    <Properties
      items={[
        { name: "Lead", value: "Email" },
        { name: "Audience", value: "Night managers" },
        { name: "Footage", value: "Hallways, 7 nights" },
        { name: "Consent", value: "Signed by the home" },
      ]}
    />
  );
}

function View(props: { channel: (typeof CHANNELS)[number] }) {
  return (
    <Beside panel={<Notes />} panelWidth="content">
      <Stack gap={24}>
        <Text size="body" tone="secondary">
          The draft for {props.channel}. Show the contributor both results, misses included, before anything is posted.
        </Text>
        <CodeBlock title={props.channel} code={DRAFT[props.channel]} />
        <Text size="body" tone="secondary">
          Run the same test on a second home before you quote a number. One week of one hallway is a story, not a rate.
        </Text>
      </Stack>
    </Beside>
  );
}

export default function DialogBrief() {
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState("Overview");
  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        Open brief
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Falls at night"
        description="Elder care, for night managers"
        width="page"
        views={{
          label: "Channel",
          value: channel,
          onValueChange: setChannel,
          tabs: [
            {
              name: "Overview",
              content: (
                <Beside panel={<Notes />} panelWidth="content">
                  <Stack gap={24}>
                    <Text size="heading">Does it catch a fall the night staff would miss?</Text>
                    <Text size="body" tone="secondary">
                      A week of hallway footage from one home, asked one question every second. Agree on private use first, and
                      get approval before any footage is shown.
                    </Text>
                  </Stack>
                </Beside>
              ),
            },
            ...CHANNELS.map((c) => ({ name: c, content: <View channel={c} /> })),
          ],
        }}
      />
    </>
  );
}
