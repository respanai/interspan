import { Field, Stack } from "interspan/pages";

export default function FieldHint() {
  return (
    <Stack gap={24}>
      <Field label="Description" name="description" multiline hint="About 155 characters. Used in search results." />
      <Field label="URL" name="slug" mono disabled defaultValue="/blog/gateway-launch" hint="Fixed once the post exists." />
      <Field label="Published" name="date" type="date" defaultValue="2026-12-01" />
    </Stack>
  );
}
