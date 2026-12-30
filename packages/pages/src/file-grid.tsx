"use client";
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
  const folders = props.items.filter((item) => item.kind === "folder");
  const files = props.items.filter((item) => item.kind !== "folder");
  return (
    <div className="interspan-file-grid" aria-label={props.label} role="group">
      {folders.length ? (
        <ul className="interspan-file-grid-folders">
          {folders.map((item) => (
            <li key={item.key}>
              <button type="button" className="interspan-file-grid-folder" onClick={() => props.onOpen(item.key)}>
                <span className="interspan-file-grid-folder-mark" aria-hidden="true" />
                <span className="interspan-file-grid-name">{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {files.length ? (
        <ul className="interspan-file-grid-files">
          {files.map((item) => {
            const isSelected = item.key === props.selected;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  className="interspan-file-grid-file"
                  aria-pressed={isSelected}
                  onClick={(e) => (opensFile(e.nativeEvent, isSelected) ? props.onOpen(item.key) : isSelected ? undefined : props.onSelect(item.key))}
                >
                  <span className="interspan-file-grid-picture">
                    {item.kind === "image" ? (
                      <Image src={item.src} alt="" sizes="160px" priority={false} />
                    ) : (
                      <span className="interspan-file-grid-extension">{item.name.split(".").pop()}</span>
                    )}
                  </span>
                  <span className="interspan-file-grid-caption">
                    <span className="interspan-file-grid-name">{item.name}</span>
                    {item.meta ? <span className="interspan-file-grid-meta">{item.meta}</span> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
