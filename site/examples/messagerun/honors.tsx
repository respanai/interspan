import { Award, MessageRun, MessageRunItem, Stack } from "interspan/pages";

export default function MessageRunHonors() {
  return (
    <Stack gap={24}>
      <MessageRun role="user" author="Maya Patel" authorMarks={<Award tier="honor" art="honorCrown" name="Top eng of the quarter" count={2} />}>
        <MessageRunItem>The new cover is ready to look at.</MessageRunItem>
      </MessageRun>
      <MessageRun role="user" variant="bubble" author="Alex Chen" authorMarks={<Award tier="honor" art="honorGoat" name="GOAT" count={1} />}>
        <MessageRunItem>Looking now.</MessageRunItem>
      </MessageRun>
      <MessageRun role="user" author="Sam Rivera" meta="9:43">
        <MessageRunItem>Same here.</MessageRunItem>
      </MessageRun>
    </Stack>
  );
}
