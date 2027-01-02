"use client";
import { useState } from "react";
import { Button, ChatWorkspace, Heading, MessageRun, MessageRunItem, MessageThread, PromptBox } from "interspan/pages";

const SAID = [
  { author: "Pat", identity: "Pat Kim", words: "Exports read the same file. Do they still work?", at: "9:46" },
  { author: "You", identity: "Alex Li", words: "Yes, they keep the old reader.", at: "9:48" },
];

export default function ChatWorkspaceComments() {
  const [text, setText] = useState("");
  const [comment, setComment] = useState("");
  const [isOpen, setOpen] = useState(false);
  return <ChatWorkspace
    label="Speed up the import page"
    comments
    toolbar={<Heading size="title" title="Speed up the import page" />}
    prompt={<PromptBox fill rows={1} label="Message" value={text} onChange={setText} placeholder="Message Claude Code…" trailing={<Button size="small" variant="primary" disabled={!text.trim()} onClick={() => setText("")}>Send</Button>} />}
  >
    <MessageRun role="user" author="You" identity="Alex Li" variant="bubble" meta="9:41">
      <MessageRunItem>The import page takes nine seconds to show a row.</MessageRunItem>
    </MessageRun>
    <MessageRun role="assistant" author="Claude Code" hideAvatar meta="9:43">
      <MessageRunItem comments={(place) => place === "under" && !isOpen
        ? <MessageThread of="comments" count={SAID.length} last={{ author: "You", excerpt: "Yes, they keep the old reader.", meta: "9:48" }} onOpen={() => setOpen(true)} />
        : <>
          {SAID.map((one) => <MessageRun key={one.at} role="user" author={one.author} identity={one.identity} meta={one.at}><MessageRunItem>{one.words}</MessageRunItem></MessageRun>)}
          <PromptBox fill rows={1} variant="line" label="Comment" value={comment} onChange={setComment} placeholder="Comment…" trailing={<Button size="small" disabled={!comment.trim()} onClick={() => setComment("")}>Comment</Button>} />
        </>}>
        The page reads the whole file before it shows anything. I’ll show each row as it is read.
      </MessageRunItem>
    </MessageRun>
    <MessageRun role="assistant" author="Claude Code" hideAvatar meta="9:52">
      <MessageRunItem comments={() => <MessageRun role="user" author="Sam" identity="Sam Chen" meta="9:55"><MessageRunItem>Trying it on the large file now.</MessageRunItem></MessageRun>}>
        Done. The first rows show after 0.4 seconds, and exports are unchanged.
      </MessageRunItem>
    </MessageRun>
  </ChatWorkspace>;
}
