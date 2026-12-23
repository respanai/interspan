"use client";
import { useState } from "react";
import { Table } from "interspan/pages";

const MODELS = [
  ["Alpha", "200,000", "$3.00"],
  ["Beta", "128,000", "$0.50"],
  ["Gamma", "1,000,000", "$1.25"],
];

export default function TableRetry() {
  const [rows, setRows] = useState<string[][]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const retry = () => {
    setIsLoading(true);
    setTimeout(() => {
      setRows(MODELS);
      setIsLoading(false);
    }, 800);
  };
  return (
    <Table
      label="Models"
      columns={[{ name: "Model", wide: true }, { name: "Context", align: "end" }, { name: "Input", align: "end" }]}
      rows={rows}
      state={rows.length ? undefined : { kind: "error", message: "Could not load models", retry }}
      loading={isLoading}
    />
  );
}
