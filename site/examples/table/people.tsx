import { Avatar, Table } from "interspan/pages";

export default function TablePeople() {
  return (
    <Table
      columns={[{ name: "Member" }, { name: "Role" }, { name: "Last active", align: "end" }]}
      rows={[
        [<Avatar key="a" name="Alex Chen" showName detail="alex@tide.dev" />, "Owner", "Today"],
        [<Avatar key="m" name="Maya Patel" showName detail="maya.patel@tidewater-research.dev" />, "Member", "Yesterday"],
        [<Avatar key="s" name="Labeling agent" kind="agent" showName detail="Runs every hour" />, "Agent", "5 min ago"],
      ]}
    />
  );
}
