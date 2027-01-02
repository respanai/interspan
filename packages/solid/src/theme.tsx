import { createSignal, createUniqueId, For, onCleanup, onMount, Show, type Accessor } from "solid-js";
import { isServer } from "solid-js/web";
import { THEME_KEY } from "./mode-switch";
import { PixelCanvas, PixelsOpen } from "./pixel-canvas";
import { SCENE_ROWS, themeScenes } from "./theme-scene";
import { themes, type ThemeName } from "./tokens";
import { say } from "./words";

/** One theme to pick, and what the app calls it. */
export type ThemeChoice = {
  theme: ThemeName;
  name: string;
  /** What it takes to earn it, for one not earned yet. It then stands after the others, in gray, and cannot be picked. */
  toEarn?: string;
};

const read = (): ThemeName | null => {
  const name = document.documentElement.dataset.theme;
  return name && name in themes ? (name as ThemeName) : null;
};

/** The theme the page is in, read from <html>. null is none. Undefined until the page runs in a browser. */
export function createTheme(): Accessor<ThemeName | null | undefined> {
  const [value, setValue] = createSignal<ThemeName | null>();
  if (isServer) return value;
  onMount(() => {
    setValue(() => read());
    const observer = new MutationObserver(() => setValue(() => read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    onCleanup(() => observer.disconnect());
  });
  return value;
}

/** Puts the whole site in a theme, or with null in none, and remembers it. Light and dark stay as they are chosen. */
export function chooseTheme(name: ThemeName | null) {
  const root = document.documentElement;
  root.dataset.switching = "";
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.switching));
  if (name) root.dataset.theme = name;
  else delete root.dataset.theme;
  // Storage can be refused: the theme still changes, it is only not remembered.
  try {
    if (name) localStorage.setItem(THEME_KEY, name);
    else localStorage.removeItem(THEME_KEY);
  } catch {}
}

function Scene(props: { theme: ThemeName | null; swatch?: boolean }) {
  return (
    <div class="interspan-theme-scene" data-swatch={props.swatch ? (props.theme ?? "plain") : undefined} style={{ "--interspan-scene-rows": SCENE_ROWS }}>
      <Show when={props.theme}>{(theme) => <PixelCanvas class="interspan-theme-pixels" picture={themeScenes[theme()]} />}</Show>
    </div>
  );
}

/** What the reader's theme draws along the foot of a page (Page `scene`). It moves for five seconds as it comes into view, then while it is pointed at. */
export function ThemeScene() {
  const theme = createTheme();
  return <Show when={theme()}>{(name) => <Scene theme={name()} />}</Show>;
}

/**
 * The theme as a setting, beside ModeSetting in an app's Settings: other colors for the whole page, in light and in dark,
 * and a scene for a Page with `scene`. None is always first, and the ones not earned yet stand under those to pick. An app keeps the choice here and nowhere else. Needs
 * modeScript in <head>, so a page opens in its theme.
 */
export function ThemePicker(props: {
  /** The themes offered, in order. */
  items: ThemeChoice[];
  /** What the app calls it, over the choices. Theme when left out. */
  label?: string;
  /** The label is read out but not shown, where a tab or a title over the choices already says it. */
  hideLabel?: boolean;
}) {
  const group = createUniqueId();
  const current = createTheme();
  const locked = () => props.items.filter((item) => item.toEarn !== undefined);
  const option = (theme: ThemeName | null, name: string, toEarn?: string) => (
    <label class="interspan-theme-option">
      <input type="radio" name={group} value={theme ?? ""} checked={current() === theme} disabled={toEarn !== undefined} onChange={() => chooseTheme(theme)} />
      <PixelsOpen.Provider value={() => theme !== null && current() === theme}>
        <Scene theme={theme} swatch />
      </PixelsOpen.Provider>
      <span class="interspan-theme-name">{name}</span>
      {toEarn ? <span class="interspan-theme-description">{toEarn}</span> : null}
    </label>
  );
  return (
    <fieldset class="interspan-themes" role="radiogroup">
      <legend class={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label ?? say("Theme")}</legend>
      {option(null, say("None"))}
      <For each={props.items.filter((item) => item.toEarn === undefined)}>{(item) => option(item.theme, item.name)}</For>
      <Show when={locked().length > 0}>
        <fieldset class="interspan-themes">
          <legend>{say("To earn")}</legend>
          <For each={locked()}>{(item) => option(item.theme, item.name, item.toEarn)}</For>
        </fieldset>
      </Show>
    </fieldset>
  );
}
