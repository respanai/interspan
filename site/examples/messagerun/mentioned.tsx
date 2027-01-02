"use client";
import { Badge, MessageRun, MessageRunItem, Stack } from "interspan/pages";

export default function MessageRunMentioned() {
  return (
    <Stack gap={24}>
      <MessageRun role="user" author="Maya Patel" meta="9:41">
        <MessageRunItem>The new cover is ready to look at.</MessageRunItem>
      </MessageRun>
      <MessageRun mentioned role="user" author="Pat Reyes" meta="9:44">
        <MessageRunItem><p><Badge tone="attention">@everyone</Badge> the calendar moves to the new picker today.</p></MessageRunItem>
      </MessageRun>
      <MessageRun role="user" variant="bubble" author="You" identity="Sam Ortiz">
        <MessageRunItem>Ship it.</MessageRunItem>
      </MessageRun>
    </Stack>
  );
}
