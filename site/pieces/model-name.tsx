import { ProviderLogo, Row, Text, type ProviderName } from "interspan/react";

/** A model as a gateway lists it: its maker's logo, then its name. */
export function ModelName(props: { logo: ProviderName; name: string }) {
  return (
    <Row gap={8} align="baseline">
      <ProviderLogo name={props.logo} decorative />
      <Text as="span" size="body">
        {props.name}
      </Text>
    </Row>
  );
}
