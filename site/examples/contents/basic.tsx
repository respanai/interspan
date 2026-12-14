import { Contents } from "interspan/react";

export default function ContentsBasic() {
  return (
    <Contents
      items={[
        { name: "First part", href: "#first" },
        { name: "Second part", href: "#second" },
        { name: "Third part", href: "#third" },
      ]}
    />
  );
}
