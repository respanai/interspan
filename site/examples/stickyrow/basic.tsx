"use client";
import { useState } from "react";
import { Field, Filters, Stack, StickyRow, TabLinks, Toolbar, type FilterField, type FilterValues } from "interspan/pages";

const FIELDS = [
  { kind: "one", key: "status", label: "Status", all: "All statuses", options: [{ value: "200", label: "200" }, { value: "429", label: "429" }] },
] as const satisfies readonly FilterField[];

export default function StickyRowBasic() {
  const [search, setSearch] = useState("");
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({});
  return (
    <Stack gap={24}>
      <StickyRow>
        <TabLinks label="Project" current="Logs" tabs={[{ name: "Overview", href: "#overview" }, { name: "Logs", href: "#logs" }]} />
      </StickyRow>
      <StickyRow>
        <Toolbar>
          <Field label="Search" hideLabel name="log" type="search" placeholder="Search logs" value={search} onChange={setSearch} />
          <Filters fields={FIELDS} value={value} onChange={setValue} />
        </Toolbar>
      </StickyRow>
    </Stack>
  );
}
