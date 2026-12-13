import { Site } from "@/components/doc";
import { BlockIndex } from "@/components/blocks";
import { pageMetadata } from "@/components/meta";

export const metadata = pageMetadata({
  title: "Blocks · Interspan",
  description: "Whole screens made only of Interspan components, with no CSS of their own. Copy one into your app and make it yours.",
  path: "/blocks/",
});

export default function BlocksPage() {
  return (
    <Site path="/blocks/" nav={false}>
      <BlockIndex shelf="featured" />
    </Site>
  );
}
