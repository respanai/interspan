import { LinkCard, Stack } from "interspan/pages";

const Mark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <rect x="4" y="4" width="16" height="16" />
  </svg>
);

export default function LinkCardBasic() {
  return (
    <Stack gap={8}>
      <LinkCard href="/docs/" logo={<Mark />} name="Name" description="One line about where it goes." />
      <LinkCard href="https://example.com" logo={<Mark />} name="Name" description="One line about where it goes." />
    </Stack>
  );
}
