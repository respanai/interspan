import { Recap, RecapFigures, RecapPart } from "interspan/pages";

export default function RecapNumbers() {
  return (
    <Recap label="December 2026" title="The team merged 800 pull requests." scene={{ art: "dragon", tier: "epic" }}>
      <RecapPart>
        <RecapFigures
          items={[
            { name: "Merged", value: 800 },
            { name: "Lines", value: 1_826_000, diff: { added: 1_400_000, removed: 426_000 } },
          ]}
        />
      </RecapPart>
    </Recap>
  );
}
