import { Checkbox, Stack } from "interspan/pages";

export default function CheckboxBasic() {
  return (
    <Stack gap={4}>
      <Checkbox label="Email me when something changes" name="updates" defaultChecked />
      <Checkbox label="Email me a weekly summary" name="summary" />
    </Stack>
  );
}
