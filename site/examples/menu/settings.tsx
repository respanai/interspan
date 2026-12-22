"use client";
import { useState } from "react";
import { Menu } from "interspan/pages";

export default function MenuSettings() {
  const [columns, setColumns] = useState(["Model", "Cost"]);
  const [density, setDensity] = useState("comfortable");
  return (
    <Menu
      label="View"
      items={[
        ...["Model", "Cost", "Latency"].map((name) => ({
          name,
          checked: columns.includes(name),
          onChange: (on: boolean) => setColumns(on ? [...columns, name] : columns.filter((c) => c !== name)),
        })),
        {
          name: "Density",
          value: density,
          onChange: setDensity,
          options: [
            { value: "comfortable", label: "Comfortable" },
            { value: "compact", label: "Compact" },
          ],
        },
      ]}
    />
  );
}
