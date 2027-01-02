import { Button, Command, Page, Text } from "interspan/pages";
import ChatWorkspaceBasic from "@/examples/chatworkspace/basic";

export const metadata = { title: "Team chat" };

export default function ChatDemo() {
  return <Page layout="screen" header="side" home="/" brand={{ logo: <Text as="span" size="heading">Interspan</Text>, label: "Interspan", href: "/" }}
    search={<Command placeholder="Search conversations" items={[
      { group: "Threads", title: "Search on a phone", href: "#search" },
      { group: "Threads", title: "Results layout", href: "#results" },
      { group: "Channels", title: "#design", href: "/demos/chat/" },
    ]} icon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><circle cx="7" cy="7" r="5" /><path d="m11 11 3 3" /></svg>} />}
    actions={<Button size="small" variant="secondary" href="/pages/message-run/" leftIcon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M3 2h10v12H3zM5 6l2 2 4-4m-6 7h6" /></svg>}>Message runs</Button>}
    links={[{ name: "Conversations", href: "/demos/chat/", icon: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M6 2 4 14m8-12-2 12M2 6h12M2 10h12" /></svg> }]}
    nav={{ current: "/demos/chat/", groups: [
      { name: "Needs you", items: [{ name: "Review the empty state", href: "#review", badge: { label: "Needs you", tone: "attention" } }] },
      { name: "Threads", items: [{ name: "Search on a phone", href: "#search" }, { name: "Results layout", href: "#results" }] },
      { name: "Channels", items: [{ name: "#design", href: "/demos/chat/" }, { name: "#engineering", href: "#engineering", badge: { label: "Unread", tone: "unread" } }] },
    ] }}
    attention="1 needs you"
    secondary={[{ name: "Docs", href: "/pages/chat-workspace/", icon: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M1 3h5l2 1 2-1h5v10h-5l-2 1-2-1H1zM8 4v10" /></svg> }]}
  ><ChatWorkspaceBasic as="h1" /></Page>;
}
