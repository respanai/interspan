"use client";

import { Command } from "interspan/pages";

export default function CommandBasic() {
  return (
    <Command
      placeholder="Search"
      items={[
        { group: "Pages", title: "Getting started", href: "#start" },
        { group: "Pages", title: "Billing", trail: "Account", href: "#billing" },
        { group: "Pages", title: "Billing history", trail: "Account", href: "#history" },
        { group: "Values", title: "Brand color", trail: "#1d1c1a", copy: "#1d1c1a" },
        { group: "Values", title: "Support email", trail: "name@example.com", copy: "name@example.com" },
        { group: "Actions", title: "Print this page", run: () => print() },
      ]}
    />
  );
}
