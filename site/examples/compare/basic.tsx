import { Button, Compare, Row } from "interspan/react";

export default function CompareBasic() {
  return (
    <Compare
      do={
        <Row>
          <Button variant="primary">Publish</Button>
          <Button>Save draft</Button>
        </Row>
      }
      dont={
        <Row>
          <Button variant="primary">Publish</Button>
          <Button variant="primary">Save draft</Button>
        </Row>
      }
    />
  );
}
