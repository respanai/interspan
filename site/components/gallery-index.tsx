import { Text } from "interspan/pages";
import { examples, type ExampleName } from "@/examples";
import { Section } from "./section";
import { GalleryFrame } from "./gallery";
import { hrefOf } from "./nav";

/** Each component shown by its first example. */
const PICK: Record<string, ExampleName> = {
  Button: "button/variants", Link: "link/variants", Callout: "callout/tones", List: "list/bullet", Code: "code/block", Text: "text/sizes", ProviderLogo: "providerlogo/all", Diagram: "code/diagram", EmojiPicker: "messagerun/reactions",
  Page: "page/header", LineChart: "linechart/basic", AreaChart: "areachart/stacked", BarChart: "barchart/basic",
  Sparkline: "sparkline/table", Stat: "stat/row", Meter: "meter/basic",
  Writing: "writing/post", Dropzone: "dropzone/upload", FileGrid: "filegrid/library", Heading: "heading/page", Video: "video/clip", Inspector: "inspector/docked", AppFrame: "appframe/board", AgentWorkspace: "agentworkspace/basic", Form: "form/sign-in", Stepper: "stepper/calculator",
};
/** Controls keep their own width; everything else takes the frame's width. */
const NATURAL = new Set(["FileButton", "Button", "Link", "Checkbox", "Switch", "RadioGroup", "Segmented", "OneTimeCode", "Breadcrumb", "Command", "Dialog", "Tooltip", "LinkRow", "Pager", "Avatar", "BrandMark", "CountryFlag", "ProviderLogo", "ModeSwitch", "WorkTag"]);

/** These are laid out for a line of text, so they are set on one and scaled down, as a picture of the real thing. */
const WIDE = new Set(["FileGrid", "Dropzone", "Writing", "Page", "Steps", "Sidenote", "Clauses", "Figures", "Rows", "Tiles", "OrgChart", "Bracket"]);

const exampleOf = (name: string) => PICK[name] ?? (`${name.toLowerCase()}/basic` as ExampleName);

const widthOf = (name: string) => (NATURAL.has(name) ? "natural" : WIDE.has(name) ? "line" : undefined);

function Specimen(props: { name: string }) {
  const Shown = examples[exampleOf(props.name)];
  return <Shown />;
}

/** Every component in its group: the thing itself, live and still, its name and what it is for. The name is the link,
   and its press area covers the tile, so the specimen inside holds no link of its own. */
export function Gallery(props: { groups: { name: string; items: { name: string; lead: string }[] }[] }) {
  return props.groups.map((group) => (
    <Section key={group.name} name={group.name}>
      <ul className="gallery">
        {group.items.map((item) => (
          <li key={item.name} className="gallery-tile">
            <GalleryFrame width={widthOf(item.name)}>
              <Specimen name={item.name} />
            </GalleryFrame>
            <a className="gallery-name" href={hrefOf(item.name)}>
              {item.name}
            </a>
            <Text size="label" tone="secondary">
              {item.lead}
            </Text>
          </li>
        ))}
      </ul>
    </Section>
  ));
}
