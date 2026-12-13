import { Checkbox, Stack } from "interspan/pages";

export default function CheckboxDisabled() {
  return (
    <Stack gap={4}>
      <Checkbox label="Share clips with the team" name="share" size="small" />
      <Checkbox label="Keep raw footage after export, so the clips can be cut again later without asking for the source" name="keep" size="small" defaultChecked />
      <Checkbox label="Train on my clips" name="train" size="small" disabled />
      <Checkbox label="Workspace default" name="default" size="small" defaultChecked disabled />
    </Stack>
  );
}
