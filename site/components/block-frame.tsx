"use client";
import { useState } from "react";
import { CodeBlock, Link, Picker, Row, Stack, Tabs, Text } from "interspan/pages";
import { hrefOf } from "./nav";

type Width = "desktop" | "phone";

/** A block live in a frame, as wide as a desktop or a phone, and its file. The block carries its own light and dark switch,
 * which follows the docs' mode when it opens. Under it, what it is made of. */
export function BlockFrame(props: { slug: string; name: string; source: string; madeOf: string[] }) {
  const [width, setWidth] = useState<Width>("desktop");
  return (
    <Stack gap={16}>
      <div className="block-frame">
        {/* The width sits at the end of the Preview and Code row. */}
        <div className="block-frame-width">
          <Picker
            kind="one"
            label="Width"
            hideLabel
            value={width}
            onChange={(v) => setWidth(v as Width)}
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "phone", label: "Phone" },
            ]}
          />
        </div>
        <Tabs
          label={`${props.name} view`}
          variant="switch"
          tabs={[
            {
              name: "Preview",
              content: (
                <div className="block-frame-stage" data-width={width}>
                  <iframe src={`/blocks/${props.slug}/view/`} title={props.name} loading="lazy" />
                </div>
              ),
            },
            { name: "Code", content: <CodeBlock title={`${props.slug}.tsx`} code={props.source} /> },
          ]}
        />
      </div>
      <Row gap={16} align="center">
        <Text size="label" tone="soft">
          Made with
        </Text>
        {props.madeOf.map((c) => (
          <Text key={c} size="label">
            <Link href={hrefOf(c)} variant="inline">
              {c}
            </Link>
          </Text>
        ))}
      </Row>
    </Stack>
  );
}
