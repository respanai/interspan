import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Pictures and videos in a message, and the ones about to be sent.";
export const metadata = docMetadata("MessageMedia", LEAD, "/pages/message-media/");

export default function Page() {
  return <Doc path="/pages/message-media/" name="MessageMedia" lead={LEAD}>
    <Section name="In a message"><Example name="messagemedia/basic" /></Section>
    <Section name="A video"><Example name="messagemedia/video" /></Section>
    <Section name="About to be sent"><Example name="messagemedia/attachments" /></Section>
    <Section name="Use">
      <Text>Put it in the <Code>media</Code> of a <Link href="/pages/message-run/" variant="inline">MessageRunItem</Link>. It stands over the words, outside the bubble. A message of pictures alone has no bubble.</Text>
      <Text>Keep each picture’s width and height with the message. One then has its own shape before it loads, and two are never cut. From three on they are one block of whole tiles, and the fourth counts the rest.</Text>
      <Text>A press shows it large, in the page’s own <Link href="/pages/dialog/" variant="inline">Dialog</Link>.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="MessageMedia"
        rows={[
          ["items", "Pictures and videos, in the order they were sent. See An item"],
          ["onOpen", "Shows one large. Gets its place in items"],
        ]}
      />
      <Part name="An item">
        <Shape
          name="Part"
          rows={[
            ["kind", "picture or video", "Required"],
            ["name", "Its file name, read out", "Required"],
            ["src", "Where it is", "Required"],
            ["width, height", "Its own size in pixels"],
            ["duration", "How long a video is, in seconds"],
          ]}
        />
      </Part>
      <Part name="Attachments">
        <Props
          of="Attachments"
          rows={[
            ["label", "Names the row for a screen reader"],
            ["items", "What goes with the message. See An attachment"],
          ]}
        />
      </Part>
      <Part name="An attachment">
        <Shape
          name="Part"
          rows={[
            ["id", "Tells it from the others", "Required"],
            ["kind", "picture, video or file", "Required"],
            ["name", "Its file name. A file shows it", "Required"],
            ["src", "What to draw of a picture or a video"],
            ["detail", "A file’s kind and size"],
            ["pending", "Still on its way: it stands back"],
            ["onOpen", "Shows it large"],
            ["onRemove", "Takes it off the message"],
          ]}
        />
      </Part>
    </Section>
    <Source name="message-media" />
  </Doc>;
}
