import { Button, Controls, Field, Heading, Select, Stack, Table } from "interspan/pages";

export default function Team() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Invite teammates" />
      <Controls size="small">
        <Field label="Email" hideLabel name="email" type="email" placeholder="name@company.com" />
        <Select
          label="Role"
          hideLabel
          name="role"
          defaultValue="editor"
          options={[
            { value: "admin", label: "Admin" },
            { value: "editor", label: "Can edit" },
            { value: "viewer", label: "Read-only" },
          ]}
        />
        <Button variant="primary">Invite</Button>
      </Controls>
      <Table
        header={false}
        label="Members"
        columns={[{ name: "Name" }, { name: "Role", align: "end", tone: "secondary" }]}
        rows={[
          ["Maya Chen", "Admin"],
          ["Leo Park", "Can edit"],
          ["Sam Ortiz", "Read-only"],
        ]}
      />
    </Stack>
  );
}
