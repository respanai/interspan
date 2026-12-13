import { Button, Field, Row, Select } from "interspan/pages";

export default function SelectSizes() {
  return (
    <Row gap={16} align="end">
      <Field size="small" label="Email" name="email" type="email" placeholder="name@example.com" />
      <Select
        size="small"
        label="Role"
        name="role"
        defaultValue="member"
        options={[
          { value: "member", label: "Member" },
          { value: "admin", label: "Admin" },
        ]}
      />
      <Button size="small" type="submit">
        Invite
      </Button>
    </Row>
  );
}
