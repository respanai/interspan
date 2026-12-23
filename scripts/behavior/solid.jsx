import { createSignal } from "solid-js";
import { render } from "solid-js/web";

export const useValue = (first) => {
  const [value, set] = createSignal(first);
  return [value, set];
};
export const once = (draw) => draw;
export const mount = (Scene, root) => render(() => <Scene />, root);
