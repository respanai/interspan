"use client";
import { useState } from "react";
import { Badge, Button, Dock, Inspector, InspectorSection, Properties, Table, Text, type BadgeTone } from "interspan/pages";

type Step = { id: string; title: string; state: string; tone: BadgeTone; when: string };

const steps: Step[] = [
  { id: "label", title: "Label 2,400 night clips", state: "Done", tone: "success", when: "3h 10m" },
  { id: "train", title: "Train on 1024px clips", state: "Running", tone: "neutral", when: "since 14:02" },
  { id: "eval", title: "Evaluate on the night set", state: "Planned", tone: "neutral", when: "from ~16:30" },
];

export default function InspectorDocked() {
  const [selected, setSelected] = useState<string | null>("train");
  const step = steps.find((s) => s.id === selected);
  return (
    <Dock
      panel={
        step ? (
          <Inspector title={step.title} status={{ label: step.state, tone: step.tone }} description="14:02 to about 16:30, in 1h 12m" onClose={() => setSelected(null)}>
            <InspectorSection name="Now">
              <Text>Epoch 3 of 8, loss 0.41</Text>
            </InspectorSection>
            <InspectorSection name="Details">
              <Properties
                items={[
                  { name: "Started", value: "14:02" },
                  { name: "Expected", value: "2h 30m" },
                  { name: "Late by", value: "12m", tone: "warning" },
                  { name: "GPUs", value: "8 × H100" },
                  { name: "Clips", value: "2,400" },
                ]}
              />
            </InspectorSection>
            <InspectorSection name="If night recall">
              <Properties
                items={[
                  { name: "Is over 0.8", value: "62%, then ship to early access" },
                  { name: "Is under 0.8", value: "38%, then label 900 more clips" },
                ]}
              />
            </InspectorSection>
            <InspectorSection name="Why">
              <Text>Night clips fail most in the field. Larger frames keep small objects.</Text>
            </InspectorSection>
          </Inspector>
        ) : null
      }
    >
      <Table
        columns={[{ name: "Step" }, { name: "State", narrow: true }, { name: "When", tone: "secondary", narrow: true, nowrap: true }]}
        rows={steps.map((s) => [
          s.title,
          <Badge key="s" tone={s.tone}>
            {s.state}
          </Badge>,
          s.when,
        ])}
      />
      {step ? null : (
        <Button size="small" onClick={() => setSelected("train")}>
          Show details
        </Button>
      )}
    </Dock>
  );
}
