import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "LinkCard" };

export default function Page() {
  return (
    <Doc path="/pages/link-card/" name="LinkCard" lead="A link to one thing elsewhere: its name, and its logo and one line if it has them. Cards in a Grid share a height.">
      <Section name="LinkCard">
        <Example name="linkcard/basic" />
      </Section>
      <Section name="Names only">
        <Example name="linkcard/names" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>href</Code>, "Where it goes.", "Required"],
            [<Code key="1" copy>logo</Code>, "A small mark in a square: a ProviderLogo, or your own mark. Leave it out rather than draw a stand-in.", "None"],
            [<Code key="2" copy>name</Code>, "What it is.", "Required"],
            [<Code key="3" copy>description</Code>, "One line about it.", "None"],
          ]}
        />
      </Section>
      <Section name="ProviderLogo">
        <Example name="linkcard/logos" />
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>name</Code>, "openai, anthropic, google, mistral, meta, deepseek, xai, vercel, claude-code, codex, antigravity", "Required"],
            [<Code key="colored" copy>colored</Code>, "In the provider’s own color. One whose color is black or white takes the text’s.", "The text’s color"],
            [<Code key="src" copy>src, label</Code>, "In place of a name, for any other provider: its picture and what it is called.", "None"],
            [<Code key="size" copy>size</Code>, "icon for an independent mark", "Capital height"],
            [<Code key="1" copy>decorative</Code>, "Not read out, for a logo beside its written name.", "false"],
          ]}
        />
      </Section>
      <Section name="BrandMark">
        <Example name="brandmark/basic" />
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>name</Code>, "google (its own four colors, for Continue with Google), github, x, linkedin, youtube, reddit, instagram (the text's color)", "Required"],
            [<Code key="1" copy>decorative</Code>, "Not read out, for a mark beside its written name.", "false"],
          ]}
        />
      </Section>
      <Source name="link-card" />
    </Doc>
  );
}
