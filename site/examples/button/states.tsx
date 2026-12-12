import { Button } from "@respan/paper";

export default function ButtonStates() {
  return (
    <>
      <Button size="small" variant="primary" disabled>
        Disabled
      </Button>
      <Button size="small" variant="secondary" disabled>
        Disabled
      </Button>
      <Button size="small" variant="primary" href="#">
        As a link
      </Button>
    </>
  );
}
