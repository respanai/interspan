import { ChatReference, MessageRun, MessageRunItem, ProviderLogo, Stack } from "interspan/pages";

export default function MessageRunBasic() {
  return <Stack gap={24}>
    <MessageRun role="user" author="Pat" identity="Pat Kim" meta="9:41">
      <MessageRunItem thread={<ChatReference href="#review" title="2 replies" />}>Can we simplify the review?</MessageRunItem>
      <MessageRunItem>Keep the conversation beside the changes.</MessageRunItem>
    </MessageRun>
    <MessageRun role="assistant" author="Claude Code" identity="Claude Code" hideAvatar tagIcon={<ProviderLogo name="anthropic" decorative />} tag="Opus 5.5" source="Studio / Pat" meta="9:42">
      <MessageRunItem>I’ll group related changes and keep the review in this thread.</MessageRunItem>
      <MessageRunItem><ChatReference href="#review" title="Review changes" kind="Artifact" detail="Version 2" /></MessageRunItem>
    </MessageRun>
    <MessageRun role="user" author="You" identity="Alex Li" variant="bubble" hideSender><MessageRunItem>Start with the empty state.</MessageRunItem></MessageRun>
  </Stack>;
}
