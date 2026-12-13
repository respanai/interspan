import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Stack, Tabs, Text } from "interspan/pages";
import { BLOCKS, type Block } from "@/blocks";
import { BlockFrame } from "./block-frame";

const sourceOf = (slug: string) => readFileSync(join(process.cwd(), "blocks", `${slug}.tsx`), "utf8").trimEnd();

function Frame(props: { block: Block }) {
  return <BlockFrame slug={props.block.slug} name={props.block.name} source={sourceOf(props.block.slug)} madeOf={props.block.madeOf} />;
}

/** The home page's playground: every block, one at a time, live. */
export function Playground() {
  return <Tabs label="Blocks" variant="line" tabs={BLOCKS.map((b) => ({ name: b.name, content: <Frame block={b} /> }))} />;
}

/** The blocks page: each block under its name, live, with its code. */
export function BlockList() {
  return (
    <Stack gap={104}>
      {BLOCKS.map((b) => (
        <Stack key={b.slug} gap={24} as="section">
          <Stack gap={12}>
            <Text as="h2" size="heading" id={b.slug}>
              {b.name}
            </Text>
            <Text size="body" tone="soft">
              {b.description}
            </Text>
          </Stack>
          <Frame block={b} />
        </Stack>
      ))}
    </Stack>
  );
}
