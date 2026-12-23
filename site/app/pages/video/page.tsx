import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Props
        of="VideoFrame"
        rows={[
          ["label", "What the video is, read out."],
          ["children", "The page’s own video, kept by ref."],
          ["aspect", "16/9, 4/3, 1/1, 9/16; a number for the clip’s own shape (2.56); fill to take the box it is in, both ways", "16/9"],
          ["rotation", "0, 90, 180, 270; turns the picture and the overlay", "0"],
          ["overlay", "Drawn over the picture: boxes, tracks."],
          ["chip", "A word or two in the top corner."],
          ["bar", "A VideoBar."],
        ]}
      />
      </Section>
      <Section name="VideoBar">
        <Props
        of="VideoBar"
        rows={[
          ["kind", "clip, tile (scrubber and play only), live (no scrubber)"],
          ["playing, onPlay", "Owned by the page."],
          ["time", "Seconds played, or since a live video started."],
          ["duration, onSeek", "Clip and tile.", "Required"],
          ["playKeys", "The page’s shortcut for play (Space, K), shown as a cap; clip and live"],
          ["rate", "value, options, onChange; a press steps to the next"],
          ["rotation", "value, onChange; a quarter turn a press"],
          ["actions", "label, onPress, keys (the page’s shortcut, shown as a cap)"],
          ["hidden", "Keeps the picture clear while the page draws on it."],
        ]}
      />
      </Section>
      <Section name="VideoToolbar">
        <Props
        of="VideoToolbar"
        rows={[
          ["start, end", "Tools under the frame, at either end."],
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
