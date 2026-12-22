"use client";
import { useState } from "react";
import { Picker, toast, type PickerOption } from "interspan/pages";

const projects = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark", "Wayne", "Wonka", "Soylent", "Cyberdyne"].map((name, i) => ({
  value: `prj_${i + 1}`,
  label: name,
  note: `ops@${name.toLowerCase()}.com`,
}));

/** Stands in for a server: a moment, then the matches. Type "down" to see it fail. */
async function searchProjects(words: string): Promise<PickerOption[]> {
  await new Promise((done) => setTimeout(done, 500));
  if (words === "down") throw new Error("The server is down");
  return projects.filter((p) => `${p.label} ${p.note} ${p.value}`.toLowerCase().includes(words.toLowerCase()));
}

export default function PickerLoad() {
  const [project, setProject] = useState("");
  return (
    <Picker
      kind="one"
      label="Project"
      value={project}
      onChange={setProject}
      options={[{ value: "", label: "All projects" }, ...projects.slice(0, 2).map((p) => ({ ...p, group: "Starred" })), ...projects.slice(2, 4).map((p) => ({ ...p, group: "Recent" }))]}
      load={searchProjects}
      searchFor="Name, email or ID"
      action={{ name: "New project", onSelect: () => toast({ title: "New project" }) }}
    />
  );
}
