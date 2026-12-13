"use client";
import { useState, type ReactNode } from "react";
import {
  Accordion,
  Button,
  Callout,
  Cell,
  CodeBlock,
  Contents,
  Dialog,
  Field,
  Grid,
  HoverCard,
  Kbd,
  Link,
  List,
  Prose,
  Quote,
  Sidenote,
  Row,
  Rows,
  Stack,
  Table,
  Tabs,
  Text,
} from "interspan/pages";
import { examples, type ExampleName } from "@/examples";
import { hrefOf } from "./nav";
import { Stage } from "./stage";

/** The components each example is made of, in the order they matter. Each name opens its page. */
const MADE_OF: Record<string, string[]> = {
  Article: ["Contents", "Prose", "Sidenote", "Quote", "List", "Table", "Callout", "Code"],
  Pricing: ["Button", "List", "Accordion"],
  Changelog: ["Rows", "Callout"],
  "Sign in": ["Field", "Button", "Dialog"],
  Guide: ["Table", "Contents", "Tooltip", "Dialog"],
};

/** Five finished pages set in the system, one at a time on a stage that follows the page's light or dark. Under each, what it is made of. */
export function Showcase() {
  const stage = (name: string, content: ReactNode) => (
    <Stack gap={16}>
      <Stage kind="showcase">{content}</Stage>
      <Row gap={16} align="center">
        <Text size="label" tone="soft">
          Made with
        </Text>
        {(MADE_OF[name] ?? []).map((c) => (
          <Text key={c} size="label">
            <Link href={hrefOf(c === "Kbd" ? "Code" : c)} variant="inline">
              {c}
            </Link>
          </Text>
        ))}
      </Row>
    </Stack>
  );
  return (
    <div className="showcase">
      <Tabs
        label="Examples"
        variant="line"
        tabs={[
          { name: "Article", content: stage("Article", <Article />) },
          { name: "Pricing", content: stage("Pricing", <Pricing />) },
          { name: "Changelog", content: stage("Changelog", <Changelog />) },
          { name: "Sign in", content: stage("Sign in", <SignIn />) },
          { name: "Guide", content: stage("Guide", <Docs />) },
        ]}
      />
    </div>
  );
}

// A made-up lab and model, so no figure here reads as a claim about a real one.
const ARTICLE_SECTIONS = [
  { name: "Watching costs too much", id: "tide-cost" },
  { name: "Memory that carries forward", id: "tide-memory" },
  { name: "What it does today", id: "tide-today" },
  { name: "How we measured it", id: "tide-measure" },
  { name: "Where it falls short", id: "tide-limits" },
  { name: "Using it", id: "tide-use" },
];

