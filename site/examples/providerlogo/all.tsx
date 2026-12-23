import { ProviderLogo, Row, type ProviderName } from "interspan/pages";

const PROVIDERS: ProviderName[] = ["openai", "anthropic", "google", "mistral", "meta", "deepseek", "xai", "vercel", "claude-code", "codex", "antigravity"];

export default function ProviderLogoAll() {
  return (
    <Row gap={24}>
      {PROVIDERS.map((name) => (
        <ProviderLogo key={name} name={name} size="icon" colored />
      ))}
    </Row>
  );
}
