import { RadioGroup } from "interspan/react";

export default function RadioGroupSmall() {
  return (
    <RadioGroup
      label="Speed"
      name="speed"
      size="small"
      defaultValue="1"
      options={[
        { value: "0.5", label: "Half speed" },
        { value: "1", label: "Normal" },
        { value: "2", label: "Double" },
      ]}
    />
  );
}
