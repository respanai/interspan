import { Button, CodeBlock, TerminalFrame } from "interspan/pages";

export default function TerminalFrameBasic() {
  return (
    <TerminalFrame
      label="Build"
      keys={
        <>
          <Button size="small" variant="secondary">Esc</Button>
          <Button size="small" variant="secondary">Tab</Button>
          <Button size="small" variant="secondary">Ctrl C</Button>
        </>
      }
      status="Connected"
    >
      <CodeBlock code={"$ npm run build\n✓ Compiled in 4.2s"} />
    </TerminalFrame>
  );
}
