import { Button, Tooltip } from "interspan/pages";

export default function TooltipBasic() {
  return (
    <Tooltip content="Saves a draft">
      <Button size="small" variant="secondary">
        Save
      </Button>
    </Tooltip>
  );
}
