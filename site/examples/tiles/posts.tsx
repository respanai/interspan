import { Tiles } from "interspan/react";

export default function TilesPosts() {
  return (
    <Tiles
      columns={2}
      ratio="16:9"
      order="meta-title"
      priority={2}
      items={[
        { href: "/blog/perception/", src: "/sample-1.jpg", title: "Perception that keeps its place for hours", meta: "Research" },
        { href: "/blog/edge/", src: "/sample-2.jpg", title: "How we serve a model at the edge", meta: "Engineering" },
      ]}
    />
  );
}
