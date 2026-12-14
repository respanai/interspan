import { LinkRow } from "interspan/react";

export default function LinkRowBasic() {
  return (
    <LinkRow
      label="Categories"
      current="/blog/research/"
      items={[
        { name: "All", href: "/blog/" },
        { name: "Research", href: "/blog/research/" },
        { name: "Engineering", href: "/blog/engineering/" },
        { name: "Company", href: "/blog/company/" },
      ]}
    />
  );
}
