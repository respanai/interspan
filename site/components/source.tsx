import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CodeBlock, Tabs, Text } from "interspan/pages";
import { highlight } from "interspan/highlight";
import { registry, site, target, type RegistryItem, type RegistryName } from "interspan/pages/registry";
import { Section } from "./doc";

const src = join(process.cwd(), "../packages/pages/src");
const read = (file: string) => readFileSync(join(src, file), "utf8").trimEnd();
const stylesOf = (name: RegistryName) => (registry[name] as RegistryItem).files.filter((f) => f.endsWith(".css") && f !== "fonts.css");

const CHART_ITEMS = new Set<string>(["chart", "line-chart", "bar-chart", "sparkline", "stat", "meter", "progress"]);
const exportOf = (name: string) => (name === "line-chart" ? "LineChart, AreaChart" : name.replace(/(^|-)(\w)/g, (_, _d, c: string) => c.toUpperCase()));

/** How to add a component to a project, then every line of it: the component and its styles. */
export async function Source(props: { name: Exclude<RegistryName, "base"> }) {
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
            ...(["react", "solid"] as const).map((framework) => {
              const pkg = `@interspan/${framework}`;
              const charts = CHART_ITEMS.has(props.name) ? `\nimport { ${exportOf(props.name)} } from "${pkg}/charts";` : "";
              return {
                name: framework === "react" ? "React" : "SolidJS",
                content: <CodeBlock code={`npm i ${pkg}\n\nimport "${pkg}/style.css";${charts}`} />,
              };
            }),
            {
              name: "Copy",
              content: (
                <>
                  <CodeBlock code={`npx interspan add ${props.name}`} />
                  <Text size="body">To change the component itself. Load its styles once, in the root layout.</Text>
                  <CodeBlock code={setup} />
                </>
              ),
            },
          ]}
        />
      </Section>
      <Section name="Source">
        <Tabs label="Source" variant="switch" tabs={await Promise.all(
            item.files.map(async (file) => ({
              name: file.replace("styles/", ""),
              content: <CodeBlock code={await highlight(read(file), file.split(".").pop() ?? "text")} />,
            })),
          )} />
      </Section>
    </>
  );
}
