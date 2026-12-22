import { RadioGroup } from "interspan/pages";

export default function RadioGroupDescribed() {
  return (
    <RadioGroup
      label="Role"
      name="role"
      defaultValue="member"
      options={[
        { value: "admin", label: "Admin", description: "Manage members, billing and settings for every project." },
        { value: "member", label: "Member", description: "Use and configure every feature." },
        { value: "guest", label: "Guest", description: "Open only the projects they are given.", disabled: true },
      ]}
    />
  );
}