function Article() {
  const heading = (i: number) => (
    <Text as="p" size="heading" id={ARTICLE_SECTIONS[i]?.id}>
      {ARTICLE_SECTIONS[i]?.name}
    </Text>
  );
  return (
    <div className="stage-scroll">
      <Grid>
        <Cell span={1}>
          <div className="stage-sticky">
            <Contents items={ARTICLE_SECTIONS.map((section) => ({ name: section.name, href: `#${section.id}` }))} />
          </div>
        </Cell>
        <Cell span={2}>
          <Stack gap={40}>
            <Stack gap={24}>
              <Text size="label" tone="soft">
                Research · Tidewater Lab · March 3
              </Text>
              <Text as="p" size="display">
                Introducing Tide-2
              </Text>
              <Prose>
                <p>A model that watches a stream, keeps what it has seen and answers questions while it watches.</p>
              </Prose>
            </Stack>
            <Stack gap={24}>
              {heading(0)}
              <Sidenote note="All figures on this page are made up for this example.">
                <Prose>
                  <p>
                    A model without memory reads the whole history again for every new frame. The longer a stream runs, the
                    more each answer costs, until it cannot keep up with the camera at all.
                  </p>
                </Prose>
              </Sidenote>
            </Stack>
            <Stack gap={24}>
              {heading(1)}
              <Prose>
                <p>
                  Tide-2 keeps what it has seen in a state that carries from frame to frame. A new frame updates the state.
                  Nothing is read twice, so the hundredth hour costs what the first did.
                </p>
              </Prose>
              <Quote by="Tidewater Lab">Every frame costs the same, however long the model has been watching.</Quote>
            </Stack>
            <Stack gap={24}>
              {heading(2)}
              <List
                variant="bullet"
                items={["Counts people and things as they come and go", "Answers when something happened, not only whether", "Keeps watching while it answers"]}
              />
            </Stack>
            <Stack gap={24}>
              {heading(3)}
              <Table
                caption="One hour of video at five frames a second, one question a minute."
                columns={[{ name: "Model" }, { name: "Cost per hour", align: "end" }, { name: "Answer time", align: "end" }]}
                rows={[
                  ["Tide-2", "$0.20", "90 ms"],
                  ["Reads the history each time", "$41.00", "2.4 s"],
                ]}
              />
            </Stack>
            <Stack gap={24}>
              {heading(4)}
              <Callout tone="warning">
                <Text size="body">It forgets what it has not seen for a day. Long gaps need a fresh start.</Text>
              </Callout>
            </Stack>
            <Stack gap={24}>
              {heading(5)}
              <CodeBlock title="watch.ts" code={`const stream = await tide.watch(cameraUrl);\nconst answer = await stream.ask("How many people came in?");`} />
            </Stack>
          </Stack>
        </Cell>
      </Grid>
    </div>
  );
}

const PLANS = [
  { name: "Starter", price: "$0", note: "Free", items: ["3 projects", "1 editor", "Community help"], primary: false },
  { name: "Studio", price: "$24", note: "Per editor, per month", items: ["Unlimited projects", "Custom domains", "Email help"], primary: true },
  { name: "Company", price: "$96", note: "Per editor, per month", items: ["Single sign-on", "Audit log", "A named contact"], primary: false },
];

function Pricing() {
  return (
    <Stack gap={40}>
      <Stack gap={24}>
        <Text as="p" size="display">
          Pay for what you publish
        </Text>
        <Text size="lead" tone="soft">
          Every plan has every component. You pay for editors.
        </Text>
      </Stack>
      <Grid columns={3}>
        {PLANS.map((plan) => (
          <Cell key={plan.name} span={1}>
            <Stack gap={24}>
              <Stack gap={16}>
                <Text size="heading">{plan.name}</Text>
                <Stack gap={8}>
                  <Text size="title">{plan.price}</Text>
                  <Text size="label" tone="soft">
                    {plan.note}
                  </Text>
                </Stack>
              </Stack>
              <List variant="bullet" items={plan.items} />
              <Button size="large" variant={plan.primary ? "primary" : "secondary"} fullWidth>
                {plan.primary ? "Start a trial" : plan.price === "$0" ? "Start free" : "Contact sales"}
              </Button>
            </Stack>
          </Cell>
        ))}
        <Cell span={3}>
          <Accordion
            items={[
              { name: "Can I change plans?", content: "Any day. The difference is worked out to the day." },
              { name: "Who counts as an editor?", content: "Anyone who can publish. Readers are free." },
              { name: "Do you offer discounts?", content: "Half price for schools and nonprofits." },
            ]}
          />
        </Cell>
      </Grid>
    </Stack>
  );
}

