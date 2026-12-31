import { Avatar, Award, HoverCard, Stack } from "interspan/pages";

export default function AvatarMarks() {
  return (
    <HoverCard
      preview={
        <Stack gap={16}>
          <Avatar name="Maya Patel" description="Design" size="large" showName />
          <Award art="calendar" name="Ship day" count={3} />
        </Stack>
      }
    >
      <Avatar
        name="Maya Patel"
        showName
        marks={
          <>
            <Award art="calendar" name="Ship day" count={3} />
            <Award art="podium" name="Top three" count={1} />
            <Award art="broom" name="Clean sweep" count={5} />
          </>
        }
      />
    </HoverCard>
  );
}
