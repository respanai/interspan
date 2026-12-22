import { Button } from "interspan/pages";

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
      <Button size="small" current>
        Current
      </Button>
    </>
  );
}
