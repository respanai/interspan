import { TopLists } from "interspan/charts";
import { ProviderLogo } from "interspan/pages";

export default function TopListsNumbers() {
  return (
    <TopLists
      lists={[
        {
          label: "Providers by spend",
          format: "money",
          items: [
            { name: "Anthropic", mark: <ProviderLogo name="anthropic" colored decorative />, value: 18430 },
            { name: "OpenAI", mark: <ProviderLogo name="openai" colored decorative />, value: 9120 },
            { name: "Mistral", mark: <ProviderLogo name="mistral" colored decorative />, value: 640 },
          ],
        },
        {
          label: "Projects by requests",
          items: [
            { name: "Support agent", value: 1_284_000 },
            { name: "Night transcription for the Harbor call center", value: 402_000 },
            { name: "Search", value: 98_400 },
          ],
        },
      ]}
    />
  );
}
