import { createContext, createEffect, createMemo, createSignal, onCleanup, Show, useContext, type Accessor, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { openColumn, type CommentsColumn } from "./comments-place";
import { say } from "./words";

/** Where a message's comments stand: in the column beside it, or under it where there is no room for one. */
export type MessageCommentsPlace = "beside" | "under";

/** The column of the workspace around a message, or null where there is none. */
const Column = createContext<Accessor<CommentsColumn | null>>(() => null);

/** Gives the messages in it a column for their comments, while the work has room for one. */
export function CommentsRoom(props: { on: boolean; children: (column: JSX.Element) => JSX.Element }) {
  const [element, setElement] = createSignal<HTMLElement>();
  const [column, setColumn] = createSignal<CommentsColumn | null>(null);
  createEffect(() => {
    const own = element();
    if (props.on && own) onCleanup(openColumn(own, setColumn));
  });
  return <Column.Provider value={column}>{props.children(<div ref={setElement} class="interspan-message-comments-column" data-on={column() ? "" : undefined} />)}</Column.Provider>;
}

/** What people say about one message. It belongs to a MessageRunItem. */
export function MessageComments(props: { children: (place: MessageCommentsPlace) => JSX.Element }) {
  const column = useContext(Column);
  const shown = createMemo(() => props.children(column() ? "beside" : "under"));
  const isShown = () => shown() !== null && shown() !== undefined && shown() !== false;
  return (
    <Show when={isShown()}>
      <Show when={column()} keyed fallback={<div class="interspan-message-comments" data-place="under" role="group" aria-label={say("Comments")}>{shown()}</div>}>
        {(at) => {
          const [anchor, setAnchor] = createSignal<HTMLElement>();
          const [own, setOwn] = createSignal<HTMLElement>();
          createEffect(() => {
            const message = anchor()?.parentElement;
            const comments = own();
            if (message && comments) onCleanup(at.add(comments, message));
          });
          return (
            <>
              <span ref={setAnchor} hidden />
              <Portal mount={at.element} ref={(el) => { el.style.display = "contents"; }}>
                <div ref={setOwn} class="interspan-message-comments" data-place="beside" role="group" aria-label={say("Comments")}>{shown()}</div>
              </Portal>
            </>
          );
        }}
      </Show>
    </Show>
  );
}
