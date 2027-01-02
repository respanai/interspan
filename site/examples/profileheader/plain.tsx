import { Button, ProfileHeader } from "interspan/pages";

export default function ProfileHeaderPlain() {
  return (
    <ProfileHeader
      name="Alex Chen"
      facts={["Design", "New York, 2:14 PM"]}
      actions={<Button size="small">Message</Button>}
      stats={[
        { name: "Level", value: 3, note: "90 XP to 4", part: 0.4 },
        { name: "Streak", value: 4, note: "days" },
      ]}
    />
  );
}
