"use client";
import { useState } from "react";
import { Heading, PageActions } from "interspan/pages";

const people = [{ value: "all", label: "Everyone" }, { value: "sam", label: "Sam Lee" }, { value: "pat", label: "Pat Kim" }];

export default function PageActionsBasic() {
  const [view, setView] = useState("open");
  const [owner, setOwner] = useState("all");
  const [query, setQuery] = useState("");
  return (
    <Heading
      title="Plans"
      actions={
        <PageActions
          views={{ label: "Plans shown", value: view, onChange: setView, options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] }}
          filters={[{ label: "Owner", value: owner, onChange: setOwner, options: people }]}
          search={{ label: "Search plans", placeholder: "Search plans", value: query, onChange: setQuery }}
          actions={[{ name: "New plan", primary: true, onSelect: () => {} }]}
        />
      }
    />
  );
}
