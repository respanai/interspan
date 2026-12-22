"use client";
import { useState } from "react";
import { Menu, Row, Stack, Table, type TableColumn } from "interspan/pages";

const COLUMNS: TableColumn[] = [
  { name: "Project" },
  { name: "Owner", tone: "secondary" },
  { name: "Calls", align: "end" },
  { name: "Cost", align: "end" },
];

export default function TableColumns() {
  const [hidden, setHidden] = useState<string[]>([]);
  const [widths, setWidths] = useState<Record<number, number | undefined>>({});
  return (
    <Stack>
      <Row>
        <Menu
          label="Columns"
          items={COLUMNS.slice(1).map(({ name }) => ({
            name,
            checked: !hidden.includes(name),
            onChange: (isShown) => setHidden(isShown ? hidden.filter((h) => h !== name) : [...hidden, name]),
          }))}
        />
      </Row>
      <Table
        label="Projects"
        columns={COLUMNS.map((column, j) => ({ ...column, hidden: hidden.includes(column.name), width: widths[j] }))}
        onResize={(column, width) => setWidths({ ...widths, [column]: width })}
        rows={[
          ["Search", "Maya Patel", "18,204", "$412.40"],
          ["Support", "Alex Chen", "2,381", "$38.12"],
          ["Billing", "Sam Ortiz", "940", "$9.75"],
        ]}
      />
    </Stack>
  );
}
