import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A country’s flag, for where someone or something is.";
export const metadata = docMetadata("CountryFlag", LEAD, "/pages/country-flag/");

export default function Page() {
  return <Doc path="/pages/country-flag/" name="CountryFlag" lead={LEAD}>
    <Section name="Beside a place"><Example name="countryflag/basic" /></Section>
    <Section name="Use">
      <Text>All flags are drawn in one set, so they look the same on every device. For a person, give an <Link href="/pages/avatar/" variant="inline">Avatar</Link> its <Code>place</Code>.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="CountryFlag"
        rows={[
          ["country", "cn, in or us"],
          ["label", "The place, read out and under the pointer: a city or the country"],
        ]}
      />
    </Section>
    <Source name="country-flag" />
  </Doc>;
}
