"use client";
import { HoverCard, Link, Text } from "interspan/pages";
import { examples, type ExampleName } from "@/examples";
import { hrefOf } from "./nav";
import { Stage } from "./stage";

/** Every component by group, each group named and read top to bottom. Under the pointer a name shows the component itself. */
export function Index(props: { groups: { name: string; names: string[] }[] }) {
  const all = Object.keys(examples) as ExampleName[];
  return (
    <div className="index">
      {props.groups.map((group) => (
        <section key={group.name} className="index-group" aria-label={group.name}>
          <Text as="h3" size="label" tone="soft">
            {group.name}
          </Text>
          <ul>
            {group.names.map((name) => {
              const page = name.toLowerCase();
              const link = (
                <Link href={hrefOf(name)} variant="subtle">
                  {name}
                </Link>
              );
              const pick =
                ["basic", "variants", "tones"].map((s) => `${page}/${s}`).find((e) => all.includes(e as ExampleName)) ??
                all.find((e) => e.startsWith(`${page}/`));
              const Specimen = pick ? examples[pick as ExampleName] : null;
              const preview = Specimen ? (
                <Stage kind="index">
                  <Specimen />
                </Stage>
              ) : null;
              return <li key={name}>{preview ? <HoverCard preview={preview}>{link}</HoverCard> : link}</li>;
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
