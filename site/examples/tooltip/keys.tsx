import { Button, Row, Tooltip } from "interspan/pages";

export default function TooltipKeys() {
  return (
    <Row gap={16}>
      <Tooltip content="Find anything" keys={["Command", "K"]}>
        <Button size="small" variant="secondary">
          Search
        </Button>
      </Tooltip>
      <Tooltip content="1,284 calls" detail="Calls that reached a provider. Cached answers are left out.">
        <Button size="small" variant="secondary">
          1.3K
        </Button>
      </Tooltip>
    </Row>
  );
}
