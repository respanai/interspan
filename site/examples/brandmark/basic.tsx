import { BrandMark, Button, Row, Stack, Text } from "interspan/pages";

export default function BrandMarkBasic() {
  return (
    <Stack gap={24}>
      <Stack gap={8}>
        <Button size="large" leftIcon={<BrandMark name="google" decorative />} fullWidth>
          Continue with Google
        </Button>
        <Button size="large" leftIcon={<BrandMark name="github" decorative />} fullWidth>
          Continue with GitHub
        </Button>
      </Stack>
      <Row>
        {([["x", "X"], ["linkedin", "LinkedIn"], ["youtube", "YouTube"], ["reddit", "Reddit"], ["instagram", "Instagram"]] as const).map(([name, label]) => (
          <Button key={name} size="small" variant="plain" icon={<BrandMark name={name} decorative />} label={label} href={`https://example.com/${name}`} />
        ))}
      </Row>
      <Row gap={16}>
        {(["linear", "google-calendar", "gmail", "claude"] as const).map((name) => (
          <Text key={name}><BrandMark name={name} /></Text>
        ))}
      </Row>
    </Stack>
  );
}
