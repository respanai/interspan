import { SplitButton } from "interspan/pages";

const PAGE = "# Quickstart\n\nBind a key to a function in one line.";

export default function SplitButtonBasic() {
  return (
    <SplitButton
      copy={PAGE}
      label="More ways to copy"
      items={[
        { name: "View as Markdown", href: "/quickstart.md" },
        { name: "Open in Claude", href: "https://claude.ai/new" },
        { name: "Open in ChatGPT", href: "https://chatgpt.com/" },
      ]}
    >
      Copy page
    </SplitButton>
  );
}
