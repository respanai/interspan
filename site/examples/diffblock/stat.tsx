import { DiffStat, Table } from "interspan/pages";

export default function DiffBlockStat() {
  return (
    <Table
      label="Lines by repo"
      columns={[{ name: "Repo", wide: true }, { name: "Lines", align: "end", narrow: true }]}
      rows={[
        ["web", <DiffStat key="lines" total added={13900} removed={3900} />],
        ["api", <DiffStat key="lines" total added={412} removed={1260} />],
        ["docs", <DiffStat key="lines" total added={2} removed={1} />],
      ]}
    />
  );
}
