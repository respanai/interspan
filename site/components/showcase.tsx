"use client";
import { useState } from "react";
import { Button, Cell, Code, CodeBlock, Field, Grid, Link, Quote, Stack, Table, Text } from "interspan/pages";

/** A page set in the system: real components, nothing drawn. The header's switch turns it dark with the rest. */
export function Board() {
  const [email, setEmail] = useState("");
  return (
    <div className="board">
      <Grid>
        <Cell span={2}>
          <Stack gap={24}>
            <Text size="overline" tone="soft">
              Early access
            </Text>
            <Text as="h2" size="title">
              A page set in the system
            </Text>
            <Text size="body" tone="soft">
              Type, space and color come from one file of tokens. Change <Code>tokens.ts</Code> and every component
              follows.
            </Text>
            <Stack gap={8}>
              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={setEmail}
              />
              <div>
                <Button size="large" variant="primary">
                  Request access
                </Button>
              </div>
            </Stack>
          </Stack>
        </Cell>
        <Cell span={2}>
          <Stack gap={40}>
            <Table
              columns={[{ name: "Name" }, { name: "Status", tone: "soft" }, { name: "Count", align: "end" }]}
              rows={[
                ["Alpha", "Active", "1,204"],
                ["Beta", "Paused", "86"],
                ["Gamma", "Active", "12"],
              ]}
            />
            <CodeBlock code={`import { Button } from "@/components/interspan/button";`} />
            <Quote by="Name, role at Company">A sentence someone said, set at lead size.</Quote>
          </Stack>
        </Cell>
      </Grid>
    </div>
  );
}


/** Every component by name, linked to its page: four to a row, two on a phone. */
export function Index(props: { names: string[] }) {
  return (
    <ul className="index">
      {props.names.map((name) => (
        <li key={name}>
          <Link href={`/pages/${name.toLowerCase()}/`} variant="subtle">
            {name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
