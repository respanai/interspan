import { Button, Row } from "interspan/react";

export default function ButtonCopy() {
  return (
    <Row>
      <Button copy="npm i interspan">Copy install</Button>
      <Button copy="sk-respan-demo-key" variant="primary">
        Copy key
      </Button>
    </Row>
  );
}
