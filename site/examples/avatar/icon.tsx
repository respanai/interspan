import { Avatar, Name, Stack, WorkStatus } from "interspan/pages";

export default function AvatarIcon() {
  return (
    <Stack gap={16}>
      <Name name="In progress" mark={<WorkStatus state="started" />} />
      <Name name="Maya Patel" mark={<Avatar name="Maya Patel" size="icon" />} />
    </Stack>
  );
}
