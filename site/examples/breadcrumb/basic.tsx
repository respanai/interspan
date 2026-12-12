import { Breadcrumb } from "interspan/pages";

export default function BreadcrumbBasic() {
  return (
    <Breadcrumb
      items={[
        { name: "Docs", href: "#docs" },
        { name: "Guides", href: "#guides" },
        { name: "Configuration", href: "#configuration" },
      ]}
    />
  );
}
