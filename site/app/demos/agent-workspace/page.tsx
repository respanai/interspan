import { Page, Text } from "interspan/pages";
import AgentWorkspaceBasic from "@/examples/agentworkspace/basic";

export const metadata = { title: "Agent workspace" };

export default function AgentWorkspaceDemo() {
  return (
    <Page layout="screen" home="/" brand={{ logo: <Text as="span" size="heading">Interspan</Text>, label: "Interspan", href: "/" }}>
      <AgentWorkspaceBasic as="h1" />
    </Page>
  );
}
