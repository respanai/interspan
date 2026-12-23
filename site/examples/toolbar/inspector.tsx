"use client";
import { useState } from "react";
import { Button, Filters, Inspector, InspectorSection, Segmented, Toolbar, type FilterField, type FilterValues } from "interspan/pages";

const FIELDS = [
  { kind: "one", key: "plan", label: "Plan", all: "All plans", options: [{ value: "team", label: "Team" }, { value: "free", label: "Free" }] },
  { kind: "many", key: "region", label: "Region", all: "All regions", options: [{ value: "tokyo", label: "Tokyo" }, { value: "oregon", label: "Oregon" }] },
] as const satisfies readonly FilterField[];

export default function ToolbarInspector() {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({ plan: "team" });
  const [billing, setBilling] = useState("all");
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Filters</Button>
      <Inspector title="Filters" open={isOpen} onClose={() => setIsOpen(false)}>
        <InspectorSection name="Customers">
          <Toolbar>
            <Filters fields={FIELDS} value={value} onChange={setValue} hideClear />
            <Segmented label="Billing" value={billing} onChange={setBilling} options={[{ value: "all", label: "All" }, { value: "paid", label: "Paid" }, { value: "due", label: "Due" }]} />
          </Toolbar>
        </InspectorSection>
      </Inspector>
    </>
  );
}
