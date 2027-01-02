"use client";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ClipboardEventHandler,
  type CSSProperties,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type ReactEventHandler,
  type ReactNode,
  type RefObject,
  type TextareaHTMLAttributes,
} from "react";
import { flag } from "./flag";
import { isTouch } from "./long-press";
import { Textarea } from "./textarea";

export type PromptBoxVariant = "default" | "hero" | "line";

const sizesToContent = () => typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");

export type PromptBoxTextareaProps = Pick<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  | "aria-autocomplete"
  | "aria-controls"
  | "aria-activedescendant"
  | "aria-expanded"
  | "aria-haspopup"
  | "role"
  | "enterKeyHint"
> &
  Record<`data-${string}`, string | undefined>;

export type PromptBoxProps = {
  /** Controlled text value in the composer. */
  value: string;
  /** Called whenever the user edits the text. */
  onChange: (value: string) => void;
  placeholder?: string;
  /** What a form sends it as. */
  name?: string;
  /** Accessible name for the textarea (set as aria-label). */
  label: string;
  /** Rows of text the box is tall at least before it grows. Defaults to 1, and 3 for `hero`. */
  rows?: number;
  disabled?: boolean;
  /** The words can be read and copied, not changed. */
  readOnly?: boolean;
  /** Grow the textarea vertically with its content up to the composer cap. Defaults to true. */
  autoGrow?: boolean;
  /** hero gives the composer more rows to start with, on a landing or empty screen. line stands its controls beside the words, as a
   * messenger on a phone does: a mark or two each side, no pickers. They keep to the last line as the words grow. */
  variant?: PromptBoxVariant;
  /** Fill its container width instead of stopping at four columns (672). */
  fill?: boolean;
  /** Ref forwarded to the underlying textarea element. */
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  /** Called on Enter (without Shift/Alt, outside IME composition) unless prevented in onKeyDown. */
  onSubmit?: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>;
  onFocus?: FocusEventHandler<HTMLTextAreaElement>;
  onBlur?: FocusEventHandler<HTMLTextAreaElement>;
  /** Runs when the caret moves or words are selected. */
  onSelect?: ReactEventHandler<HTMLTextAreaElement>;
  /** Runs on a paste, before the words go in. */
  onPaste?: ClipboardEventHandler<HTMLTextAreaElement>;
  /** Extra ARIA combobox / enterKeyHint / data-* attributes forwarded onto the textarea. */
  textareaProps?: PromptBoxTextareaProps;
  /** Anchored popover or floating pill rendered in the outer wrapper without clipping. */
  popover?: ReactNode;
  /** What the message answers, a MessageQuote with `cancel`. It is the first line of the box. */
  quote?: ReactNode;
  /** Top strip inside the frame for attached files, images or chips. */
  attachments?: ReactNode;
  /** Live formatted draft, inside the composer. Only supply it for rich content. */
  preview?: ReactNode;
  /** Quiet contextual strip inside the frame above the bottom toolbar. */
  context?: ReactNode;
  /** Bottom-left toolbar controls (attach, @, model/effort pickers). */
  leading?: ReactNode;
  /** Bottom-right actions (steer, stop, primary send). */
  trailing?: ReactNode;
  /** Why the message did not go and what to do, in place of the hint, so the composer never moves for it. */
  error?: string;
  /** Quiet keyboard hint below the frame; hidden automatically on coarse pointers. */
  hint?: ReactNode;
};

/**
 * A framed multi-line agent composer that stands alone (such as `variant="hero"` on a home screen) or inside a PromptBar.
 * Supports auto-growing text, top attachments, an optional contextual strip, a quiet bottom toolbar, an unclipped popover
 * slot for `@`/`/` menus, and a single focus edge on the active control.
 */
