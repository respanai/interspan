// The words Interspan writes itself, such as "Copied" or "No matches". English is the key, so the code reads as the screen
// does. Plain functions, no framework, so every build shares them.

/** Every word Interspan writes itself. {braces} hold what the component fills in. */
export const WORDS = [
  "{age} ago",
  "{count} comments",
  "{count} pixels",
  "{count} replies",
  "editor",
  "owner",
  "1 comment",
  "1 reply",
  "{label}. Arrow keys move along it, with Shift choose a range, and Enter zooms.",
  "{label}. Arrow keys move along it.",
  "{label}. Arrow keys move the picture.",
  "Account",
  "Actions",
  "Actions for {name}",
  "Active",
  "Add on {date}",
  "Add to {name}",
  "Add your reaction",
  "{added} added",
  "{added} added, {removed} removed",
  "against {what}",
  "All {noun}",
  "{name}, all workspaces",
  "All series",
  "Apply",
  "Apps",
  "At least",
  "At most",
  "Away",
  "Back",
  "Breadcrumb",
  "Built with",
  "by",
  "Cancel",
  "Categories",
  "Check the format",
  "Choose",
  "Comments",
  "Choose {date} or earlier",
  "Choose {date} or later",
  "Choose a file",
  "Choose one",
  "Clear {label}",
  "Clear all",
  "Close",
  "Close search",
  "Close sidebar",
  "Code",
  "Comment by {author}",
  "Comparison",
  "Contents",
  "Copied",
  "Copy",
  "Copy link",
  "Copy page",
  "Could not copy. Use View as Markdown.",
  "Could not finish. Try again.",
  "Could not rename. Try again.",
  "Could not search {places}.",
  "Could not search.",
  "Create in {name}",
  "Custom",
  "{count}d",
  "Dark",
  "Decrease {label}",
  "{title}, details",
  "Date",
  "Details",
  "Do",
  "Don’t",
  "Done",
  "Enter {max} or less",
  "Enter {min} or more",
  "Enter a multiple of {step}",
  "Download CSV",
  "Enter a number",
  "Enter a web address, like https://example.com",
  "Enter a whole number",
  "Enter an email address, like name@example.com",
  "Enter the whole date",
  "Error",
  "Example {number}",
  "Expand",
  "Failed",
  "Failed. Last updated {age}",
  "Fewer {unit}",
  "{files} files",
  "Filters",
  "Find a project",
  "{name}, forecast",
  "Forecast",
  "From",
  "Good to know",
  "Needs you",
  "{count}h",
  "{name}, high",
  "High priority",
  "in {age}",
  "Increase {label}",
  "Jump to latest",
  "just now",
  "Level {level}",
  "Reached level {level}",
  "Light",
  "Live",
  "Loading page",
  "{name}, low",
  "Low priority",
  "{count}m",
  "Medium priority",
  "Menu",
  "Menu, {attention}",
  "Message actions",
  "{count}mo",
  "Mode",
  "Mono typeface",
  "More",
  "More {unit}",
  "More filters",
  "More ways to take this page",
  "Move",
  "Move {name}",
  "Newer",
  "Next",
  "Next month",
  "No data",
  "No lines changed",
  "More reactions",
  "No matches",
  "No matches for “{query}”",
  "No priority",
  "Not counted",
  "Not updated yet",
  "None",
  "Not yet",
  "Note",
  "Notifications",
  "{filled} of {goal}",
  "{value} of {max}",
  "{value} used",
  "{range} of {total}",
  "{summary}, of {total}",
  "Offline",
  "Older",
  "On this page",
  "Open",
  "Open sidebar",
  "Open {name}",
  "Open {name}, {count} more",
  "Open in ChatGPT",
  "Open in Claude",
  "Options",
  "{min} or more",
  "Out of date",
  "Pages",
  "Pause",
  "Pick a day",
  "Play",
  "Press F6 for {name}",
  "{name}, previous",
  "Previous",
  "Previous month",
  "Project",
  "Projects",
  "Range",
  "Refresh {source}",
  "Remove {name}",
  "Remove your reaction",
  "{removed} removed",
  "Rename…",
  "Replying to",
  "Required",
  "Reset zoom",
  "Retry",
  "Retry {source}",
  "{size} rows",
  "Rows on a page",
  "Run",
  "Running",
  "Running for {time}",
  "Saved",
  "Search",
  "Search {label}",
  "Search docs",
  "Search emoji",
  "Search rows",
  "Seek",
  "Select {label}",
  "Select all",
  "Series",
  "Show",
  "Site",
  "Skip to content",
  "{date}, so far",
  "Speed {value}×, change",
  "Step {number}",
  "Switch to dark mode",
  "Switch to light mode",
  "System",
  "Terminal",
  "Terminal height. Drag to change.",
  "the period before",
  "Theme",
  "Tick this to go on",
  "Times in {zone}",
  "Tip",
  "To",
  "To earn",
  "today",
  "This file is no longer available",
  "{from} to {to}",
  "Top level",
  "Total",
  "Try again",
  "Turn a quarter",
  "Turn back upright",
  "Type to search",
  "Unassigned",
  "Unread",
  "{count} new",
  "Up to {max}",
  "Updated {age}",
  "Updated {age}, out of date",
  "Urgent",
  "Use “{typed}”",
  "Use {count} characters or fewer",
  "Use {count} characters or more",
  "View as Markdown",
  "{count}w",
  "viewer",
  "Waiting",
  "Warning",
  "Width of {name}",
  "Workspaces",
  "{count}y",
  "Zoom",
] as const;

