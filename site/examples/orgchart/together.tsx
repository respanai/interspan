import { Avatar, OrgChart, type OrgPerson } from "interspan/pages";

const one = (name: string, role: string, reports?: OrgPerson[]): OrgPerson => ({
  id: name,
  person: <Avatar name={name} size="large" showName description={role} />,
  href: `#${name.split(" ")[0]!.toLowerCase()}`,
  reports,
});

export default function OrgChartTogether() {
  return (
    <OrgChart
      label="Leads"
      people={[
        one("Maya Patel", "Founder", [one("Jo Silva", "Design")]),
        one("Alex Chen", "Head of engineering", [one("Sam Rivera", "Infrastructure"), one("Lena Vogt", "Engineer")]),
        one("Ines Costa", "Head of growth", [one("Theo Blanc", "Content")]),
      ]}
    />
  );
}
