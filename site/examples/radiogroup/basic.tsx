import { RadioGroup } from "interspan/pages";

export default function RadioGroupBasic() {
  return (
    <RadioGroup
      label="Plan"
      name="plan"
      defaultValue="team"
      options={[
        { value: "personal", label: "Personal" },
        { value: "team", label: "Team" },
        { value: "company", label: "Company" },
      ]}
    />
  );
}
