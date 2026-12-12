import { Rows } from "interspan/pages";

export default function RowsBasic() {
  return (
    <Rows
      items={[
        { href: "#", lead: "Jan 12, 2027", title: "The title of the first thing", trail: "Category" },
        { href: "#", lead: "Jan 4, 2027", title: "The title of the second thing", trail: "Category" },
        { href: "#", lead: "Dec 20, 2026", title: "The title of the third thing", trail: "Category" },
      ]}
    />
  );
}
