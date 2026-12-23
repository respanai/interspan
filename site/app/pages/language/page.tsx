import { Code, CodeBlock, CodeGroup, Table, Text, WORDS } from "interspan/pages";
import { Doc, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { PACKAGES } from "@/components/packages";

const LEAD = "The words Interspan writes itself, in your app’s language.";

export const metadata = docMetadata(
  "Language",
  LEAD,
  "/pages/language/",
  "Translate the words Interspan writes itself, such as Copied, No matches and Required, and write its dates in your language.",
);

const words = (from: string) => `import { setLanguage } from "${from}";

setLanguage("es", {
  Close: "Cerrar",
  Copied: "Copiado",
  "No matches": "Sin resultados",
  "Clear {label}": "Borrar {label}",
});`;

const PROVIDER = `"use client";

import type { ReactNode } from "react";
import "./words";

export function Language(props: { children: ReactNode }) {
  return props.children;
}`;

const LAYOUT = `import { Language } from "./language";
import "./words";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Language>{children}</Language>
      </body>
    </html>
  );
}`;

/** The words with something to fill in stand after the plain ones: they are the ones to look at twice. */
const PLAIN = WORDS.filter((word) => !word.includes("{"));
const FILLED = WORDS.filter((word) => word.includes("{"));

export default function Page() {
  return (
    <Doc path="/pages/language/" name="Language" lead={LEAD}>
      <Section name="Set it">
        <Text size="body">
          Call <Code copy>setLanguage</Code> once, before anything renders. The first value is the locale its dates are written in. A word you leave out stays English, and TypeScript refuses one that is not in the list.
        </Text>
        <CodeGroup
          label="Words"
          items={[
            { name: "React", code: words(PACKAGES.react.entry) },
            { name: "SolidJS", code: words(PACKAGES.solid.entry) },
          ]}
        />
      </Section>
      <Section name="In Next.js">
        <Text size="body">The server and the browser each load the file: the layout imports it, and so does a client component around the page.</Text>
        <CodeBlock title="app/language.tsx" code={PROVIDER} />
        <CodeBlock title="app/layout.tsx" code={LAYOUT} />
      </Section>
      <Section name="Elsewhere">
        <Text size="body">
          In Vite and SolidStart, import the file first in the app’s entry. Numbers keep their form in every language: 1.2K, $40. The docs framework’s API reference stays in English. One app holds one language at a time.
        </Text>
      </Section>
      <Section name="Words">
        <Part name="On their own">
          <Table columns={[{ name: "Word" }]} rows={PLAIN.map((word) => [word])} />
        </Part>
        <Part name="With something filled in">
          <Text size="body">Keep the part in braces, wherever your language puts it.</Text>
          <Table columns={[{ name: "Word" }]} rows={FILLED.map((word) => [word])} />
        </Part>
      </Section>
    </Doc>
  );
}
