import { Tiles } from "interspan/react";

export default function TilesBasic() {
  return (
    <Tiles
      columns={2}
      ratio="3:2"
      items={[
        { href: "/work/first/", src: "/sample-1.jpg", title: "The first project", meta: "Client, 2026" },
        { href: "/work/second/", src: "/sample-2.jpg", title: "The second project", meta: "Client, 2026" },
        { href: "/work/third/", src: "/sample-3.jpg", title: "The third project", meta: "Client, 2025" },
        { href: "/work/fourth/", src: "/sample-4.jpg", title: "The fourth project", meta: "Client, 2025" },
      ]}
    />
  );
}
