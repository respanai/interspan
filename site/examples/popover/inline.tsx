import { List, Popover, Text } from "interspan/pages";

const more = ["claude-sonnet-5", "gemini-3-pro", "mistral-large-3"];

export default function PopoverInline() {
  return (
    <Text size="body">
      gpt-5.5, span-03 <Popover variant="inline" width="fit" label={`+${more.length}`} title={`${more.length} more models`}>
        <List variant="plain" items={more} />
      </Popover>
    </Text>
  );
}
