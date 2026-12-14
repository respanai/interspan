import { Button, Tooltip } from "interspan/react";

export default function MotionRow() {
  return (
    <>
      <Tooltip content="Saves a draft">
        <Button size="small" variant="secondary">
          Save
        </Button>
      </Tooltip>
      <Tooltip content="Makes a copy">
        <Button size="small" variant="secondary">
          Duplicate
        </Button>
      </Tooltip>
      <Tooltip content="Sends it to review">
        <Button size="small" variant="secondary">
          Share
        </Button>
      </Tooltip>
    </>
  );
}