export function PromptBox({ textareaRef: outerRef, ...props }: PromptBoxProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const isPressing = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);

  const variant = props.variant ?? "default";
  const autoGrow = props.autoGrow ?? true;
  const rows = props.rows ?? (variant === "hero" ? 3 : 1);
  const hasBar = Boolean(props.leading || props.trailing);

  useLayoutEffect(() => {
    const el = internalRef.current;
    if (!el) return;
    if (outerRef) outerRef.current = el;
    return () => {
      if (outerRef) outerRef.current = null;
    };
  }, [outerRef]);

  useLayoutEffect(() => {
    const el = internalRef.current;
    if (!el) return;
    // Where the browser sizes a field to its content (CSS field-sizing), it grows by itself.
    if (!autoGrow || sizesToContent()) {
      el.style.height = "";
      return;
    }
    const resize = () => {
      el.style.height = "auto";
      if (el.scrollHeight > 0) el.style.height = `${el.scrollHeight}px`;
    };
    resize();
    let width = el.clientWidth;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      resize();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [props.value, autoGrow, rows]);

  return (
    <div className="interspan-promptbox-wrap" data-variant={variant} data-fill={flag(props.fill)}>
      {props.popover}
      <div
        className="interspan-promptbox"
        data-variant={variant}
        data-disabled={props.disabled ? "true" : undefined}
        data-keyboard-focus={flag(isKeyboardFocus)}
        onMouseDown={(e) => {
          // A button pressed by a finger leaves the field its focus, so a phone's keyboard stays up and the box where it is.
          // On mousedown: this is what iOS takes the focus on, and a finger that scrolls sends none.
          if (document.activeElement === internalRef.current && e.target instanceof Element && e.target.closest("button") && isTouch()) e.preventDefault();
        }}
        onClick={(e) => {
          // The frame and gaps between tools belong to the input. Leave slotted controls and native caret placement alone.
          if (props.disabled || e.defaultPrevented || !(e.target instanceof Element) || !e.currentTarget.contains(e.target)) return;
          const control = e.target.closest("textarea,input,select,button,a,label,summary,[contenteditable],[tabindex],[role=button],[role=option]");
          if (control && e.currentTarget.contains(control)) return;
          isPressing.current = true;
          internalRef.current?.focus({ preventScroll: true });
          isPressing.current = false;
        }}
        onKeyDown={() => {
          isPressing.current = false;
        }}
      >
        {props.quote}
        {props.attachments ? <div className="interspan-promptbox-attachments">{props.attachments}</div> : null}
        <Textarea
          {...props.textareaProps}
          ref={internalRef}
          className="interspan-promptbox-input"
          name={props.name}
          aria-label={props.label}
          placeholder={props.placeholder}
          rows={rows}
          data-grow={flag(autoGrow)}
          style={{ "--interspan-promptbox-rows": rows } as CSSProperties}
          disabled={props.disabled}
          readOnly={props.readOnly}
          value={props.value}
          onPointerDown={() => {
            isPressing.current = true;
          }}
          onPointerCancel={() => {
            isPressing.current = false;
          }}
          onChange={(e) => props.onChange(e.currentTarget.value)}
          onKeyDown={(e) => {
            props.onKeyDown?.(e);
            if (
              !e.defaultPrevented &&
              props.onSubmit &&
              !props.disabled &&
              !props.readOnly &&
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.altKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              props.onSubmit();
            }
          }}
          onFocus={(e) => {
            setIsKeyboardFocus(!isPressing.current);
            isPressing.current = false;
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsKeyboardFocus(false);
            props.onBlur?.(e);
          }}
          onSelect={props.onSelect}
          onPaste={props.onPaste}
        />
        {props.preview ? <div className="interspan-promptbox-preview">{props.preview}</div> : null}
        {props.context ? <div className="interspan-promptbox-context">{props.context}</div> : null}
        {hasBar ? (
          <div className="interspan-promptbox-bar">
            {props.leading ? <div className="interspan-promptbox-leading">{props.leading}</div> : null}
            {props.trailing ? <div className="interspan-promptbox-trailing">{props.trailing}</div> : null}
          </div>
        ) : null}
      </div>
      {props.error ? (
        <div className="interspan-promptbox-error" role="alert">
          {props.error}
        </div>
      ) : props.hint ? (
        <div className="interspan-promptbox-hint">{props.hint}</div>
      ) : null}
    </div>
  );
}
