import { Button, Field, Row, Select } from "interspan/pages";

export default function SelectSizes() {
  return (
    <Row gap={16} align="end">
      <Select
        size="small"
        label="Range"
        name="range"
        defaultValue="7d"
        options={[
          { value: "24h", label: "Last 24 hours" },
          { value: "7d", label: "Last 7 days" },
          { value: "30d", label: "Last 30 days" },
        ]}
      />
      <Field size="small" label="Search" name="search" type="search" placeholder="Name" />
      <Button size="small" variant="secondary">
        Apply
      </Button>
    </Row>
  );
}
