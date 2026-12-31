import { Code, Link, List, Row, Section, Stack, Text } from "interspan/pages";
import type { Release } from "@/changelog";
import { examples, type ExampleName } from "@/examples";
import { hrefOf, pageOf } from "./nav";
import { Stage } from "./stage";

/** What a release added, shown live: the component's own example, with its page one click away. */
const SHOWN: Record<string, { name: string; example: ExampleName }[]> = {
  "0.184.0": [
    { name: "MonthCalendar", example: "monthcalendar/basic" },
    { name: "YearCalendar", example: "yearcalendar/basic" },
  ],
  "0.183.0": [{ name: "Rows", example: "rows/open" }],
  "0.182.0": [{ name: "MonthCalendar", example: "monthcalendar/basic" }],
  "0.181.0": [
    { name: "WorkTag", example: "worktag/basic" },
    { name: "ChatReference", example: "chatreference/basic" },
  ],
  "0.179.0": [
    { name: "Award", example: "award/tiers" },
    { name: "BarChart", example: "barchart/values" },
  ],
  "0.178.0": [
    { name: "Meter", example: "meter/pace" },
    { name: "Rows", example: "rows/limits" },
  ],
  "0.176.0": [
    { name: "Award", example: "award/once" },
    { name: "BarChart", example: "barchart/parts" },
  ],
  "0.175.0": [{ name: "WorkStatus", example: "workstatus/basic" }],
  "0.173.0": [
    { name: "ProfileBanner", example: "profilebanner/basic" },
    { name: "ProfileBanner", example: "profilebanner/card" },
    { name: "Avatar", example: "avatar/profiles" },
    { name: "DecorationPicker", example: "decorationpicker/basic" },
  ],
  "0.172.0": [
    { name: "Heatmap", example: "heatmap/basic" },
    { name: "Heatmap", example: "heatmap/hours" },
  ],
  "0.171.0": [
    { name: "MessageRun", example: "messagerun/stamps" },
    { name: "Menu", example: "menu/reactions" },
    { name: "Heading", example: "heading/back" },
    { name: "PromptBox", example: "promptbox/line" },
  ],
  "0.170.0": [{ name: "Award", example: "award/honors" }],
  "0.168.0": [
    { name: "Award", example: "award/tiers" },
    { name: "Avatar", example: "avatar/decorations" },
    { name: "Avatar", example: "avatar/profile" },
    { name: "DecorationPicker", example: "decorationpicker/basic" },
    { name: "MessageRun", example: "messagerun/preview" },
    { name: "Rows", example: "rows/people" },
  ],
  "0.167.0": [{ name: "Inspector", example: "inspector/beside" }],
  "0.166.0": [{ name: "Rows", example: "rows/across" }],
  "0.165.0": [{ name: "Tiles", example: "tiles/badge" }],
  "0.164.0": [
    { name: "Name", example: "name/long" },
    { name: "TimeZone", example: "time/zone" },
  ],
  "0.163.0": [{ name: "Award", example: "award/pictures" }],
  "0.162.0": [{ name: "LineChart", example: "linechart/hours" }],
  "0.159.0": [{ name: "TopLists", example: "toplists/basic" }],
  "0.158.0": [
    { name: "ChartPanel", example: "chartpanel/basic" },
    { name: "Stat", example: "stat/words" },
  ],
  "0.157.0": [{ name: "SidePanel", example: "sidepanel/basic" }],
  "0.156.0": [{ name: "ChartPanel", example: "chartpanel/basic" }],
  "0.155.0": [{ name: "Section", example: "layout/wide" }],
  "0.154.0": [
    { name: "Summary", example: "summary/page" },
    { name: "Name", example: "name/basic" },
    { name: "Amount", example: "amount/basic" },
  ],
  "0.153.0": [
    { name: "Time", example: "time/basic" },
    { name: "TimeZone", example: "time/zone" },
    { name: "Refresh", example: "refresh/states" },
  ],
  "0.151.0": [{ name: "StickyRow", example: "stickyrow/basic" }],
  "0.144.2": [{ name: "Toolbar", example: "toolbar/inspector" }],
  "0.143.0": [{ name: "Table", example: "table/logos" }],
  "0.142.0": [
    { name: "Toolbar", example: "toolbar/basic" },
    { name: "Toolbar", example: "toolbar/heading" },
  ],
  "0.139.0": [
    { name: "Filters", example: "filters/basic" },
    { name: "Filters", example: "filters/more" },
    { name: "Picker", example: "picker/filter" },
  ],
  "0.134.0": [
    { name: "LineChart", example: "linechart/forecast" },
    { name: "LineChart", example: "linechart/zoom" },
    { name: "BarChart", example: "barchart/values" },
    { name: "LineChart", example: "linechart/zone" },
    { name: "Stat", example: "stat/help" },
  ],
  "0.121.0": [
    { name: "Command", example: "command/live" },
    { name: "Inspector", example: "inspector/sheet" },
    { name: "BarChart", example: "barchart/line" },
    { name: "Tooltip", example: "tooltip/keys" },
    { name: "TabLinks", example: "tabs/links" },
    { name: "Heading", example: "heading/facts" },
    { name: "Status", example: "badge/status" },
  ],
  "0.117.0": [
    { name: "Table", example: "table/unfold" },
    { name: "Picker", example: "picker/load" },
    { name: "Dialog", example: "dialog/changes" },
    { name: "Stat", example: "stat/words" },
    { name: "Change", example: "stat/change" },
  ],
  "0.114.0": [
    { name: "Popover", example: "popover/basic" },
    { name: "Toast", example: "toast/basic" },
    { name: "Menu", example: "menu/settings" },
    { name: "ContextMenu", example: "contextmenu/basic" },
  ],
  "0.46.2": [{ name: "ProviderLogo", example: "linkcard/basic" }],
  "0.46.1": [{ name: "Button", example: "button/copy" }],
  "0.45.0": [{ name: "VideoFrame", example: "video/clip" }],
  "0.43.0": [{ name: "LinkCard", example: "linkcard/basic" }],
  "0.42.0": [
    { name: "SplitButton", example: "splitbutton/basic" },
    { name: "Menu", example: "menu/basic" },
    { name: "Badge", example: "badge/basic" },
  ],
  "0.40.0": [
    { name: "Segmented", example: "segmented/keys" },
    { name: "Progress", example: "progress/basic" },
  ],
  "0.39.0": [
    { name: "Segmented", example: "segmented/basic" },
    { name: "Slider", example: "slider/basic" },
    { name: "Progress", example: "progress/basic" },
    { name: "Button", example: "button/keys" },
  ],
  "0.35.0": [{ name: "Button", example: "button/variants" }],
  "0.34.0": [
    { name: "ScrollArea", example: "scrollarea/basic" },
    { name: "Compare", example: "compare/basic" },
  ],
  "0.33.0": [{ name: "Picker", example: "picker/basic" }],
  "0.30.0": [
    { name: "LineChart", example: "linechart/basic" },
    { name: "BarChart", example: "barchart/stacked" },
    { name: "Stat", example: "stat/row" },
  ],
  "0.23.0": [{ name: "Contents", example: "contents/rail" }],
  "0.19.0": [
    { name: "Steps", example: "steps/basic" },
    { name: "Tiles", example: "tiles/basic" },
  ],
  "0.18.0": [{ name: "OneTimeCode", example: "onetimecode/basic" }],
  "0.14.0": [{ name: "Command", example: "command/basic" }],
  "0.7.0": [{ name: "Tooltip", example: "tooltip/hover-card" }],
};

