"use client";
import { useState } from "react";
import { Button, Dock, Inspector, InspectorSection, List, Properties, Text } from "interspan/pages";

export default function InspectorViews() {
  const [view, setView] = useState("Details");
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Dock
      panel={
        isOpen ? (
          <Inspector
            title="Night clips"
            onClose={() => setIsOpen(false)}
            views={{
              label: "Night clips",
              value: view,
              onChange: setView,
              tabs: [
                {
                  name: "Details",
                  content: (
                    <>
                      <InspectorSection name="Run">
                        <Properties
                          items={[
                            { name: "Started", value: "14:02" },
                            { name: "GPUs", value: "8 × H100" },
                            { name: "Clips", value: "2,400" },
                          ]}
                        />
                      </InspectorSection>
                      <InspectorSection name="Why">
                        <Text>Night clips fail most in the field.</Text>
                      </InspectorSection>
                    </>
                  ),
                },
                {
                  name: "Threads",
                  count: 2,
                  content: (
                    <InspectorSection>
                      <List variant="plain" items={["Is 1024px enough?", "Labels for the rain clips"]} />
                    </InspectorSection>
                  ),
                },
              ],
            }}
          />
        ) : null
      }
    >
      <Text>Epoch 3 of 8, loss 0.41</Text>
      <Button size="small" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        Details
      </Button>
    </Dock>
  );
}
