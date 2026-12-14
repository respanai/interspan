import { Site } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { Create } from "@/components/create";
import { readCreateTokens } from "@/components/create-tokens";

export const metadata = pageMetadata({
  title: "Create · Interspan",
  description: "Pick a brand color, the tone of the grays and a scale. Every part follows at once, in light and dark. Copy the theme or share the link.",
  path: "/create/",
});

export default function CreatePage() {
  return (
    <Site path="/create/" nav={false}>
      <Create tokens={readCreateTokens()} />
    </Site>
  );
}
