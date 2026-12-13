"use client";
import { Menu, Row, Button } from "interspan/pages";

/** Downloads the table in a format. */
const download = (format: string) => () => console.info(`Download ${format}`);

export default function MenuBasic() {
  return (
    <Row gap={8}>
      <Button>Share</Button>
      <Menu
        label="Export"
        items={[
          { name: "CSV", onSelect: download("csv") },
          { name: "JSON", onSelect: download("json") },
          { name: "Parquet", onSelect: download("parquet") },
        ]}
      />
    </Row>
  );
}
