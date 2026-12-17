/**
 * Fixed words that stand before what is written, inside the field's own box: "Bearer" before a token. The words are
 * part of what is sent, so the field needs no line under it saying what to leave out. It holds one Field with no hint.
 */
export function Lead({ words, children }: { words: "Bearer"; children: React.ReactNode }) {
  return (
    <div className="interspan-docs-lead" data-words={words}>
      {children}
      <span className="interspan-docs-lead-words" aria-hidden="true">
        {words}
      </span>
    </div>
  );
}
