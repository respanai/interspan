import { Avatar, Award, Recap, RecapFigures, RecapList, RecapPart } from "interspan/pages";
import { LineChart } from "interspan/charts";

const days = [4, 7, 7, 4, 6, 7, 0, 0, 5, 7, 5, 3, 3, 5].map((you, i) => ({ day: `2026-12-${18 + i}`, you, typical: i === 6 || i === 7 ? 1 : 2 }));
const merged = <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5.5 3.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M5.5 12.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M3.5 5.5v5M14.5 9.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M3.5 5.5c.5 2.7 3 4 7 4" /></svg>;

export default function RecapBasic() {
  return (
    <Recap
      by={<Avatar name="Maya Patel" showName />}
      label="Thursday, Dec 31"
      title="You merged 5 pull requests, twice your usual."
      scene={{ art: "train", tier: "rare" }}
    >
      <RecapPart name="Versus">
        <RecapFigures
          against="Typical"
          items={[
            { name: "Merged", icon: merged, tone: "success", value: 5, against: 2 },
            { name: "Lines", value: 12_700, against: 3800, diff: { added: 9600, removed: 3100 } },
            { name: "Messages", value: 52, against: 17 },
            { name: "Agent time", value: 45_540_000, against: 18_780_000, format: "duration" },
          ]}
        />
      </RecapPart>
      <RecapPart>
        <Award size="large" showName count={1} tier="rare" art="broom" name="Clean sweep" description="You deleted more code than you added." />
      </RecapPart>
      <RecapPart name="Last 14 days">
        <LineChart size="small" label="Pull requests merged" data={days} x="day" timeZone="UTC" y={[{ key: "you", name: "You" }, { key: "typical", name: "Typical teammate", tone: "neutral" }]} />
      </RecapPart>
      <RecapPart name="Shipped">
        <RecapList
          label="Shipped"
          items={[
            { id: "596", icon: merged, tone: "success", title: "Retry failed uploads", detail: "web #596", href: "#596" },
            { id: "591", icon: merged, tone: "error", title: "Handle an empty search", detail: "web #591", state: "Failing", href: "#591" },
          ]}
        />
      </RecapPart>
    </Recap>
  );
}
