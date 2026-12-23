import { Message, Stack } from "interspan/pages";

export default function MessageBasic() {
  return (
    <Stack gap={24}>
      <Message role="user" author="Maya Patel" meta="9:41 AM">
        Why did the export fail last night?
      </Message>
      <Message role="assistant" author="Claude" tag="Agent" meta="9:42 AM">
        The bucket was full. I cleared last month’s files and ran it again. It finished at 9:42.
      </Message>
      <Message role="system" author="System" meta="9:42 AM" dimmed>
        Export finished
      </Message>
    </Stack>
  );
}
