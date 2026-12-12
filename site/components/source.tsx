import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CodeBlock, Tabs, Text } from "interspan/pages";
import { registry, site, target, type RegistryItem, type RegistryName } from "interspan/pages/registry";
import { Section } from "./doc";

const src = join(process.cwd(), "../packages/pages/src");
const read = (file: string) => readFileSync(join(src, file), "utf8").trimEnd();
const stylesOf = (name: RegistryName) => (registry[name] as RegistryItem).files.filter((f) => f.endsWith(".css") && f !== "fonts.css");

/** How to add a component to a project, then every line of it: the component and its styles. */
export function Source(props: { name: Exclude<RegistryName, "base"> }) {
  const item: RegistryItem = registry[props.name];
  const needs: RegistryName[] = ["base", ...((item.needs ?? []) as RegistryName[]), props.name];
  const css = needs.flatMap(stylesOf);
  const setup = `${css.map((f) => `import "@/${target}/${f}";`).join("\n")}`;
  return (
    <>
      <Section name="Install">
        <Tabs
          label="Install"
          variant="switch"
          tabs={[
            { name: "CLI", content: <CodeBlock code={`npx shadcn@latest add ${site}/r/${props.name}.json`} /> },
            {
              name: "By hand",
              content: <CodeBlock code={needs.flatMap((n) => (registry[n] as RegistryItem).files).map((f) => `${target}/${f}`).join("\n")} />,
            },
          ]}
        />
        <Text size="body">The files land in your project and are yours. Load the styles once, in your root layout.</Text>
        <CodeBlock code={setup} />
      </Section>
      <Section name="Source">
        <Tabs label="Source" variant="switch" tabs={item.files.map((file) => ({ name: file.replace("styles/", ""), content: <CodeBlock code={read(file)} /> }))} />
      </Section>
    </>
  );
}
