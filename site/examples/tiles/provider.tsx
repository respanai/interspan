"use client";
import NextImage from "next/image";
import { ImageProvider, Tiles, type ImageProps } from "interspan/pages";

/** next/image, filling the box each tile has shaped. */
const Image = (props: ImageProps) => <NextImage {...props} fill />;

export default function TilesProvider() {
  return (
    <ImageProvider component={Image}>
      <Tiles
        columns={2}
        ratio="3:2"
        priority={2}
        items={[
          { href: "#", src: "/sample-3.jpg", title: "The third project", meta: "Client, 2025" },
          { href: "#", src: "/sample-4.jpg", title: "The fourth project", meta: "Client, 2025" },
        ]}
      />
    </ImageProvider>
  );
}
