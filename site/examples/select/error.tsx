import { Select } from "interspan/pages";

export default function SelectError() {
  return (
    <Select
      label="Country"
      name="country"
      placeholder="Choose a country"
      error="Choose where you live."
      options={[
        { value: "ca", label: "Canada" },
        { value: "de", label: "Germany" },
        { value: "jp", label: "Japan" },
      ]}
    />
  );
}
