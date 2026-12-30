import { createContext, Show, useContext, type Component, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

/** What every component hands its image. The image fills a box the component has already shaped. */
export type ImageProps = {
  src: string;
  alt: string;
  /** How wide the image shows at each window width, for the browser to pick a file. */
  sizes: string;
  /** Load it first and at once: an image in view when the page opens. */
  priority: boolean;
};

const ImageComponent = createContext<Component<ImageProps> | null>(null);

/**
 * The image every component renders, for a framework's own: an image CDN's component, for one, given that the box has its shape already.
 * Without it every image is a plain <img>, lazy unless it has priority.
 */
export function ImageProvider(props: {
  /** What every component draws in place of the plain element. */
  component: Component<ImageProps>;
  children: JSX.Element;
}) {
  return <ImageComponent.Provider value={props.component}>{props.children}</ImageComponent.Provider>;
}

/** An <img>, or the provider's image. */
export function Image(props: ImageProps) {
  const Provided = useContext(ImageComponent);
  return (
    <Show
      when={Provided}
      fallback={
        <img
          src={props.src}
          alt={props.alt}
          sizes={props.sizes}
          loading={props.priority ? "eager" : "lazy"}
          fetchpriority={props.priority ? "high" : undefined}
          decoding="async"
        />
      }
    >
      {(component) => <Dynamic component={component()} {...props} />}
    </Show>
  );
}
