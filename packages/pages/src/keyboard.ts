import { isTouch } from "./long-press";
import { zoomAt } from "./zoom";

/** Less than this is no keyboard: a browser can leave a few pixels behind when one goes. */
const LEAST = 40;
/** How an iPhone's keyboard moves, as near as a curve comes to it. */
const MOVE = { duration: 250, easing: "cubic-bezier(0.38, 0.7, 0.125, 1)", fill: "both" } as const;
/** How long a keyboard that was asked for, or sent away, may take until the browser says so. */
const WAIT = 800;
/** What an upright iPhone's keyboard takes of the window, until it was seen once. */
const GUESS = 0.42;
const KEPT = "interspan-keyboard";
const NAMES = ["--interspan-window-height", "--interspan-window-top", "--interspan-window-scroll"];
/** What stands over the keyboard and is as tall as the room that is left. Any other dialog keeps its place. */
const SCREENS = ".interspan-agent-workspace, .interspan-app-frame-side, .interspan-side-panel, .interspan-inspector-sheet";
const WORDS = 'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type]), input:is([type="text"], [type="search"], [type="email"], [type="url"], [type="tel"], [type="password"], [type="number"])';
let pages = 0;
let stop: (() => void) | undefined;

/**
 * Tells the styles what a phone's keyboard leaves of the window. The keyboard lies over the page and changes neither the
 * window's height nor `dvh`, so what fills the window would keep its foot, with the box being written in, under it. While
 * it is up, `--interspan-window-height` is the room over it, `--interspan-window-top` how far the browser moved that room
 * down the window, and `--interspan-window-scroll` the same down the page. Without a keyboard none of them is set.
 *
 * The box and the words over it ride on the keyboard, up and down, as one piece, and the title holds still. An iPhone tells
 * the page of its keyboard only once it stands, and until then slides the whole page by itself. So there the move starts
 * with the press, to where the keyboard stood last, and the browser is kept from its own. The layout changes once, where
 * nobody sees it: before the way down, or after the way up.
 */
export function watchKeyboard(): () => void {
  if (pages++ === 0) stop = watch();
  let isOver = false;
  return () => {
    if (isOver) return;
    isOver = true;
    if (--pages === 0) stop?.();
  };
}

/** A box to write in at a screen's foot, and what scrolls over it. */
type Screen = { field: HTMLElement; foot: HTMLElement; scroller: HTMLElement; clip: HTMLElement | null };

const isWords = (el: unknown): el is HTMLElement => el instanceof HTMLElement && el.matches(WORDS);
/** What is pressed for what it does, and not to write in it. */
const PRESSED = 'button, label, summary, [role="button"], [role^="menuitem"], [role="option"], [role="tab"], input:is([type="radio"], [type="checkbox"])';
/** What opens over a page beside what opened it. */
const FLOATS = ".interspan-picker-panel, .interspan-popover";

/** Whether someone writes with a phone's keyboard. It goes with the field's focus, and all that stands on it drops from under the finger. */
export const isTyping = () => isTouch() && isWords(document.activeElement);

/** Gives an element the focus, for a list that opens or closes. While someone types on a phone the field keeps it. */
export function moveFocus(el: HTMLElement | null | undefined) {
  if (!isTyping() || isWords(el)) el?.focus({ preventScroll: true });
}

/** Gives the focus back to what had it before a panel opened. On touch a field stays as it is: its keyboard would come up with nobody writing. */
export function giveBack(el: HTMLElement | null | undefined) {
  if (el?.isConnected && !(isTouch() && isWords(el))) el.focus({ preventScroll: true });
}

const scrolls = (el: Element) => /auto|scroll/.test(getComputedStyle(el).overflowY);

function screenOf(field: HTMLElement): Screen | null {
  const screen = field.closest(SCREENS);
  const dialog = field.closest("dialog");
  if (!screen || (dialog && !dialog.matches(SCREENS))) return null;
  for (let foot = field.closest<HTMLElement>(".interspan-promptbox-wrap") ?? field; foot !== screen && foot.parentElement; foot = foot.parentElement) {
    for (let over = foot.previousElementSibling; over; over = over.previousElementSibling) {
      const scroller = scrolls(over) ? over : over.querySelector(":scope > .interspan-scroll");
      if (!(scroller instanceof HTMLElement) || !scrolls(scroller)) continue;
      // What cuts the words off under the title while they move: the box round them that starts where they do.
      let clip = scroller.parentElement;
      if (!clip || Math.abs(clip.getBoundingClientRect().top - scroller.getBoundingClientRect().top) > 1) clip = null;
      return { field, foot, scroller, clip };
    }
  }
  return null;
}

