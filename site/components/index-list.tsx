"use client";
import { HoverCard, Link } from "interspan/pages";
import { examples, type ExampleName } from "@/examples";
import { hrefOf } from "./nav";
import { Stage } from "./stage";

/** Every component by name, linked to its page. Under the pointer it shows the component itself. */
export function Index(props: { names: string[] }) {
  const all = Object.keys(examples) as ExampleName[];
  return (
    <ul className="index">
      {props.names.map((name) => {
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
  );
}
