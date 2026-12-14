import { Button } from "interspan/react";

export default function ButtonStates() {
  return (
    <>
      <Button size="small" variant="primary" disabled>
        Disabled
      </Button>
      <Button size="small" variant="secondary" disabled>
        Disabled
      </Button>
      <Button size="small" variant="primary" href="/start/">
        As a link
      </Button>
    </>
  );
}
