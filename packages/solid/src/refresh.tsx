import { Show } from "solid-js";
import { Button } from "./button";
import { flag } from "./flag";
import { sayFreshness, type RefreshState } from "./refresh-words";
import { createNow } from "./time";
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
  const isRunning = () => props.state === "running";
  const isFailed = () => props.state === "failed";
  const now = createNow(() => (isRunning() ? SECONDS : AGES));
  const detail = () => sayFreshness({ ...props, now: now(), zone: zone() }) || undefined;
  const Glyph = () => <span class="interspan-refresh-glyph" />;
  const Mark = () => (
    <Show when={props.state === "stale" || isFailed()}>
      <span class="interspan-refresh-mark" data-state={props.state} />
    </Show>
  );
  // Each stands with its own glyph, so the shorter is still centred on the button.
  const Words = (said: { words: string }) => (
    <span>
      <span class="interspan-button-icon" data-side="left" aria-hidden="true">
        <Glyph />
      </span>
      {said.words}
    </span>
  );
  return (
    <Show
      when={props.label}
      fallback={<Button pending={isRunning()} onClick={() => props.onRefresh()} icon={<><Glyph /><Mark /></>} label={say(isFailed() ? "Retry {source}" : "Refresh {source}", { source: props.source })} detail={detail()} />}
    >
      <Tooltip content={props.source} detail={detail()}>
        <Button pending={isRunning()} onClick={() => props.onRefresh()}>
          <span class="interspan-refresh-words" data-failed={flag(isFailed())}>
            <Words words={props.label ?? ""} />
            <Words words={say("Retry")} />
          </span>
          <Mark />
        </Button>
      </Tooltip>
    </Show>
  );
}
