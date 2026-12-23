import { current } from "@/changelog";
import { REPO } from "./meta";

/**
 * How a project installs each framework's package and what it imports. The one place the docs name them, so a command on
 * a page is always one that works: `interspan` is on npm, and the SolidJS package is a file on each GitHub release.
 */
export const PACKAGES = {
  react: {
    name: "React",
    install: "npm i interspan",
    entry: "interspan/pages",
    charts: "interspan/charts",
    style: "interspan/pages/style.css",
  },
  solid: {
    name: "SolidJS",
    install: `npm i ${REPO}/releases/download/v${current}/interspan-solid-${current}.tgz`,
    entry: "@interspan/solid",
    charts: "@interspan/solid/charts",
    style: "@interspan/solid/style.css",
  },
} as const;
