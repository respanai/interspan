"use client";
import { Rows } from "interspan/pages";

export default function IssueKeyRows() {
  return <Rows label="Chats" items={[
    { id: "1", status: { label: "Working", tone: "neutral", mark: "circle-loading" }, issue: { key: "ENG-7", priority: 1 }, title: "Fix the failing build", trail: "now", onOpen: () => {} },
    { id: "2", status: { label: "Needs you", tone: "attention", mark: "circle-half" }, issue: { key: "ENG-48", priority: 0 }, title: "Group logs by session", trail: "2 h", onOpen: () => {} },
  ]} />;
}
