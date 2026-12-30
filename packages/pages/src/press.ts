const spent = new WeakSet<Event>();

/** A press outside closes one layer, the one on top: what closes on it marks it, and what is under leaves it alone. */
export const spendPress = (e: Event) => void spent.add(e);
export const isSpent = (e: Event) => spent.has(e);

/** Whether a key belongs to the words being composed, as Enter that takes a suggestion in Japanese or Chinese. Safari sends
 * that Enter once composing has ended, with the code every browser gives such a key. */
export const isComposing = (e: { isComposing?: boolean; keyCode?: number }) => e.isComposing === true || e.keyCode === 229;
