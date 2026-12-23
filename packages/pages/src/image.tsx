"use client";
import { createContext, createElement, useContext, type ComponentType, type ReactNode } from "react";

/** What every component hands its image. The image fills a box the component has already shaped. */
export type ImageProps = {
  src: string;
  alt: string;
  /** How wide the image shows at each window width, for the browser to pick a file. */
  sizes: string;
  /** Load it first and at once: an image in view when the page opens. */
  priority: boolean;
};

const ImageComponent = createContext<ComponentType<ImageProps> | null>(null);

/**
 * The image every component renders, for a framework's own: next/image, for one, given `fill`, since the box has its shape already.
 * Without it every image is a plain <img>, lazy unless it has priority.
 */
export function ImageProvider(props: {
  /** What every component draws in place of the plain element. */
  component: ComponentType<ImageProps>;
  children: ReactNode;
}) {
  return <ImageComponent.Provider value={props.component}>{props.children}</ImageComponent.Provider>;
}

/** An <img>, or the provider's image. */
export function Image(props: ImageProps) {
  const Provided = useContext(ImageComponent);
  // The provider's component is one per app, not made here, so it keeps its state across renders.
  if (Provided) return createElement(Provided, props);
  return (
    <img
      src={props.src}
      alt={props.alt}
      sizes={props.sizes}
      loading={props.priority ? "eager" : "lazy"}
      fetchPriority={props.priority ? "high" : undefined}
      decoding="async"
    />
  );
}
