"use client";
import { Button } from "./button";
import { flag } from "./flag";
import { sayFreshness, type RefreshState } from "./refresh-words";
import { useTicking } from "./time";
import { AGES, SECONDS, type TimeValue } from "./time-words";
import { useTimeZone } from "./time-zone";
import { Tooltip } from "./tooltip";
import { say } from "./words";

/**
 * Reads data again. Under a pointer or in focus it says where the data comes from and how old it is. The page runs the
 * read and says how it stands; the button keeps its size in every state. When a read fails, say why on the page.
 */
export function Refresh(
  props: {
    /** Where the data comes from: "Stripe". */
    source: string;
    /** When it was last read. null: not yet. Left out, its age is not said. */
    updated?: TimeValue | null;
    /** The words on the button: "Sync from OpenRouter". Left out, it is an icon. */
    label?: string;
    /** Reads it again, or tries again after a failure. */
    onRefresh: () => void;
  } & RefreshState,
) {
  const zone = useTimeZone();
  const { source, label } = props;
  const state = props.state ?? "fresh";
  const detail = useTicking(state === "running" ? SECONDS : AGES, () => sayFreshness({ ...props, now: Date.now(), zone }));
  const isFailed = state === "failed";
  const glyph = <span className="interspan-refresh-glyph" />;
  const mark = state === "stale" || isFailed ? <span className="interspan-refresh-mark" data-state={state} /> : null;
  const shared = { pending: state === "running", onClick: () => props.onRefresh() };
  if (!label) return <Button {...shared} icon={<>{glyph}{mark}</>} label={say(isFailed ? "Retry {source}" : "Refresh {source}", { source })} detail={detail || undefined} />;
  // Each stands with its own glyph, so the shorter is still centred on the button.
  const words = [label, say("Retry")].map((said) => (
    <span key={said}>
      <span className="interspan-button-icon" data-side="left" aria-hidden="true">
        {glyph}
      </span>
      {said}
    </span>
  ));
  return (
    <Tooltip content={source} detail={detail || undefined}>
      <Button {...shared}>
        <span className="interspan-refresh-words" data-failed={flag(isFailed)}>
          {words}
        </span>
        {mark}
      </Button>
    </Tooltip>
  );
}
