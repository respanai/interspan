import { Avatar, OrgChart, type OrgPerson } from "interspan/pages";

const one = (name: string, role: string, reports?: OrgPerson[]): OrgPerson => ({
  id: name,
  person: <Avatar name={name} size="large" showName description={role} />,
  href: `#${name.split(" ")[0]!.toLowerCase()}`,
  reports,
});

export default function OrgChartBasic() {
  return (
    <OrgChart
      label="Team"
      people={[
        one("Maya Patel", "Founder", [
          one("Alex Chen", "Head of engineering", [one("Sam Rivera", "Infrastructure lead", [one("Kim Park", "Engineer")]), one("Noor Haddad", "Site reliability engineer"), one("Lena Vogt", "Engineer")]),
          one("Jo Silva", "Design"),
          one("Ines Costa", "Head of growth", [one("Theo Blanc", "Content"), one("Ravi Shah", "Sales")]),
        ]),
      ]}
    />
  );
}