/** A note as written in CHANGELOG.md, with `names` set as code. */
const note = (text: string) => text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <Code key={i}>{part}</Code> : part));

/** A release date as people read it: 2026-12-12 is Dec 12, 2026. */
const readable = (date: string) =>
  date === "unreleased"
    ? "Unreleased"
    : new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });

/** Releases by the day they came out, newest day first, each day printed once. */
const byDay = (list: Release[]) => list.reduce<{ date: string; releases: Release[] }[]>((out, r) => {
  const last = out[out.length - 1];
  if (last && last.date === r.date) last.releases.push(r);
  else out.push({ date: r.date, releases: [r] });
  return out;
}, []);

/** How many releases the first page holds. The rest are on a page of their own. */
export const NEWEST = 40;

/** Releases in order, each day under its date. */
export function Releases(props: { releases: Release[] }) {
  return (
    <>
      {byDay(props.releases).map((day) => (
        <Section key={day.date} id={`d${day.date}`} name={readable(day.date)}>
          <Stack gap={64}>
            {day.releases.map((r) => (
              <article key={r.version} id={`v${r.version.replaceAll(".", "-")}`}>
                <Stack gap={24}>
                  <Row gap={12} align="baseline">
                    <Text as="h3" size="heading">
                      {r.title}
                    </Text>
                    <Text size="label" tone="tertiary">
                      {r.version}
                    </Text>
                  </Row>
                  {SHOWN[r.version] ? (
                    <div className="changelog-shown">
                      {SHOWN[r.version]?.map((shown) => {
                        const Specimen = examples[shown.example];
                        return (
                          <Stack key={shown.example} gap={12}>
                            <Stage kind="example">
                              <Specimen />
                            </Stage>
                            <Text size="label">
                              <Link href={pageOf(shown.name) ?? hrefOf(shown.name)} variant="standalone">
                                {shown.name}
                              </Link>
                            </Text>
                          </Stack>
                        );
                      })}
                    </div>
                  ) : null}
                  <List variant="bullet" items={r.notes.map(note)} />
                </Stack>
              </article>
            ))}
          </Stack>
        </Section>
      ))}
    </>
  );
}
