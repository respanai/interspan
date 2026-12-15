"use client";
import { useState } from "react";
import { Button, Code, Dialog, Field, Form, Heading, Page, Table, Text } from "interspan/pages";

const NAV = [
  {
    name: "Span-03",
    items: [
      { name: "API keys", href: "#keys" },
      { name: "Usage", href: "#usage" },
    ],
  },
  { name: "Learn", items: [{ name: "Docs", href: "#docs" }] },
];

const KEYS = [
  { name: "Production", suffix: "4f2a", used: "Dec 14, 2026" },
  { name: "Staging", suffix: "9c01", used: "Dec 12, 2026" },
  { name: "Notebook", suffix: "77be", used: "Never" },
];

/** An app page: its title and the action it is for, then the table. The app layout sets every gap. */
export default function ApiKeys() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  return (
    <Page
      layout="app"
      brand={{
        logo: (
          <Text as="span" size="heading">
            Respan
          </Text>
        ),
        href: "#keys",
        label: "Respan",
      }}
      home="#keys"
      nav={{ groups: NAV, current: "#keys" }}
    >
      <Heading
        title="API keys"
        description="Each key calls Span-03 on this workspace's credits."
        actions={
          <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
            Create key
          </Button>
        }
      />
      <Table
        label="API keys"
        columns={[
          { name: "Name" },
          { name: "Key", narrow: true },
          { name: "Last used", narrow: true },
          { name: "", narrow: true, align: "end" },
        ]}
        rows={KEYS.map((key) => [
          key.name,
          <Code key="k">{`…${key.suffix}`}</Code>,
          key.used,
          <Button key="r" size="small" variant="plain">
            Revoke
          </Button>,
        ])}
      />
      <Dialog open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create key">
        <Form
          onSubmit={(e) => (e.preventDefault(), setIsCreateOpen(false))}
          actions={
            <>
              <Button variant="primary" type="submit">
                Create
              </Button>
              <Button variant="plain" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
            </>
          }
        >
          <Field label="Name" name="name" placeholder="Production" />
        </Form>
      </Dialog>
    </Page>
  );
}
