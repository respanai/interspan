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

/** Whether a press opens a file or only picks it. The keys and a screen reader press with no count of clicks (detail 0). */
const opensFile = (e: MouseEvent, isSelected: boolean) => e.detail === 2 || (isSelected && e.detail < 2 && (e.detail === 0 || (e as PointerEvent).pointerType === "touch"));

/**
 * Folders and files to browse, such as a media library. Folders come first, on one line each, and open with a press.
 * Files are tiles: a press picks one (`selected`, `onSelect`). A double press opens it (`onOpen`), and so does a tap, Enter or
 * a screen reader's press on the picked one.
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
                    onClick={(e) => (opensFile(e, isSelected()) ? props.onOpen(item().key) : isSelected() ? undefined : props.onSelect(item().key))}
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
