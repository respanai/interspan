"use client";
import { MessageMedia, MessageRun, MessageRunItem, Stack } from "interspan/pages";

const photo = (n: number, width: number, height: number) => ({ kind: "picture" as const, name: `photo-${n}.jpg`, src: `/sample-${n}.jpg`, width, height });
const open = () => {};

export default function MessageMediaBasic() {
  return (
    <Stack gap={24}>
      <MessageRun role="user" author="Maya Patel" meta="9:41">
        <MessageRunItem media={<MessageMedia items={[photo(1, 1200, 800)]} onOpen={open} />}>The cover, as printed.</MessageRunItem>
      </MessageRun>
      <MessageRun role="user" variant="bubble" author="You" identity="Sam Ortiz">
        <MessageRunItem media={<MessageMedia items={[photo(2, 900, 1200), photo(3, 900, 1200)]} onOpen={open} />} />
        <MessageRunItem media={<MessageMedia items={[photo(4, 1, 1), photo(1, 1, 1), photo(2, 1, 1), photo(3, 1, 1), photo(4, 1, 1), photo(1, 1, 1)]} onOpen={open} />}>And the rest of the shoot.</MessageRunItem>
      </MessageRun>
    </Stack>
  );
}
