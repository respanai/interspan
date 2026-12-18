import { Link, Page, Rows, Stack, Text } from "interspan/pages";

export const metadata = { title: "Demos" };

const BRAND = {
  logo: (
    <Text as="span" size="heading">
      Interspan
    </Text>
  ),
  href: "/",
  label: "Interspan",
};

export default function Demos() {
  return (
    <Page
      brand={BRAND}
      home="/"
      links={[
        { name: "Docs", href: "/pages/" },
        { name: "Demos", href: "/demos/", current: true },
      ]}
      footer={{
        position: "end",
        note: (
          <>
            Built with{" "}
            <Link href="/" variant="inline">
              Interspan
            </Link>
            .
          </>
        ),
        links: [
          { name: "Docs", href: "/pages/" },
          { name: "Skills", href: "/skills/" },
        ],
      }}
    >
      <Stack gap={64}>
        <Stack gap={24} as="header">
          <Text as="h1" size="display">
            Demos
          </Text>
          <Text size="lead" tone="secondary">
            Pages built from the system.
          </Text>
        </Stack>
        <Rows
          items={[
            { href: "/demos/chat/", lead: "Chat", title: "A shared conversation", trail: "ChatWorkspace, MessageRun" },
            { href: "/demos/agent-workspace/", lead: "Workspace", title: "An agent conversation", trail: "AgentWorkspace, PromptBox" },
            { href: "/demos/lab/", lead: "Lab", title: "A research lab’s home", trail: "Rows, Figures" },
            { href: "/demos/docs/", lead: "Docs", title: "A quickstart for a small library", trail: "CodeGroup, Pager" },
            { href: "/demos/release/", lead: "Release", title: "A launch page and its changelog", trail: "Field, List" },
          ]}
        />
      </Stack>
    </Page>
  );
}
