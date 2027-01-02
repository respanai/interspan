import { Avatar, Button, OrgChart, type OrgPerson, PressCard, ProfileCard } from "interspan/pages";

const one = (name: string, role: string, reports?: OrgPerson[]): OrgPerson => ({
  id: name,
  person: (
    <PressCard label={name} card={<ProfileCard name={name} facts={[role]} actions={<Button size="small" variant="secondary">Message</Button>} />}>
      <Avatar name={name} size="large" showName description={role} />
    </PressCard>
  ),
  reports,
});

export default function OrgChartCard() {
  return <OrgChart label="Design" people={[one("Maya Patel", "Founder", [one("Jo Silva", "Design"), one("Alex Chen", "Engineering")])]} />;
}
