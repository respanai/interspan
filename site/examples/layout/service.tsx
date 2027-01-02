import { BrandMark, Button, Row, Section, Stack, Text } from "interspan/pages";

const SERVICES = [
  { mark: "linear", name: "Linear", says: "Ana in Acme", action: "Disconnect" },
  { mark: "google-calendar", name: "Google Calendar", says: "Time off goes both ways.", action: "Connect" },
  { mark: "gmail", name: "Gmail", says: "ana@example.com", action: "Disconnect" },
  { mark: "claude", name: "Claude", says: "Reads and writes your chats as you.", action: "Connect" },
] as const;

export default function LayoutService() {
  return (
    <Stack gap={40}>
      {SERVICES.map(({ mark, name, says, action }) => (
        <Section key={name} wide icon={<BrandMark name={mark} decorative />} name={name}>
          <Row spread>
            <Text>{says}</Text>
            <Button size="small" aria-label={`${action} ${name}`}>{action}</Button>
          </Row>
        </Section>
      ))}
    </Stack>
  );
}
