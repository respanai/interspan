import { Callout, Stack, Text } from "interspan/pages";

// Any 24 by 24 line icon. The callout sizes it and gives it the tone's color.
const Alert = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 3 2 20h20L12 3Z" />
    <path d="M12 10v4M12 17v.01" />
  </svg>
);
const Info = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7v.01" />
  </svg>
);

export default function CalloutIcon() {
  return (
    <Stack gap={40}>
      <Callout tone="warning" icon={<Alert />} data-source="keys">
        <Text size="body">This key was made for testing. Make a new one before you go live.</Text>
      </Callout>
      <Callout tone="note" icon={<Info />}>
        <Text size="body">Filters apply to every chart on the page.</Text>
      </Callout>
    </Stack>
  );
}
