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

/** The components each example is made of, in the order they matter. Each name opens its page. */
const MADE_OF: Record<string, string[]> = {
  Article: ["Prose", "Quote", "Contents", "Sidenote"],
  Pricing: ["Button", "List", "Accordion"],
  Changelog: ["Rows", "Callout"],
  "Sign in": ["Field", "Button", "Dialog", "Kbd"],
  Guide: ["Table", "Contents", "Tooltip", "Dialog"],
};

/** Five finished pages set in the system, one at a time on a stage that follows the page's light or dark. Under each, what it is made of. */
export function Showcase() {
  const stage = (name: string, content: ReactNode) => (
    <Stack gap={16}>
      <div className="stage">{content}</div>
      <Row gap={8} align="center">
        <Text size="label" tone="soft">
          Made with
        </Text>
        {(MADE_OF[name] ?? []).map((c) => (
          <Link key={c} href={`/pages/${c === "Kbd" ? "code" : c.toLowerCase()}/`} variant="inline">
            <Text as="span" size="label">
              {c}
            </Text>
          </Link>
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

function Article() {
  return (
    <div className="stage-scroll">
      <Grid>
        <Cell span={1}>
          <div className="stage-sticky">
            <Contents
              items={[
                { name: "Watching costs too much", href: "#span-03-cost" },
                { name: "Memory that carries forward", href: "#span-03-memory" },
                { name: "Early access", href: "#span-03-access" },
              ]}
            />
          </div>
        </Cell>
        <Cell span={2}>
          <Stack gap={40}>
            <Stack gap={24}>
              <Text size="label" tone="soft">
                Research · December 7, 2026
              </Text>
              <Text as="h2" size="display">
                Introducing Span-03
              </Text>
              <Text size="lead" tone="soft">
                The first stateful perception model with unlimited memory. It watches a live stream, remembers what it has
                seen and answers questions about it in real time.
              </Text>
            </Stack>
            <Stack gap={24}>
              <Text as="h3" size="heading" id="span-03-cost">
                Watching costs too much
              </Text>
              <Prose>
                <p>
                  A model without memory reads the whole history again for every new frame. The longer the stream runs, the
                  more each answer costs.
                </p>
                <p>At 200 ms or more per request, it cannot keep up with a camera at five to ten frames a second.</p>
              </Prose>
            </Stack>
            <Stack gap={24}>
              <Text as="h3" size="heading" id="span-03-memory">
                Memory that carries forward
              </Text>
              <Sidenote note="A stream that started a minute ago and one that started a week ago cost the same per frame.">
                <Prose>
                  <p>
                    Span-03 keeps what it has seen in a state that carries from frame to frame. A new frame updates the
                    state. Nothing is read twice.
                  </p>
                </Prose>
              </Sidenote>
              <Quote by="From the post">Every new frame costs the same, however long the model has been watching.</Quote>
            </Stack>
            <Stack gap={24}>
              <Text as="h3" size="heading" id="span-03-access">
                Early access
              </Text>
              <Prose>
                <p>Span-03 is in early access at $0.20 an hour of video at five frames a second.</p>
              </Prose>
            </Stack>
          </Stack>
        </Cell>
      </Grid>
    </div>
  );
}

const PLANS = [
  { name: "Starter", price: "$0", note: "Free forever", items: ["3 projects", "1 editor", "Community help"], primary: false },
  { name: "Studio", price: "$24", note: "Per editor, per month", items: ["Unlimited projects", "Custom domains", "Email help"], primary: true },
  { name: "Company", price: "$96", note: "Per editor, per month", items: ["Single sign-on", "Audit log", "A named contact"], primary: false },
];

function Pricing() {
  return (
    <Stack gap={40}>
      <Stack gap={24}>
        <Text as="h2" size="display">
          Pay for what you publish
        </Text>
        <Text size="lead" tone="soft">
          Every plan has every component. You pay for editors.
        </Text>
      </Stack>
      <Grid>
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
                {plan.primary ? "Start a trial" : plan.price === "$0" ? "Start free" : "Talk to us"}
              </Button>
            </Stack>
          </Cell>
        ))}
        <Cell span={3} start={1}>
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
          <Text as="h2" size="display">
            Changelog
          </Text>
          <Text size="body" tone="soft">
            What shipped, every week.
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
  return (
    <Grid>
      <Cell span={2} start={2}>
        <Stack gap={40}>
          <Stack gap={24}>
            <Text as="h2" size="display">
              Sign in
            </Text>
            <Text size="body" tone="soft">
              Use the email you signed up with.
            </Text>
          </Stack>
          <Stack gap={24}>
            <Field label="Email" name="email" type="email" placeholder="name@example.com" value={email} onChange={setEmail} />
            <Field label="Password" name="password" type="password" defaultValue="correct horse" />
            <Button size="large" variant="primary" fullWidth>
              Continue
            </Button>
            <Row gap={24} align="center">
              <Button size="small" variant="secondary" onClick={() => setIsForgotOpen(true)}>
                Forgot password
              </Button>
              <Text size="label" tone="soft">
                Press <Kbd>Enter</Kbd> to continue
              </Text>
            </Row>
          </Stack>
        </Stack>
        <Dialog open={isForgotOpen} onClose={() => setIsForgotOpen(false)} title="Reset your password">
          <Stack gap={24}>
            <Text size="body" tone="soft">
              We will send a link to {email || "your email"}. It works for an hour.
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
            <Text as="h2" size="display">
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
          <Link href={`/pages/${page}/`} variant="subtle">
            {name}
          </Link>
        );
        const pick =
          ["basic", "variants", "tones"].map((s) => `${page}/${s}`).find((e) => all.includes(e as ExampleName)) ??
          all.find((e) => e.startsWith(`${page}/`));
        const Specimen = pick ? examples[pick as ExampleName] : null;
        const preview = Specimen ? (
          <div className="index-preview">
            <Specimen />
          </div>
        ) : null;
        return <li key={name}>{preview ? <HoverCard content={preview}>{link}</HoverCard> : link}</li>;
      })}
    </ul>
  );
}
