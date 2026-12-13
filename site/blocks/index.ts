// Every block: a whole screen made only of Interspan parts, with no CSS of its own. The docs show each one live and its
// file as the code to copy, so what you see and what you copy are the same.
import type { ComponentType } from "react";
import Article from "./article";
import Changelog from "./changelog";
import Dashboard from "./dashboard";
import Pricing from "./pricing";
import SignIn from "./sign-in";

export type Block = { slug: string; name: string; description: string; madeOf: string[]; Screen: ComponentType };

export const BLOCKS: Block[] = [
  { slug: "dashboard", name: "Dashboard", description: "Filters, four figures, a chart and a table, in an app frame.", madeOf: ["Page", "Picker", "Stat", "LineChart", "Table"], Screen: Dashboard },
  { slug: "article", name: "Article", description: "A long read with its contents beside it.", madeOf: ["Contents", "Prose", "Sidenote", "Quote", "List", "Table", "Callout", "Code"], Screen: Article },
  { slug: "pricing", name: "Pricing", description: "Three plans and the questions people ask.", madeOf: ["Button", "List", "Accordion"], Screen: Pricing },
  { slug: "sign-in", name: "Sign in", description: "One narrow form, and a dialog to reset the password.", madeOf: ["Field", "Button", "Dialog"], Screen: SignIn },
  { slug: "changelog", name: "Changelog", description: "Releases, newest first, with a warning above them.", madeOf: ["Rows", "Callout"], Screen: Changelog },
];
