"use client";
import { Button, Field, Form, Select } from "interspan/pages";

export default function FormSettings() {
  return (
    <Form
      onSubmit={(e) => e.preventDefault()}
      actions={
        <>
          <Button variant="primary" type="submit">
            Save
          </Button>
          <Button variant="plain">Discard</Button>
        </>
      }
    >
      <Field label="Workspace name" name="name" defaultValue="Tidewater Lab" />
      <Select
        label="Region"
        name="region"
        defaultValue="us-west"
        options={[
          { value: "us-west", label: "US West" },
          { value: "eu", label: "Europe" },
        ]}
      />
    </Form>
  );
}
