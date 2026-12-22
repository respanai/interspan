/** Keys whose cap prints a symbol. The symbol is drawn (no text face we ship carries ⌘ ⇧ ⌥ ↵), and read out by name. */
const GLYPHS: Record<string, string> = {
  Enter: "enter",
  Return: "enter",
  Command: "command",
  Cmd: "command",
  Shift: "shift",
  Option: "option",
  Alt: "option",
  Control: "control",
  Tab: "tab",
  Backspace: "backspace",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};
/** Keys printed as a short word. */
const WORDS: Record<string, string> = { Escape: "Esc", Esc: "Esc", Ctrl: "Ctrl" };

/** One key to press, as a small cap. Write a key by its name (Enter, Command, Escape) or as it is printed (K, /, 1). */
export function Kbd(props: { children: string }) {
  const glyph = GLYPHS[props.children];
  if (glyph)
    return (
      <kbd className="interspan-kbd">
        <span className="interspan-visually-hidden">{props.children}</span>
        <span className="interspan-kbd-glyph" data-key={glyph} aria-hidden="true">{"\u00a0"}</span>
      </kbd>
    );
  return <kbd className="interspan-kbd">{WORDS[props.children] ?? props.children}</kbd>;
}
