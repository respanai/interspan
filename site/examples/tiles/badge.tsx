import { Tiles } from "interspan/pages";

export default function TilesBadge() {
  return (
    <Tiles
      columns={2}
      ratio="16:9"
      items={[
        { href: "/artifacts/pricing/", src: "/sample-1.jpg", title: "Pricing page", meta: "Maya, 2 comments", badge: { tone: "neutral", label: "Resolved" } },
        { href: "/artifacts/launch/", src: "/sample-2.jpg", title: "Launch plan", meta: "Alex, 5 comments" },
      ]}
    />
  );
}
