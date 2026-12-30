import { createSignal, Show, type JSX } from "solid-js";
import { flag } from "./flag";

/**
 * An area that takes files dropped on it, such as a folder of a media library. While files are held over it a dashed
 * frame says what will happen (`label`: "Drop to upload to blogs"). Only files count: dragged text or links pass through.
 */
export function Dropzone(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** Runs with the files. */
  onFiles: (files: File[]) => void;
  children: JSX.Element;
}) {
  const [isOver, setIsOver] = createSignal(false);
  // Entering a child fires leave on the parent; count the edges crossed instead.
  let depth = 0;
  const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files") ?? false;
  return (
    <div
      class="interspan-dropzone"
      data-over={flag(isOver())}
      onDragEnter={(e) => {
        if (!hasFiles(e)) return;
        depth += 1;
        setIsOver(true);
      }}
      onDragOver={(e) => {
        if (hasFiles(e)) e.preventDefault();
      }}
      onDragLeave={(e) => {
        if (!hasFiles(e)) return;
        depth = Math.max(0, depth - 1);
        if (!depth) setIsOver(false);
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth = 0;
        setIsOver(false);
        props.onFiles(Array.from(e.dataTransfer?.files ?? []));
      }}
    >
      {props.children}
      <Show when={isOver()}>
        <div class="interspan-dropzone-frame" aria-hidden="true">
          {props.label}
        </div>
      </Show>
    </div>
  );
}
