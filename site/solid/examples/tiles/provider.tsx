import { ImageProvider, Tiles, type ImageProps } from "@interspan/solid";

const WIDTHS = [640, 960, 1280];

/** An image from a CDN that resizes, filling the box each tile has shaped. */
const Image = (props: ImageProps) => (
  <img
    src={props.src}
    srcset={WIDTHS.map((width) => `${props.src}?w=${width} ${width}w`).join(", ")}
    sizes={props.sizes}
    alt={props.alt}
    loading={props.priority ? "eager" : "lazy"}
  />
);

export default function TilesProvider() {
  return (
    <ImageProvider component={Image}>
      <Tiles
        columns={2}
        ratio="3:2"
        priority={2}
        items={[
          { href: "/work/third/", src: "/sample-3.jpg", title: "The third project", meta: "Client, 2025" },
          { href: "/work/fourth/", src: "/sample-4.jpg", title: "The fourth project", meta: "Client, 2025" },
        ]}
      />
    </ImageProvider>
  );
}
