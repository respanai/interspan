import { Button, Kbd, Row } from "interspan/pages";

export default function ButtonKeys() {
  return (
    <Row>
      <Button>Previous <Kbd>K</Kbd></Button>
      <Button>Next <Kbd>J</Kbd></Button>
      <Button variant="primary">Save <Kbd>Command</Kbd><Kbd>Enter</Kbd></Button>
      <Button variant="plain">Undo <Kbd>Command</Kbd><Kbd>Z</Kbd></Button>
    </Row>
  );
}
