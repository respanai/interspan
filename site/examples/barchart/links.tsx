import { BarChart } from "interspan/charts";

const projects = [
  { project: "Search", requests: 18204, url: "#search" },
  { project: "Support agent", requests: 12960, url: "#support-agent" },
  { project: "Billing", requests: 8310, url: "#billing" },
  { project: "Onboarding", requests: 2140, url: "#onboarding" },
];

export default function BarChartLinks() {
  return <BarChart label="Requests by project" data={projects} x="project" y="requests" horizontal href="url" current="Support agent" />;
}
