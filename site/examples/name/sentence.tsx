import { Avatar, Name, ProviderLogo, Text } from "interspan/pages";

export default function NameSentence() {
  return (
    <Text size="body">
      <Name name="Maya Patel" mark={<Avatar name="Maya Patel" round />} href="#maya" /> moved{" "}
      <Name name="Atlas" href="#atlas" /> to{" "}
      <Name name="Claude Opus 5.5" code="claude-opus-5-5" showCode mark={<ProviderLogo name="anthropic" decorative />} href="#opus" />.
    </Text>
  );
}
