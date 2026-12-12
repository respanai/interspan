import { Button, Tooltip } from "@respan/paper";

export default function TooltipBasic() {
  return (
    <Tooltip content="Saves a draft">
      <Button size="small" variant="secondary">
        Save
      </Button>
    </Tooltip>
  );
}
