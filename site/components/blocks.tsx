import { Breadcrumb, Cell, CodeBlock, Grid, Link, LinkCard, LinkRow, Stack, Text } from "interspan/pages";
import { BLOCKS, CATEGORIES, type Block, type CategorySlug } from "@/blocks";
import { BlockFrame } from "./block-frame";
import { sourceOf } from "./sources";
import { Wall } from "./wall";

/** `open`: what the Open button leads to, the block's own page from a list, or the block alone, full screen, from its page. */
function Frame(props: { block: Block; open: "page" | "full screen" }) {
  const b = props.block;
  const open = props.open === "page" ? { name: "Open", href: `/blocks/${b.slug}/` } : { name: "Full screen", href: `/blocks/${b.slug}/view/` };
  return <BlockFrame slug={b.slug} name={b.name} react={sourceOf("blocks", b.slug, "react")} solid={sourceOf("blocks", b.slug, "solid")} madeOf={b.madeOf} open={open} />;
}

/** A page of the Blocks index: Featured, or one category. */
export type BlockShelf = "featured" | CategorySlug;

const SHELVES = [{ name: "Featured", href: "/blocks/" }, ...CATEGORIES.map((c) => ({ name: c.name, href: `/blocks/${c.slug}/` }))];

export const hrefOfShelf = (shelf: BlockShelf) => (shelf === "featured" ? "/blocks/" : `/blocks/${shelf}/`);

/** The Blocks index: the wall of small pieces first, then the whole screens on this shelf as cards, one click from each. */
export function BlockIndex(props: { shelf: BlockShelf }) {
  const blocks = BLOCKS.filter((b) => (props.shelf === "featured" ? b.featured : b.category === props.shelf));
  const isFeatured = props.shelf === "featured";
  const pages = (
    <Stack gap={24} as="section">
      <Text as="h2" size="heading" id="pages">
        Pages
      </Text>
      <LinkRow label="Blocks" items={SHELVES} current={hrefOfShelf(props.shelf)} />
      <Grid columns={3}>
        {blocks.map((b) => (
          <Cell key={b.slug} span={1}>
            <LinkCard href={`/blocks/${b.slug}/`} name={b.name} description={b.description} />
          </Cell>
        ))}
      </Grid>
    </Stack>
  );
  return (
    <Stack gap={64}>
      <Stack gap={24} as="header">
        <Text as="h1" size="display">
          Blocks
        </Text>
        <Text size="lead" tone="secondary">
          Pieces and whole screens made only of components, with no CSS of their own. Copy one in and it is yours.
        </Text>
      </Stack>
      {isFeatured ? <Wall /> : null}
      {pages}
      {isFeatured ? (
        <Text size="body">
          For whole sites built this way, see the <Link href="/demos/" variant="inline">demos</Link>.
        </Text>
      ) : null}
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
        <Text size="lead" tone="secondary">
          {b.description}
        </Text>
      </Stack>
      <Frame block={b} open="full screen" />
      <Stack gap={24} as="section">
        <Stack gap={12}>
          <Text as="h2" size="heading">
            Add it
          </Text>
          <Text size="body" tone="secondary">
            Copies the file into components/blocks and installs the package it imports from. In a SolidJS app it comes as SolidJS.
          </Text>
        </Stack>
        <CodeBlock code={`npx interspan add ${b.slug}`} />
      </Stack>
    </Stack>
  );
}
