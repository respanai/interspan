"use client";
import { Button, CodeBlock, Tabs, useCopy } from "interspan/pages";
import { repo, site } from "interspan/pages/registry";

const CLAUDE_CODE = `mkdir -p .claude/skills/interspan && curl -fsSL ${site}/skills/interspan/SKILL.md -o .claude/skills/interspan/SKILL.md`;

/** The rules as one agent skill: Claude Code, any other agent, or the file itself to paste. */
export function SkillInstall(props: { skill: string }) {
  const [copied, copy] = useCopy(props.skill);
  return (
    <Tabs
      label="Agent"
      variant="switch"
      tabs={[
        { name: "Claude Code", content: <CodeBlock code={CLAUDE_CODE} /> },
        { name: "Any agent", content: <CodeBlock code={`npx skills add ${repo}`} /> },
        {
          name: "Chat or AGENTS.md",
          content: (
            <Button size="small" variant="secondary" onClick={copy}>
              {copied ? "Copied" : "Copy SKILL.md"}
            </Button>
          ),
        },
      ]}
    />
  );
}
