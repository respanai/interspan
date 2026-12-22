import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A video in a black frame, with its controls along the foot.";

export const metadata = docMetadata("Video", LEAD, "/pages/video/");

export default function Page() {
  return (
    <Doc path="/pages/video/" name="Video" lead={LEAD}>
      <Section name="Clip">
        <Example name="video/clip" />
      </Section>
      <Section name="Tiles">
        <Example name="video/tile" />
      </Section>
      <Section name="Live">
        <Example name="video/live" />
      </Section>
      <Section name="VideoFrame">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What the video is, read out.", "Required"],
            [<Code key="1" copy>children</Code>, "The page's own video, kept by ref.", "Required"],
            [<Code key="2" copy>aspect</Code>, "16/9, 4/3, 1/1, 9/16; a number for the clip's own shape (2.56); fill to take the box it is in, both ways", "16/9"],
            [<Code key="3" copy>rotation</Code>, "0, 90, 180, 270; turns the picture and the overlay", "0"],
            [<Code key="4" copy>overlay</Code>, "Drawn over the picture: boxes, tracks.", "None"],
            [<Code key="5" copy>chip</Code>, "A word or two in the top corner.", "None"],
            [<Code key="6" copy>bar</Code>, "A VideoBar.", "None"],
          ]}
        />
      </Section>
      <Section name="VideoBar">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>kind</Code>, "clip, tile (scrubber and play only), live (no scrubber)", "Required"],
            [<Code key="1" copy>playing, onPlay</Code>, "Owned by the page.", "Required"],
            [<Code key="2" copy>time</Code>, "Seconds played, or since a live video started.", "Required"],
            [<Code key="3" copy>duration, onSeek</Code>, "Clip and tile.", "Required"],
            [<Code key="8" copy>playKeys</Code>, "The page's shortcut for play (Space, K), shown as a cap; clip and live", "None"],
            [<Code key="4" copy>rate</Code>, "value, options, onChange; a press steps to the next", "None"],
            [<Code key="5" copy>rotation</Code>, "value, onChange; a quarter turn a press", "None"],
            [<Code key="6" copy>actions</Code>, "label, onPress, keys (the page's shortcut, shown as a cap)", "None"],
            [<Code key="7" copy>hidden</Code>, "Keeps the picture clear while the page draws on it.", "false"],
          ]}
        />
      </Section>
      <Section name="VideoToolbar">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>start, end</Code>, "Tools under the frame, at either end.", "None"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Space", "Plays and pauses in the clip above: the page binds it and passes it as playKeys."],
            ["Arrow keys", "On the scrubber, a second back or on."],
            ["Home, End", "On the scrubber, to the start or the end."],
          ]}
        />
      </Section>
      <Source name="video" />
    </Doc>
  );
}
