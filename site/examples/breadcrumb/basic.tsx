import { Breadcrumb } from "interspan/pages";

export default function BreadcrumbBasic() {
  return (
    <Breadcrumb
      items={[
        { name: "Docs", href: "/docs/" },
        { name: "Guides", href: "/docs/guides/" },
        { name: "Configuration", href: "/docs/guides/configuration/" },
      ]}
    />
  );
}
