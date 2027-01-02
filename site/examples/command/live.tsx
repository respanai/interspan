"use client";

import { useState } from "react";
import { Button, Command, ProviderLogo, type CommandItem } from "interspan/pages";

const MODELS: CommandItem[] = [
  { group: "Models", title: "Claude Sonnet 4.6", detail: "claude-sonnet-4-6", href: "#sonnet", icon: <ProviderLogo name="anthropic" decorative size="icon" /> },
  { group: "Models", title: "Claude Opus 4.6", detail: "claude-opus-4-6", href: "#opus", icon: <ProviderLogo name="anthropic" decorative size="icon" /> },
  { group: "Models", title: "GPT-5.5", detail: "gpt-5.5", href: "#gpt", icon: <ProviderLogo name="openai" decorative size="icon" /> },
];
const PROJECTS: CommandItem[] = [
  { group: "Projects", title: "Support bot", status: { label: "Working", tone: "neutral", mark: "circle-loading" }, detail: "maya@acme.dev", trail: "a41f", href: "#support" },
  { group: "Projects", title: "Search", status: { label: "Needs attention", tone: "attention", mark: "circle-half" }, detail: "alex@acme.dev", trail: "09c2", href: "#search" },
];

/** Stands in for a server. */
const find = (all: CommandItem[], wait: number) => (words: string) =>
  new Promise<CommandItem[]>((done) => setTimeout(() => done(all.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(words.toLowerCase()))), wait));

export default function CommandLive() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Find anything
      </Button>
      <Command
        open={isOpen}
        onOpenChange={setIsOpen}
        placeholder="Page, project or model"
        start={["Pages", "Actions"]}
        items={[
          { group: "Pages", title: "Logs", keys: ["G", "L"], href: "#logs" },
          { group: "Pages", title: "Monitors", keys: ["G", "M"], href: "#monitors" },
          { group: "Pages", title: "Settings", keys: ["G", "S"], href: "#settings" },
          { group: "Actions", title: "Refresh data", run: () => {} },
        ]}
        sources={[
          { name: "projects", load: find(PROJECTS, 300) },
          { name: "models", load: find(MODELS, 700) },
        ]}
      />
    </>
  );
}
