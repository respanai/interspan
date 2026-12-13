import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Breadcrumb, CodeBlock, LinkRow, Stack, Tabs, Text } from "interspan/pages";
import { BLOCKS, CATEGORIES, type Block, type CategorySlug } from "@/blocks";
import { BlockFrame } from "./block-frame";

const sourceOf = (slug: string) => readFileSync(join(process.cwd(), "blocks", `${slug}.tsx`), "utf8").trimEnd();

/** `open`: what the Open button leads to, the block's own page from a list, or the block alone, full screen, from its page. */
function Frame(props: { block: Block; open: "page" | "full screen" }) {
  const b = props.block;
  const open = props.open === "page" ? { name: "Open", href: `/blocks/${b.slug}/` } : { name: "Full screen", href: `/blocks/${b.slug}/view/` };
  return <BlockFrame slug={b.slug} name={b.name} source={sourceOf(b.slug)} madeOf={b.madeOf} open={open} />;
}

/** The home page's playground: the featured blocks, one at a time, live. */
export function Playground() {
  return <Tabs label="Blocks" variant="line" tabs={BLOCKS.filter((b) => b.featured).map((b) => ({ name: b.name, content: <Frame block={b} open="page" /> }))} />;
}

/** A page of the Blocks index: Featured, or one category. */
export type BlockShelf = "featured" | CategorySlug;

const SHELVES = [{ name: "Featured", href: "/blocks/" }, ...CATEGORIES.map((c) => ({ name: c.name, href: `/blocks/${c.slug}/` }))];

export const hrefOfShelf = (shelf: BlockShelf) => (shelf === "featured" ? "/blocks/" : `/blocks/${shelf}/`);

/** The Blocks index: what blocks are, the shelves, then each block on this shelf under its name, live, with its code. */
export function BlockIndex(props: { shelf: BlockShelf }) {
  const blocks = BLOCKS.filter((b) => (props.shelf === "featured" ? b.featured : b.category === props.shelf));
  return (
    <Stack gap={64}>
      <Stack gap={40} as="header">
        <Stack gap={24}>
          <Text as="h1" size="display">
            Blocks
          </Text>
          <Text size="lead" tone="soft">
            Whole screens made only of components, with no CSS of their own. Copy one in and it is yours.
          </Text>
        </Stack>
        <LinkRow label="Blocks" items={SHELVES} current={hrefOfShelf(props.shelf)} />
      </Stack>
      <Stack gap={104}>
        {blocks.map((b) => (
          <Stack key={b.slug} gap={24} as="section">
            <Stack gap={12}>
              <Text as="h2" size="heading" id={b.slug}>
                {b.name}
              </Text>
              <Text size="body" tone="soft">
                {b.description}
              </Text>
            </Stack>
            <Frame block={b} open="page" />
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

/** One block's own page: where it sits, the block live with its code, and how to add it. */
export function BlockPage(props: { block: Block }) {
  const b = props.block;
  const category = CATEGORIES.find((c) => c.slug === b.category);
  return (
    <Stack gap={64}>
      <Stack gap={24} as="header">
        <Breadcrumb
          items={[
            { name: "Blocks", href: "/blocks/" },
            { name: category?.name ?? "", href: hrefOfShelf(b.category) },
            { name: b.name, href: `/blocks/${b.slug}/` },
          ]}
        />
        <Text as="h1" size="display">
          {b.name}
        </Text>
        <Text size="lead" tone="soft">
          {b.description}
        </Text>
      </Stack>
      <Frame block={b} open="full screen" />
      <Stack gap={24} as="section">
        <Stack gap={12}>
          <Text as="h2" size="heading">
            Add it
          </Text>
          <Text size="body" tone="soft">
            Copies the file into components/blocks and installs the package it imports from.
          </Text>
        </Stack>
        <CodeBlock code={`npx interspan add ${b.slug}`} />
      </Stack>
    </Stack>
  );
}
