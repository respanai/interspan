import { Cell, Grid, LinkCard, ProviderLogo } from "interspan/pages";

export default function LinkCardBasic() {
  return (
    <Grid columns={3}>
      <Cell span={1}>
        <LinkCard href="/docs/providers/openai/" logo={<ProviderLogo name="openai" decorative />} name="OpenAI" description="Chat, embeddings and images." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/providers/anthropic/" logo={<ProviderLogo name="anthropic" decorative />} name="Anthropic" description="Claude models with prompt caching." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/providers/google/" logo={<ProviderLogo name="google" decorative />} name="Google Gemini" description="Long context and video input." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/providers/meta/" logo={<ProviderLogo name="meta" decorative />} name="Meta" description="Llama models with open weights." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/providers/deepseek/" logo={<ProviderLogo name="deepseek" decorative />} name="DeepSeek" description="Reasoning models at low cost." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/providers/xai/" logo={<ProviderLogo name="xai" decorative />} name="xAI" description="Grok models with live search." />
      </Cell>
    </Grid>
  );
}
