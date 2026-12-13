import { Heading, Kbd, Row, Stack, Table } from "interspan/pages";

export default function Shortcuts() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Shortcuts" />
      <Table
        header={false}
        label="Shortcuts"
        columns={[{ name: "Does" }, { name: "Keys", align: "end" }]}
        rows={[
          ["Search", <Kbd key="k">⌘K</Kbd>],
          ["Send", <Kbd key="s">⌘↵</Kbd>],
          [
            "Next clip",
            <Row key="n" gap={4} align="baseline">
              <Kbd>J</Kbd>
              <Kbd>↓</Kbd>
            </Row>,
          ],
          ["Rotate", <Kbd key="r">⇧R</Kbd>],
        ]}
      />
    </Stack>
  );
}
