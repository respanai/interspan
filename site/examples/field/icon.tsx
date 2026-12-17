import { Field, Stack } from "interspan/pages";

// Any 24 by 24 line icon. The field sizes it as a button of its size would and gives it the muted ink.
const Search = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </svg>
);

export default function FieldIcon() {
  return (
    <Stack gap={24}>
      <Field label="Search models" name="models" type="search" hideLabel placeholder="Search models" icon={<Search />} enterKeyHint="search" />
      <Field size="small" label="Search logs" name="logs" type="search" hideLabel placeholder="Search logs" icon={<Search />} enterKeyHint="search" />
    </Stack>
  );
}
