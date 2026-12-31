import { Tiles } from "interspan/pages";

export default function TilesBadge() {
  return (
    <Tiles
      columns={2}
      ratio="16:9"
      items={[
        { href: "/artifacts/pricing/", src: "/sample-1.jpg", title: "Pricing page", by: { name: "Maya" }, meta: "2 comments", badge: { tone: "neutral", label: "Resolved" } },
        { href: "/artifacts/launch/", src: "/sample-2.jpg", title: "Launch plan", by: { name: "Alex" }, meta: "5 comments" },
      ]}
    />
  );
}