function Changelog() {
  return (
    <Grid>
      <Cell span={1}>
        <Stack gap={24}>
          <Text as="p" size="display">
            Changelog
          </Text>
          <Text size="body" tone="soft">
            Weekly releases.
          </Text>
        </Stack>
      </Cell>
      <Cell span={3}>
        <Stack gap={40}>
          <Callout tone="warning">Version 3 drops the old mode names. Rename them before you update.</Callout>
          <Rows
            items={[
              { href: "#v3-2", lead: "Mar 14", title: "Tables sort by any column", trail: "3.2" },
              { href: "#v3-1", lead: "Mar 7", title: "Dialogs close on a swipe down", trail: "3.1" },
              { href: "#v3-0", lead: "Feb 28", title: "Dark mode for every component", trail: "3.0" },
              { href: "#v2-9", lead: "Feb 21", title: "Copy any token from the docs", trail: "2.9" },
              { href: "#v2-8", lead: "Feb 14", title: "Faster first paint on long pages", trail: "2.8" },
            ]}
          />
        </Stack>
      </Cell>
    </Grid>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  // A sign in page holds one narrow column in the middle: as wide as an email address needs, never the frame.
  return (
    <Grid columns={3}>
      <Cell span={1} start={2}>
        <Stack gap={40}>
          <Stack gap={24}>
            <Text as="p" size="title">
              Sign in
            </Text>
            <Text size="body" tone="soft">
              Use the email you signed up with.
            </Text>
          </Stack>
          <Stack gap={24}>
            <Field size="large" label="Email" name="email" type="email" placeholder="name@example.com" value={email} onChange={setEmail} />
            <Field size="large" label="Password" name="password" type="password" />
            <Button size="large" variant="primary" fullWidth>
              Continue
            </Button>
            <Row>
              <Button size="small" variant="plain" onClick={() => setIsForgotOpen(true)}>
                Forgot password
              </Button>
            </Row>
          </Stack>
        </Stack>
        <Dialog open={isForgotOpen} onClose={() => setIsForgotOpen(false)} title="Reset your password">
          <Stack gap={24}>
            <Text size="body" tone="soft">
              A link goes to {email || "your email"}. It expires in an hour.
            </Text>
            <Button size="large" variant="primary" onClick={() => setIsForgotOpen(false)}>
              Send link
            </Button>
          </Stack>
        </Dialog>
      </Cell>
    </Grid>
  );
}

function Docs() {
  return (
    <Grid>
      <Cell span={1}>
        <Contents
          items={[
            { name: "Install", href: "#install" },
            { name: "Props", href: "#props" },
            { name: "Keyboard", href: "#keyboard" },
          ]}
        />
      </Cell>
      <Cell span={3}>
        <Stack gap={40}>
          <Stack gap={24}>
            <Text as="p" size="display">
              Dialog
            </Text>
            <Text size="lead" tone="soft">
              A window over the page for one task.
            </Text>
          </Stack>
          <CodeBlock code={`import { Dialog } from "@/components/interspan/dialog";\n\n<Dialog open={open} onClose={close} title="Reset your password">\n  …\n</Dialog>`} />
          <Table
            columns={[{ name: "Prop" }, { name: "Type", tone: "soft" }, { name: "Default", align: "end" }]}
            rows={[
              ["open", "boolean", "Required"],
              ["onClose", "() => void", "Required"],
              ["title", "string", "Required"],
              ["closeLabel", "string", "Close"],
            ]}
          />
        </Stack>
      </Cell>
    </Grid>
  );
}

/** Every component by name, linked to its page. Under the pointer it shows the component itself. */
export function Index(props: { names: string[] }) {
  const all = Object.keys(examples) as ExampleName[];
  return (
    <ul className="index">
      {props.names.map((name) => {
        const page = name.toLowerCase();
        const link = (
          <Link href={hrefOf(name)} variant="subtle">
            {name}
          </Link>
        );
        const pick =
          ["basic", "variants", "tones"].map((s) => `${page}/${s}`).find((e) => all.includes(e as ExampleName)) ??
          all.find((e) => e.startsWith(`${page}/`));
        const Specimen = pick ? examples[pick as ExampleName] : null;
        const preview = Specimen ? (
          <Stage kind="index">
            <Specimen />
          </Stage>
        ) : null;
        return <li key={name}>{preview ? <HoverCard preview={preview}>{link}</HoverCard> : link}</li>;
      })}
    </ul>
  );
}
