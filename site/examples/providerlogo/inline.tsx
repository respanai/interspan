import { ProviderLogo, Row, Text } from "interspan/pages";

export default function ProviderLogoInline() {
  return (
    <Row gap={8} align="baseline">
      <ProviderLogo name="anthropic" decorative />
      <Text as="span">Claude Sonnet 4.6</Text>
    </Row>
  );
}
