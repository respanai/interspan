import { Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A button that opens emoji to react with, and the few used most beside it.";

export const metadata = docMetadata("EmojiPicker", LEAD, "/pages/emoji-picker/");

export default function Page() {
  return (
    <Doc path="/pages/emoji-picker/" name="EmojiPicker" lead={LEAD}>
      <Section name="Reactions">
        <Example name="messagerun/reactions" />
        <Text size="body">
          Give it the emoji your app supports. Choosing one that is already chosen leaves it chosen.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="EmojiPicker"
          rows={[
            ["label", "Names the button and the panel: Add reaction"],
            ["icon", "The button’s mark"],
            ["groups", "label, icon and items for each: People, Food"],
            ["quick", "The few used most, as buttons beside it"],
            ["selected", "The emoji already chosen"],
            ["onOpen", "Runs when the panel opens"],
            ["onSelect", "Gets the emoji chosen"],
          ]}
        />
        <Part name="An emoji">
          <Shape
            name="Part"
            rows={[
              ["emoji", "The character, or a key for one of your own", "Required"],
              ["name", "Read out, and what a search finds", "Required"],
              ["icon", "A function that draws one of your own"],
            ]}
          />
        </Part>
      </Section>
      <Source name="emoji-picker" />
    </Doc>
  );
}
