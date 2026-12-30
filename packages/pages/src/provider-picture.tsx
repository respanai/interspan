"use client";

/** A provider outside the set: its own picture, and its first letter until that is there. Apart from the set, so a server page
 * that shows a logo sends the browser its paths and not all of them. */
export function ProviderPicture(props: { src: string | null; label: string; decorative?: boolean; size?: "icon" }) {
  const { src, label } = props;
  return (
    <span className="interspan-provider-logo" data-size={props.size} data-picture="" role={props.decorative ? undefined : "img"} aria-label={props.decorative ? undefined : label} aria-hidden={props.decorative ? true : undefined}>
      <span className="interspan-provider-logo-letter">{label.trim().slice(0, 1).toUpperCase()}</span>
      {src ? <img key={src} ref={syncPicture} src={src} alt="" loading="lazy" decoding="async" onLoad={(e) => syncPicture(e.currentTarget)} onError={(e) => syncPicture(e.currentTarget)} /> : null}
    </span>
  );
}

// The load or error event can precede hydration. Check the mounted image too.
function syncPicture(image: HTMLImageElement | null) {
  if (image) image.toggleAttribute("data-loaded", image.complete && image.naturalWidth > 0);
}
