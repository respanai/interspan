import { CodeBlock, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A theme for the whole site, just for fun, and remembered.";
export const metadata = docMetadata("ThemePicker", LEAD, "/pages/theme-picker/");

const SCENE = `<Page layout="screen" scene brand={brand} home="/">
  {home}
</Page>`;

export default function Page() {
  return <Doc path="/pages/theme-picker/" name="ThemePicker" lead={LEAD}>
    <Section name="Themes"><Example name="themepicker/basic" /></Section>
    <Section name="Its scene">
      <Text size="body">A Page with scene draws the reader’s theme along its foot, behind the work. Give it to a page with little on it, such as an app’s home.</Text>
      <CodeBlock code={SCENE} />
    </Section>
    <Section name="Props"><Props
        of="ThemePicker"
        rows={[["items", "The themes offered, in order: theme, and name, what the app calls it. toEarn, for one not earned yet, says what it takes, and it cannot be picked. None is always first."], ["label", "What the app calls it, over the choices. Theme when left out."], ["hideLabel", "Reads the label out without showing it, where a tab or a title already says it."]]}
      /></Section>
    <Source name="theme" />
  </Doc>;
}
