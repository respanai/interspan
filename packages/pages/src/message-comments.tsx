"use client";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { openColumn, type CommentsColumn } from "./comments-place";
import { say } from "./words";

/** Where a message's comments stand: in the column beside it, or under it where there is no room for one. */
export type MessageCommentsPlace = "beside" | "under";

/** The column of the workspace around a message, or null where there is none. */
const Column = createContext<CommentsColumn | null>(null);

/** Gives the messages in it a column for their comments, while the work has room for one. */
export function CommentsRoom(props: { on: boolean; children: (column: ReactNode) => ReactNode }) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [column, setColumn] = useState<CommentsColumn | null>(null);
  useLayoutEffect(() => (props.on && element ? openColumn(element, setColumn) : undefined), [element, props.on]);
  return <Column value={column}>{props.children(<div ref={setElement} className="interspan-message-comments-column" data-on={column ? "" : undefined} />)}</Column>;
}

/** What people say about one message. It belongs to a MessageRunItem. */
export function MessageComments(props: { children: (place: MessageCommentsPlace) => ReactNode }) {
  const column = useContext(Column);
  const anchor = useRef<HTMLSpanElement>(null);
  const own = useRef<HTMLDivElement>(null);
  const shown = props.children(column ? "beside" : "under");
  const isShown = shown !== null && shown !== undefined && shown !== false;
  useLayoutEffect(() => {
    const message = anchor.current?.parentElement;
    return column && own.current && message ? column.add(own.current, message) : undefined;
  }, [column, isShown]);
  if (!isShown) return null;
  const comments = <div ref={own} className="interspan-message-comments" data-place={column ? "beside" : "under"} role="group" aria-label={say("Comments")}>{shown}</div>;
  return column ? <><span ref={anchor} hidden />{createPortal(comments, column.element)}</> : comments;
}