/** The first ground under an element that is not clear. */
function groundOf(el: Element | null): string {
  for (; el; el = el.parentElement) {
    const color = getComputedStyle(el).backgroundColor;
    if (!/^transparent$|, 0\)$|\/ 0\)$/.test(color)) return color;
  }
  return "";
}

function watch() {
  const view = window.visualViewport;
  if (!view) return undefined;
  const html = document.documentElement;
  const isIPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const full = () => Math.max(window.innerHeight, html.clientHeight);

  /** Where the keyboard is going, what the layout leaves for it, and what the page waits for the browser to say. */
  let goal = 0;
  let laid = 0;
  let waiting: "up" | "down" | null = null;
  let timer = 0;
  let screen: Screen | null = null;
  let moves: Animation[] = [];
  let tidy: (() => void) | null = null;

  /** Gives the keyboard its room. What was read stays as far over the box as it was. */
  const lay = (to: number) => {
    const scroller = screen?.scroller;
    const height = scroller?.clientHeight ?? 0;
    const top = scroller?.scrollTop ?? 0;
    laid = to;
    if (!to) NAMES.forEach((name) => html.style.removeProperty(name));
    else {
      const zoom = zoomAt(html);
      [full() - to, view.offsetTop, view.pageTop].forEach((length, i) => html.style.setProperty(NAMES[i]!, `${Math.max(0, length) / zoom}px`));
    }
    if (scroller && height !== scroller.clientHeight) scroller.scrollTop = top + height - scroller.clientHeight;
  };
  const places = ({ foot, scroller }: Screen) => [foot, scroller.firstElementChild ?? scroller].map((el) => el.getBoundingClientRect().top);
  const end = () => {
    moves.forEach((move) => move.cancel());
    moves = [];
    tidy?.();
    tidy = null;
  };

  const go = (to: number, isAtOnce = still.matches) => {
    goal = to;
    // Scrolling waits for a listener that may hold it back, so there is one only while the keyboard is up.
    document.removeEventListener("touchmove", onDrag);
    if (isIPhone && to) document.addEventListener("touchmove", onDrag, { passive: false });
    if (to === laid && !moves.length) return;
    if (isAtOnce || !screen?.foot.isConnected || !screen.scroller.isConnected) {
      end();
      return lay(to);
    }
    const { foot, scroller, clip } = screen;
    const from = places(screen);
    end();
    const before = laid;
    const top = scroller.scrollTop;
    lay(to);
    const until = places(screen);
    let base = until;
    // On the way up the words need their whole height until the end, or there is nothing over them to show.
    if (to > before) {
      lay(before);
      scroller.scrollTop = top;
      base = places(screen);
    }
    const zoom = zoomAt(foot);
    const [footFrom, wordsFrom] = from.map((at, i) => (at - base[i]!) / zoom) as [number, number];
    const [footTo, wordsTo] = until.map((at, i) => (at - base[i]!) / zoom) as [number, number];

    const kept: [HTMLElement, string, string][] = [];
    const style = (el: HTMLElement, name: string, value: string) => {
      kept.push([el, name, el.style.getPropertyValue(name)]);
      el.style.setProperty(name, value);
    };
    if (clip) {
      style(clip, "overflow", "clip");
      // The words fade out under the title, as far as they are scrolled. That holds still while they move. Over the box they
      // fade too, and that end rides with them.
      const { maskImage, animationName } = getComputedStyle(scroller);
      if (!/^(none)?$/.test(maskImage) && /scroll-before/.test(animationName)) {
        const depth = Math.min(24, scroller.scrollTop);
        style(scroller, "animation", "none");
        if (depth) style(clip, "mask-image", `linear-gradient(transparent, black ${depth}px)`);
      }
    }
    // A screen that does not scroll stays where it is, and the box moves over it.
    if (Math.abs(wordsTo - wordsFrom - (footTo - footFrom)) > 1) style(foot, "background-color", groundOf(foot));
    tidy = () => kept.reverse().forEach(([el, name, value]) => (value ? el.style.setProperty(name, value) : el.style.removeProperty(name)));

    const ride = (el: HTMLElement, a: number, b: number) => el.animate([{ transform: `translateY(${a}px)` }, { transform: `translateY(${b}px)` }], MOVE);
    moves = [ride(foot, footFrom, footTo), ride(scroller, wordsFrom, wordsTo)];
    moves[0]!.onfinish = () => {
      end();
      if (laid !== goal) lay(goal);
    };
  };

  /** What the browser says the keyboard covers. Pinched in, the window shows less of the page with no keyboard there. */
  const covered = () => {
    const by = full() - view.height;
    return view.scale > 1.01 || by < LEAST ? 0 : by;
  };
  const key = () => `${KEPT}-${window.innerWidth}`;
  const expected = () => {
    try {
      const kept = localStorage.getItem(key());
      if (kept !== null) return Number(kept) || 0;
    } catch {
      // No storage here: each page starts with the guess.
    }
    return /iP(hone|od)/.test(navigator.userAgent) && window.innerHeight > window.innerWidth ? Math.round(full() * GUESS) : 0;
  };
  const keep = (by: number) => {
    try {
      localStorage.setItem(key(), String(Math.round(by)));
    } catch {
      // As above.
    }
  };
  const wait = (what: typeof waiting) => {
    waiting = what;
    window.clearTimeout(timer);
    if (!what) return;
    timer = window.setTimeout(() => {
      waiting = null;
      const by = covered();
      // Nothing came: there are keys on a desk. Until a keyboard is seen again, none is expected.
      if (what === "up" && !by) keep(0);
      go(by);
    }, WAIT);
  };

  const onResize = () => {
    const by = covered();
    if (waiting === "down") {
      if (!by) wait(null);
      return;
    }
    if (by) {
      if (isWords(document.activeElement)) keep(by);
      if (waiting) wait(null);
    } else if (waiting) return;
    if (Math.abs(by - goal) > 1) go(by, still.matches || view.scale > 1.01);
    onPan();
  };
  /** The browser slid the page under the room that is left. It is put back, and followed where it does not let itself be. */
  const onPan = () => {
    if (!goal || view.scale > 1.01) return;
    if (isIPhone && view.offsetTop > 0) window.scrollTo(window.scrollX, window.scrollY);
    if (laid) lay(laid);
  };

  /** An iPhone slides the page only for a field that the keyboard would cover. For the moment it looks, this one is high up. */
  const hold = (field: HTMLElement) => {
    if (field.style.transform) return;
    field.style.transform = "translateY(-2000px)";
    requestAnimationFrame(() => field.style.removeProperty("transform"));
  };
  // It raises the keyboard only for a field that is given the focus inside the press itself.
  let isPressed = false;
  const onPress = () => {
    isPressed = true;
    window.setTimeout(() => (isPressed = false));
  };
  const onFocus = (e: FocusEvent) => {
    if (!isWords(e.target)) return;
    const next = screenOf(e.target);
    if (goal && waiting !== "down") {
      // From one box to the next the keyboard stays. What moves belongs to the one it moved for.
      if (!moves.length) screen = next;
      if (isIPhone && next) hold(next.field);
      return;
    }
    // Pressed again on its way down, the same box turns round where it is.
    if (!next || next.foot !== screen?.foot) {
      end();
      if (laid !== goal) lay(goal);
      screen = next;
    }
    if (!isIPhone || !next) return;
    hold(next.field);
    const by = isPressed ? expected() : 0;
    if (waiting) wait(null);
    if (!by) return;
    wait("up");
    go(by);
  };
  const leave = (isAtOnce?: boolean) => {
    if (!goal || waiting === "down") return;
    wait("down");
    go(0, isAtOnce);
  };
  const onBlur = (e: FocusEvent) => {
    if (!isIPhone || !goal || !isWords(e.target)) return;
    // Another app in front leaves the field its place; another field takes the keyboard over.
    window.setTimeout(() => !isWords(document.activeElement) && leave());
  };
  // A chat left with its keyboard up takes the field along, and no blur is told. The next page starts whole.
  const gone = new MutationObserver(() => {
    if (!screen || screen.field.isConnected || isWords(document.activeElement)) return;
    screen = null;
    if (isIPhone) leave(true);
  });
  gone.observe(document.body, { childList: true, subtree: true });

  let touch: { x: number; y: number; at: number; isTap: boolean } | null = null;
  const onTouchStart = (e: TouchEvent) => {
    const at = e.touches[0];
    touch = at && e.touches.length === 1 ? { x: at.clientX, y: at.clientY, at: e.timeStamp, isTap: true } : null;
  };
  const onTouchMove = (e: TouchEvent) => {
    const at = e.touches[0];
    if (touch && at && Math.hypot(at.clientX - touch.x, at.clientY - touch.y) > 10) touch.isTap = false;
  };
  const onDrag = (e: TouchEvent) => {
    const at = e.touches[0];
    if (!touch || !at || e.touches.length > 1) return;
    const [x, y] = [at.clientX - touch.x, at.clientY - touch.y];
    if (!goal || waiting === "down" || !screen || !(e.target instanceof Element) || Math.abs(x) > Math.abs(y)) return;
    if (document.getSelection()?.isCollapsed === false) return;
    // A finger that pulls the words down onto the box takes the keyboard along, as in Messages.
    if (y > 0 && screen.scroller.contains(e.target) && at.clientY >= screen.foot.getBoundingClientRect().top) return screen.field.blur();
    // Nothing under the finger scrolls: the browser would slide the whole page under the keyboard's room.
    let box: Element | null = e.target;
    while (box && !(box.scrollHeight > box.clientHeight && scrolls(box))) box = box.parentElement;
    const isAtEdge = !box || (getComputedStyle(box).overscrollBehaviorY === "auto" && (y > 0 ? box.scrollTop <= 0 : box.scrollTop + box.clientHeight >= box.scrollHeight - 1));
    if (isAtEdge && e.cancelable) e.preventDefault();
  };
  const onTouchEnd = (e: TouchEvent) => {
    const field = e.target;
    if (!touch?.isTap || e.timeStamp - touch.at > 500 || !isWords(field) || e.defaultPrevented || !e.cancelable) return;
    // Given the focus by the page alone, a field has it with no keyboard, and a press tells nobody of a new one.
    const isBare = field === document.activeElement && !goal && expected() > 0;
    if (field.matches(":disabled") || (field === document.activeElement && !isBare) || !screenOf(field)) return;
    // By the time the browser's own focus is told, it has looked where the field is.
    e.preventDefault();
    if (isBare) field.blur();
    hold(field);
    field.focus({ preventScroll: true });
    if (field instanceof HTMLTextAreaElement && field.selectionEnd === 0) field.setSelectionRange(field.value.length, field.value.length);
  };

  // A press takes the focus on mousedown, on an iPhone too, and a finger that scrolls sends none. One on a button leaves it
  // where it is, and so does one that only closes what is open.
  let isOverFloat = false;
  const onPointerDown = () => (isOverFloat = document.querySelector(FLOATS) !== null);
  const onMouseDown = (e: MouseEvent) => {
    if (!isTyping() || !(e.target instanceof Element) || e.target.closest(WORDS)) return;
    if (isOverFloat || e.target.closest(PRESSED)) e.preventDefault();
  };

  go(covered(), true);
  const listening = new AbortController();
  const { signal } = listening;
  view.addEventListener("resize", onResize, { signal });
  view.addEventListener("scroll", onPan, { signal });
  window.addEventListener("resize", onResize, { signal });
  document.addEventListener("focusin", onFocus, { signal });
  // On the window, before what is open hears of the press and goes.
  window.addEventListener("pointerdown", onPointerDown, { signal, capture: true });
  document.addEventListener("mousedown", onMouseDown, { signal });
  document.addEventListener("focusout", onBlur, { signal });
  if (isIPhone) {
    for (const name of ["touchend", "click"]) window.addEventListener(name, onPress, { signal, capture: true, passive: true });
    document.addEventListener("touchstart", onTouchStart, { signal, passive: true });
    document.addEventListener("touchmove", onTouchMove, { signal, passive: true });
    document.addEventListener("touchend", onTouchEnd, { signal, passive: false });
  }
  return () => {
    listening.abort();
    gone.disconnect();
    window.clearTimeout(timer);
    document.removeEventListener("touchmove", onDrag);
    end();
    screen = null;
    lay(0);
  };
}
