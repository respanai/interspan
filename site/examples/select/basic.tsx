import { Select } from "interspan/pages";

export default function SelectBasic() {
  return (
    <Select
      size="large"
      label="Country"
      name="country"
      placeholder="Choose a country"
      options={[
        { value: "ca", label: "Canada" },
        { value: "de", label: "Germany" },
        { value: "jp", label: "Japan" },
      ]}
    />
  );
}
