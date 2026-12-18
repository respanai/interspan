import { ChatReference, Stack } from "interspan/pages";

export default function ChatReferenceBasic() {
  return <Stack gap={8}>
    <ChatReference href="#plan" title="Search flow" kind="Artifact" detail="Version 2" />
    <ChatReference href="#thread" title="Review the empty state" kind="Thread" />
  </Stack>;
}
