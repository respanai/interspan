import { Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A model provider’s logo, as tall as the capitals beside it.";

export const metadata = docMetadata("ProviderLogo", LEAD, "/pages/provider-logo/");

export default function Page() {
  return (
    <Doc path="/pages/provider-logo/" name="ProviderLogo" lead={LEAD}>
      <Section name="Logos">
        <Example name="providerlogo/all" />
      </Section>
      <Section name="In a line">
        <Example name="providerlogo/inline" />
      </Section>
      <Section name="Any other provider">
        <Example name="providerlogo/pictures" />
        <Text size="body">A picture shows in gray. With none, it shows the name’s first letter.</Text>
      </Section>
      <Section name="Props">
        <Props
          of="ProviderLogo"
          rows={[
            ["name", "openai, anthropic, google, mistral, meta, deepseek, xai, vercel, claude-code, codex, antigravity"],
            ["src, label", "In place of name, for any other provider: its picture and what it is called"],
            ["colored", "In the provider’s own colors. A black or white one takes the text’s.", "The text’s color"],
            ["size", "icon for a logo that stands alone", "The height of a capital"],
            ["decorative", "Not read out, for a logo beside its written name"],
          ]}
        />
      </Section>
      <Source name="provider-logo" />
    </Doc>
  );
}
