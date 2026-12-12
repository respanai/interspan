/** Keys written by name show as the symbol printed on the key, and are read out by name. */
const SYMBOLS: Record<string, string> = {
  Enter: "↵",
  Return: "↵",
  Command: "⌘",
  Cmd: "⌘",
  Shift: "⇧",
  Option: "⌥",
  Alt: "⌥",
  Control: "⌃",
  Ctrl: "⌃",
  Tab: "⇥",
  Backspace: "⌫",
  Escape: "esc",
  Esc: "esc",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
};

/** One key to press, as a small cap. Write a key by its name (Enter, Command, Escape) or as it is printed (K, /, 1). */
export function Kbd(props: { children: string }) {
  const symbol = SYMBOLS[props.children];
  return (
    <kbd className="interspan-kbd" aria-label={symbol ? props.children : undefined}>
      {symbol ?? props.children}
    </kbd>
  );
}
