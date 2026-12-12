import type { ReactNode } from "react";
import { Code, Text } from "interspan/pages";

export type Rule = {
  /** One sentence. */
  rule: string;
  /** Where the system keeps it: tokens, components or checks. None for a rule only a reader can keep. */
  kept?: string[];
  /** The rule followed, and broken. Both are live. */
  yes?: ReactNode;
  no?: ReactNode;
};

/** A part's rules, numbered so a review can cite them: "Move 2". */
export function Rules(props: { part: string; rules: Rule[] }) {
  return (
    <ol className="rules">
      {props.rules.map((r, i) => (
        <li key={r.rule} id={`${props.part.toLowerCase()}-${i + 1}`}>
          <div className="rule-number">{`${props.part} ${i + 1}`}</div>
          <div className="rule-body">
            <Text size="body">{r.rule}</Text>
            {r.kept ? (
              <div className="rule-kept">
                {r.kept.map((k) => (
                  <Code key={k} copy>
                    {k}
                  </Code>
                ))}
              </div>
            ) : null}
            {r.yes || r.no ? (
              <div className="rule-pair">
                <figure>
                  <div className="rule-stage">{r.yes}</div>
                  <figcaption>Do</figcaption>
                </figure>
                <figure>
                  <div className="rule-stage">{r.no}</div>
                  <figcaption>Don’t</figcaption>
                </figure>
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
