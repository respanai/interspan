import { Avatar, Mention, Text } from "interspan/pages";

export default function Example() {
  return (
    <Text>
      <Mention icon={<Avatar name="Carol Reed" size="small" />}>@carol</Mention> has the numbers,{" "}
      <Mention you icon={<Avatar name="Alice Moore" size="small" />}>
        @alice
      </Mention>{" "}
      please look.
    </Text>
  );
}
