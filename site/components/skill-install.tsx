"use client";
import { Button, CodeBlock, Table, useCopy } from "interspan/pages";
import { repo, site } from "interspan/pages/registry";

const CLAUDE_CODE = `mkdir -p .claude/skills/interspan && curl -fsSL ${site}/skills/interspan/SKILL.md -o .claude/skills/interspan/SKILL.md`;

/** The rules as one agent skill: a command for any tool, one for Claude Code, and the file itself to paste. */
export function SkillInstall(props: { skill: string }) {
  const [copied, copy] = useCopy(props.skill);
  return (
    <Table
      columns={[{ name: "Where" }, { name: "How" }]}
      rows={[
        ["Any coding agent", <CodeBlock key="any" code={`npx skills add ${repo}`} />],
        ["Claude Code", <CodeBlock key="cc" code={CLAUDE_CODE} />],
        [
          "A chat or AGENTS.md",
          <Button key="copy" size="small" variant="secondary" onClick={copy}>
            {copied ? "Copied" : "Copy SKILL.md"}
          </Button>,
        ],
      ]}
    />
  );
}
