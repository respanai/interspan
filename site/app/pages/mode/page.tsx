import { Code, CodeBlock, Table, Text, type ColorName } from "interspan/pages";
import { color, colorDark } from "interspan/pages/tokens";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Light and dark. A mode changes the colors and nothing else.";

export const metadata = docMetadata("Mode", LEAD, "/pages/mode/");

const SECTION = `<Mode name="dark">
  <Callout tone="warning">A warning on dark.</Callout>
</Mode>`;

const OVER = `<figure className="hero">
  <video src="/footage.mp4" />
  <Mode name="dark" background="none">
    <Button variant="primary">Watch the demo</Button>
  </Mode>
</figure>`;

const ROOT = `<body>
  <Mode name="dark">{children}</Mode>
</body>`;

const names = Object.keys(color) as ColorName[];

const IN_MODE = `<InMode name="light"><img src="/shots/keys-light.png" alt="Keys" /></InMode>
<InMode name="dark"><img src="/shots/keys-dark.png" alt="Keys" /></InMode>`;

export default function Page() {
  return (
    <Doc path="/pages/mode/" name="Mode" lead={LEAD}>
      <Section name="Dark">
        <Text size="body">Mode sets the colors of everything inside it, for a dark part of a light app. This site has one mode at a time, the one in the header.</Text>
        <CodeBlock code={SECTION} />
      </Section>
      <Section name="Over a dark surface">
        <Text size="body">Controls laid on something always dark, such as footage or a dark band, take the dark colors without the dark background: give Mode background “none”, and what is under it keeps showing.</Text>
        <CodeBlock code={OVER} />
      </Section>
      <Section name="In an app’s settings">
        <Text size="body">An app keeps the mode in its Settings and nowhere else: no switch in its sidebar or on its sign in. ModeSetting is that setting. Everyone starts on System, which follows the device as it turns light or dark through the day; Light or Dark holds until the reader picks again. modeScript in the head applies the choice before the first paint. An app that should open light until someone picks uses createModeScript with start "light" instead; System, once picked, is remembered like the others.</Text>
        <Example name="mode/setting" />
      </Section>
      <Section name="One mode only">
        <Text size="body">InMode shows what is inside only while the page is in that mode, such as a screenshot and its dark twin.</Text>
        <CodeBlock code={IN_MODE} />
      </Section>
      <Section name="Page root">
        <Text size="body">Mode adds no padding, so it can be the page root. modeScript sets the mode on html, and the tokens follow it there too, so a page’s own CSS outside any Interspan element reads the same light or dark values.</Text>
        <CodeBlock code={ROOT} />
      </Section>
      <Section name="Props">
        <Part name="Mode">
          <Props
            of="Mode"
            rows={[
              ["name", "light, dark"],
              ["background", "mode paints the mode’s background. none leaves what is under it showing.", "mode"],
            ]}
          />
        </Part>
        <Part name="InMode">
          <Props of="InMode" rows={[["name", "light, dark"], ["children", "What shows in that mode only"]]} />
        </Part>
      </Section>
      <Section name="Tokens">
        <Table
          columns={[
            { name: "Token", nowrap: true },
            { name: "Light", tone: "secondary", nowrap: true },
            { name: "Dark", tone: "secondary", nowrap: true },
          ]}
          rows={names.map((n) => [
            <Code key={n} copy={`var(--interspan-color-${n})`}>
              {n}
            </Code>,
            <Code key="l" copy>
              {color[n].value}
            </Code>,
            <Code key="d" copy>
              {colorDark[n].value}
            </Code>,
          ])}
        />
      </Section>
      <Source name="mode" />
    </Doc>
  );
}
