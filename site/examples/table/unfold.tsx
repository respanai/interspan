"use client";
import { Properties, Table } from "interspan/pages";

export default function TableUnfold() {
  return (
    <Table
      label="Cost by provider"
      columns={[{ name: "Provider" }, { name: "Calls", align: "end" }, { name: "Cost", align: "end" }]}
      rows={[
        {
          id: "north",
          cells: ["North", "18,204", "$412.40"],
          rows: [
            { id: "alpha", cells: ["Alpha", "12,010", "$301.10"] },
            { id: "beta", cells: ["Beta", "6,194", "$111.30"] },
          ],
        },
        {
          id: "south",
          cells: ["South", "2,381", "$38.12"],
          detail: (
            <Properties
              items={[
                { name: "Region", value: "Frankfurt" },
                { name: "Plan", value: "Pay as you go" },
              ]}
            />
          ),
        },
        { id: "west", cells: ["West", "940", "$9.75"] },
      ]}
      footer={["Total", "21,525", "$460.27"]}
    />
  );
}
