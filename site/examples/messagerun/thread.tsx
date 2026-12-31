"use client";
import { MessageRun, MessageRunItem, MessageThread, Stack } from "interspan/pages";

export default function MessageRunThread() {
  return (
    <Stack gap={24}>
      <MessageRun role="user" author="Maya Patel" meta="9:41">
        <MessageRunItem thread={<MessageThread count={6} status={{ label: "Unread", tone: "unread" }} last={{ author: "Pat Reyes", excerpt: "The empty state is in, and the picker opens on the right day now.", meta: "2h ago" }} onOpen={() => {}} />}>
          The new cover is ready to look at. Notes on the calendar go in here.
        </MessageRunItem>
      </MessageRun>
      <MessageRun role="user" variant="bubble" author="You" identity="Sam Ortiz">
        <MessageRunItem thread={<MessageThread count={1} status={{ label: "Resolved", tone: "success" }} last={{ author: "Maya Patel", excerpt: "Shipped.", meta: "5m ago" }} onOpen={() => {}} />}>
          Can we ship it today?
        </MessageRunItem>
      </MessageRun>
    </Stack>
  );
}
