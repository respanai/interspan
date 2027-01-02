import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "When someone is at work, to the minute.";

export const metadata = docMetadata("PresenceMap", LEAD, "/pages/presence-map/");

export default function Page() {
  return (
    <Doc path="/pages/presence-map/" name="PresenceMap" lead={LEAD}>
      <Section name="Four weeks">
        <Example name="presencemap/basic" />
        <Text size="body">
          A line for each day, Monday first, from midnight to midnight where the person is. The colors are those of the dot on an Avatar, see-through, so hours that repeat read as one band. Point at a stretch for its times.
        </Text>
        <Text size="body">
          Begin with a Monday. Days after <Code>last</Code> have no line. For how much happened in an hour, use a Heatmap.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="PresenceMap"
          rows={[
            ["data", "Stretches of time in order, no two at once: start and end in ms, and presence, active or away. Left out while loading"],
            ["first", "The first day, a Monday, such as \"2026-12-07\""],
            ["last", "The last day"],
            ["label", "What it shows, for screen readers"],
            ["timeZone", "Where the days are counted, such as \"UTC\". Times are read with its name", "The TimeZone around it"],
          ]}
        />
      </Section>
      <Source name="presence-map" />
    </Doc>
  );
}
