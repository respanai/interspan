import { Button, Checkbox, Field, Select, Stack } from "interspan/react";

export default function FieldForm() {
  return (
    <form action="/subscribe/">
      <Stack gap={24}>
        <Field
          size="large"
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
        />
        <Select
          size="large"
          label="Role"
          name="role"
          placeholder="Choose a role"
          options={[
            { value: "design", label: "Design" },
            { value: "engineering", label: "Engineering" },
          ]}
        />
        <Checkbox label="Email me a weekly summary" name="summary" />
        <Button size="large" variant="primary" type="submit" fullWidth>
          Button
        </Button>
      </Stack>
    </form>
  );
}
