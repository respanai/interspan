import { createMemo, For, untrack, type Accessor, type JSX } from "solid-js";

/**
 * A list whose rows are kept by name. A page that asks again for the same data gets new objects every time: `<For>` would
 * make every row again, and what someone typed, opened or focused in it would go. Here a row stays while its name is in
 * the list, and only what changed in it changes. Two of one name are told apart by their order.
 */
export function Keyed<T>(props: { each: readonly T[] | undefined; by: (item: T) => string; fallback?: JSX.Element; children: (item: Accessor<T>, index: Accessor<number>) => JSX.Element }) {
  const items = createMemo(() => {
    const named = new Map<string, T>();
    for (const item of props.each ?? []) {
      let name = props.by(item);
      while (named.has(name)) name += "\u0000";
      named.set(name, item);
    }
    return named;
  });
  return (
    <For each={[...items().keys()]} fallback={props.fallback}>
      {(name, index) => {
        // A row on its way out keeps the last it held.
        const item = createMemo<T>((last) => (items().has(name) ? (items().get(name) as T) : (last as T)));
        return props.children(item, index);
      }}
    </For>
  );
}

/**
 * What a row holds, kept while the row is. `content={<Field />}` is a new Field each time the list it is in is read, so a
 * list that is asked for again loses what was typed. Given as a function, `content={() => <Field />}`, it is drawn once
 * and only what it reads changes in it.
 */
export function lasting(content: Accessor<JSX.Element | (() => JSX.Element)>): Accessor<JSX.Element> {
  const isDrawn = createMemo(() => typeof content() === "function");
  return createMemo(() => {
    const held = isDrawn() ? untrack(content) : content();
    return typeof held === "function" ? (held as () => JSX.Element)() : held;
  });
}
