import { Page, Text } from "interspan/pages";
import ChatWorkspaceBasic from "@/examples/chatworkspace/basic";

export const metadata = { title: "Team chat" };

export default function ChatDemo() {
  return <Page layout="screen" header="side" home="/" brand={{ logo: <Text as="span" size="heading">Interspan</Text>, label: "Interspan", href: "/" }}
    nav={{ current: "/demos/chat/", groups: [
      { name: "Needs you", items: [{ name: "Review the empty state", href: "#review", badge: { label: "Needs you", tone: "warning" } }] },
      { name: "Threads", items: [{ name: "Search on a phone", href: "#search" }, { name: "Results layout", href: "#results" }] },
      { name: "Channels", items: [{ name: "#design", href: "/demos/chat/" }, { name: "#engineering", href: "#engineering" }] },
    ] }}
    secondary={[{ name: "Docs", href: "/pages/chat-workspace/" }]}
  ><ChatWorkspaceBasic /></Page>;
}
