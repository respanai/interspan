import { ProviderLogo, Row } from "interspan/pages";

const PICTURE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 4l7 16H5z"/></svg>');

export default function LinkCardLogos() {
  return (
    <Row gap={16}>
      <ProviderLogo name="anthropic" size="icon" colored />
      <ProviderLogo name="google" size="icon" colored />
      <ProviderLogo name="mistral" size="icon" colored />
      <ProviderLogo name="openai" size="icon" colored />
      <ProviderLogo src={PICTURE} label="Acme AI" size="icon" />
      <ProviderLogo src={null} label="Globex" size="icon" />
    </Row>
  );
}
