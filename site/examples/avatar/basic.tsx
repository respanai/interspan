import { Avatar, Stack } from "interspan/pages";

export default function AvatarBasic() {
  return (
    <Stack gap={24}>
      <Avatar name="Maya Patel" size="large" showName description="Design" />
      <Avatar name="Release agent" kind="agent" size="large" showName description="Runs on every merge" />
      <Avatar name="System" kind="system" showName />
    </Stack>
  );
}
