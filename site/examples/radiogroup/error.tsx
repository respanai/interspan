import { RadioGroup } from "interspan/react";

export default function RadioGroupError() {
  return (
    <RadioGroup
      label="Plan"
      name="plan"
      error="Choose a plan."
      options={[
        { value: "personal", label: "Personal" },
        { value: "team", label: "Team" },
        { value: "company", label: "Company" },
      ]}
    />
  );
}
