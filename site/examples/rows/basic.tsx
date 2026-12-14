import { Rows } from "interspan/react";

export default function RowsBasic() {
  return (
    <Rows
      items={[
        { href: "/blog/first/", lead: "Jan 12, 2027", title: "The title of the first thing", trail: "Category" },
        { href: "/blog/second/", lead: "Jan 4, 2027", title: "The title of the second thing", trail: "Category" },
        { href: "/blog/third/", lead: "Dec 20, 2026", title: "The title of the third thing", trail: "Category" },
      ]}
    />
  );
}
