import { Button, Controls, Field, Select } from "interspan/pages";

export default function LayoutControls() {
  return (
    <Controls size="large">
      <Field label="Email" name="email" type="email" placeholder="name@respan.ai" />
      <Select
        label="Role"
        name="role"
        defaultValue="editor"
        options={[
          { value: "admin", label: "Admin" },
          { value: "editor", label: "Can edit" },
          { value: "viewer", label: "Read-only" },
        ]}
      />
      <Button variant="primary">Save</Button>
    </Controls>
  );
}
