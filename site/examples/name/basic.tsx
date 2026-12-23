import { Avatar, Name, ProviderLogo, Table } from "interspan/pages";

export default function NameBasic() {
  return (
    <Table
      label="Projects"
      columns={[{ name: "Project" }, { name: "Owner" }, { name: "Top model" }]}
      rows={[
        [
          <Name key="p" name="Atlas" href="#atlas" />,
          <Name key="o" name="Maya Patel" mark={<Avatar name="Maya Patel" round />} href="#maya" />,
          <Name key="m" name="Claude Opus 5.5" code="claude-opus-5-5" mark={<ProviderLogo name="anthropic" colored decorative />} href="#opus" />,
        ],
        [
          <Name key="p" name="Harbor" href="#harbor" state={{ tone: "error", label: "Blocked" }} />,
          <Name key="o" name="Alex Chen" mark={<Avatar name="Alex Chen" round />} href="#alex" />,
          <Name key="m" name="Gemini 3 Pro" code="gemini-3-pro" mark={<ProviderLogo name="google" colored decorative />} href="#gemini" />,
        ],
      ]}
    />
  );
}
