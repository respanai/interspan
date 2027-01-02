import { Mention, Text } from "interspan/pages";

export default function Example() {
  return (
    <Text>
      <Mention>@carol</Mention> has the numbers, <Mention you>@alice</Mention> please look.
    </Text>
  );
}
