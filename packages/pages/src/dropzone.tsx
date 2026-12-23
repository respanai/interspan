"use client";
import { useRef, useState, type ReactNode } from "react";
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
  children: ReactNode;
}) {
  const [isOver, setIsOver] = useState(false);
  // Entering a child fires leave on the parent; count the edges crossed instead.
  const depth = useRef(0);
  const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes("Files");
  return (
    <div
      className="interspan-dropzone"
      data-over={flag(isOver)}
      onDragEnter={(e) => {
        if (!hasFiles(e)) return;
        depth.current += 1;
        setIsOver(true);
      }}
      onDragOver={(e) => {
        if (hasFiles(e)) e.preventDefault();
      }}
      onDragLeave={(e) => {
        if (!hasFiles(e)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (!depth.current) setIsOver(false);
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current = 0;
        setIsOver(false);
        props.onFiles(Array.from(e.dataTransfer.files));
      }}
    >
      {props.children}
      {isOver ? (
        <div className="interspan-dropzone-frame" aria-hidden="true">
          {props.label}
        </div>
      ) : null}
    </div>
  );
}
