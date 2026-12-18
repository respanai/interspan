import { AgentWorkspace, type AgentWorkspaceProps } from "./agent-workspace";

export type ChatWorkspaceProps = AgentWorkspaceProps;

/** A conversation with one reading column and a matching fixed composer. Space separates its regions; only the prompt has a frame. */
export function ChatWorkspace(props: ChatWorkspaceProps) {
  return <div class="interspan-chat-workspace"><AgentWorkspace {...props} /></div>;
}
