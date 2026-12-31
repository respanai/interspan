"use client";
import { useState } from "react";
import { Button, Dock, Inspector, InspectorSection, Text } from "interspan/pages";

const mark = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function InspectorTools() {
  const [open, setOpen] = useState(true);
  return (
    <Dock
      panel={
        open ? (
          <Inspector
            title="Night clips fail when the headlights face the camera"
            onBack={() => setOpen(false)}
            tools={
              <>
                <Button size="small" variant="plain" label="Resolve" icon={mark("m3.5 8.5 3 3 6-7")} />
                <Button size="small" variant="plain" label="View in conversation" icon={mark("M6 4h6v6M12 4 4 12")} />
              </>
            }
            onClose={() => setOpen(false)}
          >
            <InspectorSection>
              <Text>Larger frames keep small objects.</Text>
            </InspectorSection>
          </Inspector>
        ) : null
      }
    >
      <Text>The conversation stays in view.</Text>
      {open ? null : (
        <Button size="small" onClick={() => setOpen(true)}>
          Open the thread
        </Button>
      )}
    </Dock>
  );
}
