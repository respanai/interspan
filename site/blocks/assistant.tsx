"use client";
import { useState } from "react";
import { Button, Heading, Menu, Message, Page, PromptBox, SidePanel, Table, Text } from "interspan/pages";
import { BarChart } from "interspan/charts";

const NAV = [{ name: "Workspace", items: [{ name: "Usage", href: "#usage" }, { name: "Members", href: "#members" }, { name: "Keys", href: "#keys" }] }];

const DAYS = [820, 940, 1010, 760, 1180, 1240, 1090].map((spend, i) => ({ day: `2026-12-${14 + i}`, spend }));

const TALKS = {
  "Spend last week": [
    "Which route cost the most last week?",
    "support-reply, at $1,204.50. It ran 48,210 times, 12% more than the week before.",
    "Why did it grow?",
    "The Harbor inbox moved to it on Dec 17. Its requests went from 4,100 to 9,800 a day, and the price of each stayed the same.",
  ],
  "Failed keys": ["Which keys failed today?", "Only staging-2. It has been past its limit since 9:14 AM."],
};

const PLUS = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 3v10M3 8h10" />
  </svg>
);
const CLOCK = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="8" cy="8" r="5.5" />
    <path d="M8 5v3.2l2 1.3" />
  </svg>
);

/** An app whose assistant opens from the header. The panel belongs to the Page, not to one screen, so it stays from page
 * to page: the page makes room for it on a desktop, and it lies over the page on anything smaller. */
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState<number>();
  const [text, setText] = useState("");
  const [said, setSaid] = useState(TALKS["Spend last week"]);
  const send = () => {
    if (!text.trim()) return;
    setSaid([...said, text, "Your model’s answer goes here."]);
    setText("");
  };
  return (
    <Page
      layout="app"
      header="both"
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#usage", label: "Tidewater" }}
      home="#usage"
      actions={
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          Assistant
        </Button>
      }
      nav={{ groups: NAV, current: "#usage" }}
      panel={
        <SidePanel
          open={open}
          onClose={() => setOpen(false)}
          title="Assistant"
          follow
          width={width}
          onResize={setWidth}
          actions={
            <>
              <Button variant="plain" label="New conversation" icon={PLUS} onClick={() => setSaid([])} />
              <Menu label="Recent" icon={CLOCK} align="end" items={Object.entries(TALKS).map(([name, words]) => ({ name, onSelect: () => setSaid(words) }))} />
            </>
          }
          foot={
            <PromptBox
              label="Message"
              placeholder="Ask about your usage"
              value={text}
              onChange={setText}
              onSubmit={send}
              trailing={
                <Button variant="primary" disabled={!text.trim()} onClick={send}>
                  Send
                </Button>
              }
            />
          }
        >
          {said.map((words, i) => (
            <Message key={i} role={i % 2 ? "assistant" : "user"} author={i % 2 ? "Assistant" : "Maya Patel"}>
              {words}
            </Message>
          ))}
        </SidePanel>
      }
    >
      <Heading title="Usage" />
      <BarChart label="Spend" data={DAYS} x="day" y="spend" format="money" />
      <Table
        label="Routes"
        columns={[{ name: "Route" }, { name: "Provider" }, { name: "Requests", align: "end" }, { name: "Spend", align: "end" }]}
        rows={[
          ["support-reply", "Anthropic", "48.2K", "$1,204.50"],
          ["call-summary", "Anthropic", "9.1K", "$412.00"],
          ["ticket-tags", "OpenAI", "31.4K", "$86.20"],
        ]}
      />
    </Page>
  );
}
