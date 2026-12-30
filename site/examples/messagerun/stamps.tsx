import { MessageRun, MessageRunItem, MessageStamp, Stack } from "interspan/pages";

export default function MessageRunStamps() {
  return <Stack gap={24}>
    <MessageStamp>Yesterday 9:41 AM</MessageStamp>
    <MessageRun role="user" author="Pat" hideAvatar hideSender>
      <MessageRunItem>Can we simplify the review?</MessageRunItem>
    </MessageRun>
    <MessageStamp>Today 2:14 PM</MessageStamp>
    <MessageRun role="user" author="Alex" variant="bubble" hideAvatar hideSender>
      <MessageRunItem>Done. Have a look.</MessageRunItem>
    </MessageRun>
  </Stack>;
}
