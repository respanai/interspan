import { createElement, useState } from "react";
import { createRoot } from "react-dom/client";

export const useValue = (first) => {
  const [value, set] = useState(first);
  return [() => value, set];
};
/** Solid keeps what a function draws; React keeps what it is given. */
export const once = (draw) => draw();
export const mount = (Scene, root) => {
  const at = createRoot(root);
  at.render(createElement(Scene));
  return () => at.unmount();
};