export type Word = (typeof WORDS)[number];
/** Translations by their English. One left out stays English. */
export type Words = Partial<Record<Word, string>>;

type Language = { locale: string; words: Words };
const ENGLISH: Language = { locale: "en-US", words: {} };

// Held once for the page, whichever entry asks: a server and the charts can each load a copy of this file.
const KEY = Symbol.for("interspan.language");
const held = globalThis as { [KEY]?: Language };
const language = () => held[KEY] ?? ENGLISH;

/**
 * The language Interspan's own words and dates are in, for the whole app. Call it once, in a file both the server and the
 * browser load, before anything renders. Numbers keep their form: 1.2K, $40.
 */
export function setLanguage(locale: string, words: Words) {
  held[KEY] = { locale, words };
}

/** The locale dates are written in. */
export const localeOf = () => language().locale;

/** One of Interspan's words in the app's language, with its {parts} filled in. */
export function say(word: Word, parts?: Record<string, string | number>): string {
  const said = language().words[word] ?? word;
  return parts ? said.replace(/\{(\w+)\}/g, (part, name: string) => String(parts[name] ?? part)) : said;
}

type Parts = Intl.DateTimeFormatOptions;
/** A day or an hour, never both in one: Safari joins the two with "at" where servers and other browsers write a comma. */
type SaidParts = (Pick<Parts, "weekday" | "month" | "day" | "year" | "timeZone"> & { hour?: never; timeZoneName?: never }) | (Pick<Parts, "hour" | "minute" | "timeZone" | "timeZoneName"> & { day?: never });

const formats = new Map<string, Intl.DateTimeFormat>();
/** "GMT+5:30": what a language calls a zone it has no short name for. */
const OFFSET = /(?:GMT|UTC)[+\-\u2212]\d[\d:]*/;
/** Each English knows the zones of its own part of the world: IST, CET and BST, AEDT, SGT, HKT. No two of these give one
 * zone two names, or two zones one: IST is India's here, and Ireland and Israel keep their offset. */
const ENGLISHES = ["en-GB", "en-IN", "en-AU", "en-SG", "en-HK"];
const zoneFormats = new Map<string, Intl.DateTimeFormat>();
const zoneIn = (locale: string, timeZone: string, at: Date | number) => {
  const key = `${locale} ${timeZone}`;
  const known = zoneFormats.get(key) ?? new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone, timeZoneName: "short" });
  zoneFormats.set(key, known);
  return known.formatToParts(at).find((part) => part.type === "timeZoneName")?.value ?? "";
};
/** What a time zone is called at a time: "PST", "PDT", "IST". Its offset, "GMT+9", where it has no short name in the app's language. */
export function zoneNameAt(timeZone: string, at: Date | number): string {
  const { locale } = language();
  const own = zoneIn(locale, timeZone, at);
  if (!OFFSET.test(own) || !/^en\b/.test(locale)) return own;
  // Some browsers call Dublin's winter GMT+0 where servers say GMT.
  if (/[+\-\u2212]0$/.test(own)) return "GMT";
  for (const english of ENGLISHES) {
    const name = zoneIn(english, timeZone, at);
    if (!OFFSET.test(name)) return name;
  }
  return own;
}

/** A date, or a time of day, in the app's language, the same from a server and in every browser. Each form is made once. */
export function sayDate(date: Date | number, options: SaidParts): string {
  const { locale } = language();
  const key = `${locale}${JSON.stringify(options)}`;
  const known = formats.get(key) ?? new Intl.DateTimeFormat(locale, options);
  formats.set(key, known);
  // Newer browsers put a narrow space before PM and older ones a plain one.
  const said = known.format(date).replace(/[\u202f\u00a0]/g, " ");
  return options.timeZoneName && options.timeZone ? said.replace(OFFSET, zoneNameAt(options.timeZone, date)) : said;
}

const zones = new Map<string, boolean>();
/** Whether this browser knows a time zone by its name ("UTC", "America/Los_Angeles"). */
export function isTimeZone(name: string): boolean {
  const known = zones.get(name);
  if (known !== undefined) return known;
  let is = true;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: name });
  } catch {
    is = false;
  }
  zones.set(name, is);
  return is;
}

/** Which day of its week a moment in UTC is, from Monday as 0. Every week starts on Monday: what draws or counts one asks here. */
export const weekdayOf = (at: number) => (new Date(at).getUTCDay() + 6) % 7;
/** The weekdays named beside their lines, from Monday: every other one, so the first and the last are. */
export const NAMED_DAYS = [0, 2, 4, 6];

/** Monday to Sunday. Jan 3, 2000 was a Monday. */
export const sayWeekdays = (form: "narrow" | "short" | "long") => [3, 4, 5, 6, 7, 8, 9].map((date) => sayDate(Date.UTC(2000, 0, date), { weekday: form, timeZone: "UTC" }));
