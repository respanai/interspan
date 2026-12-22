import { TabLinks } from "interspan/pages";

export default function TabsLinks() {
  return (
    <TabLinks
      label="Project"
      current="Usage"
      tabs={[
        { name: "Overview", href: "#overview" },
        { name: "Usage", href: "#usage" },
        { name: "Logs", href: "#logs", count: "98+" },
        { name: "API keys", href: "#keys", count: 4 },
        { name: "Settings", href: "#settings" },
      ]}
    />
  );
}
