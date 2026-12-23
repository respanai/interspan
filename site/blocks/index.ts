// Every block: a whole screen made only of Interspan parts, with no CSS of its own. The docs show each one live and its
// file as the code to copy, so what you see and what you copy are the same.
import type { ComponentType } from "react";
import ApiKeys from "./api-keys";
import Article from "./article";
import Assistant from "./assistant";
import Changelog from "./changelog";
import Dashboard from "./dashboard";
import Plans from "./plans";
import Admin from "./admin";
import Project from "./project";
import Pricing from "./pricing";
import Reference from "./reference";
import Runs from "./runs";
import Review from "./review";
import Settings from "./settings";
import SignIn from "./sign-in";
import Verify from "./verify";

/** Where a block sits on the Blocks page. Featured is the first page and holds the blocks marked `featured`. */
export const CATEGORIES = [
  { slug: "app", name: "App" },
  { slug: "account", name: "Account" },
  { slug: "marketing", name: "Marketing" },
  { slug: "content", name: "Content" },
] as const;
export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export type Block = {
  slug: string;
  name: string;
  description: string;
  category: CategorySlug;
  featured: boolean;
  madeOf: string[];
  Screen: ComponentType;
};

export const BLOCKS: Block[] = [
  { slug: "dashboard", name: "Dashboard", description: "Filters, four figures, a chart and a table, in an app frame.", category: "app", featured: true, madeOf: ["Page", "Picker", "Stat", "LineChart", "Table"], Screen: Dashboard },
  { slug: "review", name: "Review queue", description: "How far a labeling job has come, the tool and zoom, the clips, and the keys that move through them.", category: "app", featured: true, madeOf: ["Page", "Progress", "Segmented", "Slider", "Table"], Screen: Review },
  { slug: "settings", name: "Settings", description: "Each group named in the first column, its controls one size in one column beside it, and a dialog before deleting.", category: "app", featured: true, madeOf: ["Page", "Field", "Select", "Table", "Segmented", "Slider", "Meter", "RadioGroup", "Checkbox", "Dialog"], Screen: Settings },
  { slug: "runs", name: "Runs board", description: "One screen: a toolbar, a board whose column names hold still while it scrolls, a status line, and the chosen run beside it.", category: "app", featured: true, madeOf: ["Page", "AppFrame", "Grid", "Rows", "Inspector", "Properties"], Screen: Runs },
  { slug: "plans", name: "Sidebar app", description: "An app’s places in a sidebar: the app switch beside the logo, search, places as rows, groups whose names are links, Docs, and who is signed in at its foot.", category: "app", featured: false, madeOf: ["Page", "Command", "Heading", "Table", "Badge"], Screen: Plans },
  { slug: "assistant", name: "App with an assistant", description: "A chat at the window’s end that the page makes room for, and that goes on while it is closed.", category: "app", featured: true, madeOf: ["Page", "SidePanel", "Message", "PromptBox", "Menu", "BarChart", "Table"], Screen: Assistant },
  { slug: "project", name: "Project page", description: "A project’s tabs and filters stay under the title while its logs scroll by.", category: "app", featured: false, madeOf: ["Page", "Heading", "StickyRow", "TabLinks", "Toolbar", "Table"], Screen: Project },
  { slug: "admin", name: "Admin sidebar", description: "A console’s pages as rows with icons in sections, and a page holding pages under it, open while you are in it.", category: "app", featured: false, madeOf: ["Page", "Heading", "Table"], Screen: Admin },
  { slug: "api-keys", name: "API keys", description: "A titled table of keys with its action, and a dialog that makes one.", category: "app", featured: false, madeOf: ["Page", "Heading", "Table", "Dialog", "Field"], Screen: ApiKeys },
  { slug: "sign-in", name: "Sign in", description: "Google or email, and a dialog to reset the password.", category: "account", featured: true, madeOf: ["Field", "Button", "BrandMark", "Separator", "Dialog"], Screen: SignIn },
  { slug: "verify", name: "Verify", description: "A six-digit code from an email, checked once the last digit is in.", category: "account", featured: false, madeOf: ["OneTimeCode", "Button"], Screen: Verify },
  { slug: "pricing", name: "Pricing", description: "Three plans and the questions people ask.", category: "marketing", featured: false, madeOf: ["Button", "List", "Accordion"], Screen: Pricing },
  { slug: "article", name: "Article", description: "A long read with its contents beside it.", category: "content", featured: false, madeOf: ["Contents", "Prose", "Sidenote", "Quote", "List", "Table", "Callout", "Code"], Screen: Article },
  { slug: "reference", name: "API reference", description: "Folders of endpoints, the text, and the request and response held beside it.", category: "content", featured: true, madeOf: ["Page", "Method", "Table", "CodeBlock", "Callout"], Screen: Reference },
  { slug: "changelog", name: "Changelog", description: "Releases, newest first, with a warning above them.", category: "content", featured: false, madeOf: ["Rows", "Callout"], Screen: Changelog },
];
