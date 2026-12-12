import { Callout, Code, CodeBlock, Footer, Kbd, Link, Page, Row, Stack, Table, Tabs, Text } from "interspan/pages";

export const metadata = { title: "Quickstart · Keyset" };

const BRAND = {
  logo: (
    <Text as="span" size="heading">
      Keyset
    </Text>
  ),
  href: "/demos/docs/",
  label: "Keyset",
};

const GROUPS = [
  {
    name: "Start",
    items: [
      { name: "Introduction", href: "#introduction" },
      { name: "Quickstart", href: "/demos/docs/" },
      { name: "Configuration", href: "#configuration" },
    ],
  },
  {
    name: "API",
    items: [
      { name: "useKeys", href: "#use-keys" },
      { name: "KeyHint", href: "#key-hint" },
      { name: "Scope", href: "#scope" },
    ],
  },
  {
    name: "Guides",
    items: [
      { name: "Sequences", href: "#sequences" },
      { name: "Testing", href: "#testing" },
    ],
  },
];

const INSTALL = [
  { name: "npm", code: "npm install keyset" },
  { name: "pnpm", code: "pnpm add keyset" },
  { name: "bun", code: "bun add keyset" },
];

const BIND = `import { useKeys } from "keyset";

export function Editor() {
  useKeys("mod+s", save);
  useKeys("mod+k", openSearch, {
    scope: "editor",
  });
  return <textarea />;
}`;

const SCOPE = `import { Scope } from "keyset";

<Scope name="editor">
  <Editor />
</Scope>`;

function Heading(props: { children: string }) {
  return (
    <Text as="h2" size="heading">
      {props.children}
    </Text>
  );
}

export default function Docs() {
  return (
    <Page
      brand={BRAND}
      home="/demos/docs/"
      name="Docs"
      nav={{ groups: GROUPS, current: "/demos/docs/" }}
      links={[
        { name: "Docs", href: "/demos/docs/", current: true },
        { name: "Changelog", href: "#changelog" },
      ]}
      footer={
        <Footer
          note="Keyset 1.4. MIT license."
          links={[
            { name: "Source", href: "#source" },
            { name: "Issues", href: "#issues" },
          ]}
        />
      }
    >
      <Stack gap={64}>
        <Stack gap={24} as="header">
          <Text as="h1" size="display">
            Quickstart
          </Text>
          <Text size="lead" tone="soft">
            Bind a key to a function in one line. Keyset handles focus, platforms and conflicts.
          </Text>
        </Stack>
        <Stack gap={24} as="section">
          <Heading>Install</Heading>
          <Tabs
            label="Package manager"
            variant="line"
            tabs={INSTALL.map((i) => ({ name: i.name, content: <CodeBlock code={i.code} /> }))}
          />
        </Stack>
        <Stack gap={24} as="section">
          <Heading>Bind a key</Heading>
          <Text size="body">
            Call <Code>useKeys</Code> with a key and a function. <Code>mod</Code> is <Kbd>Command</Kbd> on a Mac and{" "}
            <Kbd>Control</Kbd> everywhere else.
          </Text>
          <CodeBlock code={BIND} />
          <Callout tone="note">
            <Text size="body">A key bound inside a component is released when the component unmounts.</Text>
          </Callout>
        </Stack>
        <Stack gap={24} as="section">
          <Heading>Options</Heading>
          <Table
            columns={[{ name: "Prop", nowrap: true }, { name: "Type", tone: "soft" }, { name: "Default", tone: "soft", nowrap: true }]}
            rows={[
              [<Code key="scope">scope</Code>, "string", "global"],
              [<Code key="when">when</Code>, "() => boolean", "Always"],
              [<Code key="inInputs">inInputs</Code>, "boolean", "false"],
              [<Code key="preventDefault">preventDefault</Code>, "boolean", "true"],
              [<Code key="repeat">repeat</Code>, "boolean", "false"],
            ]}
          />
        </Stack>
        <Stack gap={24} as="section">
          <Heading>Scopes</Heading>
          <Text size="body">
            Wrap a part of the app in a <Code>Scope</Code>. Its keys work only while focus is inside it.
          </Text>
          <CodeBlock code={SCOPE} />
          <Callout tone="warning">
            <Text size="body">
              Binding <Kbd>Command</Kbd> <Kbd>W</Kbd> or <Kbd>Command</Kbd> <Kbd>T</Kbd> does nothing: the browser keeps them.
            </Text>
          </Callout>
        </Stack>
        <Stack gap={24} as="section">
          <Heading>Built-in keys</Heading>
          <Table
            columns={[{ name: "Action" }, { name: "Keys", nowrap: true }]}
            rows={[
              [
                "Open the key list",
                <Row key="list" gap={4} align="center">
                  <Kbd>Shift</Kbd>
                  <Kbd>/</Kbd>
                </Row>,
              ],
              [
                "Leave the current scope",
                <Row key="leave" gap={4} align="center">
                  <Kbd>Escape</Kbd>
                </Row>,
              ],
              [
                "Repeat the last action",
                <Row key="repeat" gap={4} align="center">
                  <Kbd>Command</Kbd>
                  <Kbd>.</Kbd>
                </Row>,
              ],
            ]}
          />
        </Stack>
        <Row gap={24} align="start" spread>
          <Stack gap={8}>
            <Text size="label" tone="soft">
              Previous
            </Text>
            <Link href="#introduction" variant="standalone">
              ← Introduction
            </Link>
          </Stack>
          <Stack gap={8}>
            <Text size="label" tone="soft">
              Next
            </Text>
            <Link href="#configuration" variant="standalone">
              Configuration →
            </Link>
          </Stack>
        </Row>
      </Stack>
    </Page>
  );
}
