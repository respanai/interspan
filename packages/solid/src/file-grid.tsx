import { Show } from "solid-js";
import { Keyed } from "./keyed";
import { Image } from "./image";

/**
 * One thing in a FileGrid. A folder opens. An image shows its picture; any other file shows its extension.
 * `meta` is one muted line under the name: a size, a date.
 */
export type FileItem = { key: string; name: string; meta?: string } & (
  | { kind: "folder"; src?: never }
  | { kind: "image"; src: string }
  | { kind: "file"; src?: never }
);

/**
 * Folders and files to browse, such as a media library. Folders come first, on one line each, and open with a press.
 * Files are tiles: a press picks one (`selected`, `onSelect`), a double press or Enter on the picked one opens it (`onOpen`).
 * The picture sits on a checkerboard, so a transparent image shows its edges.
 */
export function FileGrid(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What it holds, in order. */
  items: FileItem[];
  /** What is chosen. */
  selected: string | null;
  /** Runs with what was picked. */
  onSelect: (key: string) => void;
  /** Runs with what was pressed, so the page can open it. */
  onOpen: (key: string) => void;
}) {
  const folders = () => props.items.filter((item) => item.kind === "folder");
  const files = () => props.items.filter((item) => item.kind !== "folder");
  return (
    <div class="interspan-file-grid" aria-label={props.label} role="group">
      <Show when={folders().length}>
        <ul class="interspan-file-grid-folders">
          <Keyed each={folders()} by={(item) => item.key}>
            {(item) => (
              <li>
                <button type="button" class="interspan-file-grid-folder" onClick={() => props.onOpen(item().key)}>
                  <span class="interspan-file-grid-folder-mark" aria-hidden="true" />
                  <span class="interspan-file-grid-name">{item().name}</span>
                </button>
              </li>
            )}
          </Keyed>
        </ul>
      </Show>
      <Show when={files().length}>
        <ul class="interspan-file-grid-files">
          <Keyed each={files()} by={(item) => item.key}>
            {(item) => {
              const isSelected = () => item().key === props.selected;
              return (
                <li>
                  <button
                    type="button"
                    class="interspan-file-grid-file"
                    aria-pressed={isSelected()}
                    onClick={() => (isSelected() ? undefined : props.onSelect(item().key))}
                    onDblClick={() => props.onOpen(item().key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && isSelected()) {
                        e.preventDefault();
                        props.onOpen(item().key);
                      }
                    }}
                  >
                    <span class="interspan-file-grid-picture">
                      <Show when={item().kind === "image" && item().src} fallback={<span class="interspan-file-grid-extension">{item().name.split(".").pop()}</span>}>
                        {(src) => <Image src={src()} alt="" sizes="160px" priority={false} />}
                      </Show>
                    </span>
                    <span class="interspan-file-grid-caption">
                      <span class="interspan-file-grid-name">{item().name}</span>
                      <Show when={item().meta}>
                        <span class="interspan-file-grid-meta">{item().meta}</span>
                      </Show>
                    </span>
                  </button>
                </li>
              );
            }}
          </Keyed>
        </ul>
      </Show>
    </div>
  );
}
