// Measures the built site in a browser and fails when a rendered value is not its token.
// It serves site/out itself. Run `npm run measure` after a build.
import { cutControls, measureCuts } from "./measure-cuts.mjs";
import { measureBehavior } from "./measure-behavior.mjs";
import { measureTargets } from "./measure-targets.mjs";
import { measureOverlays } from "./measure-overlays.mjs";
import { measureGlyphs } from "./measure-glyphs.mjs";
import { measureRows } from "./measure-rows.mjs";
import { measureSurfaces } from "./measure-surfaces.mjs";
import { measureLetters } from "./measure-letters.mjs";
import { measureLines } from "./measure-lines.mjs";
import { createServer } from "node:http";
import { execSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import * as t from "../packages/pages/src/tokens.ts";

// Playwright comes from the project when installed there, otherwise from the machine.
const require = createRequire(import.meta.url);
const load = () => {
  try {
    return require("playwright");
  } catch {
    return require(join(execSync("npm root -g").toString().trim(), "playwright"));
  }
};
const { chromium } = load();

const out = new URL("../site/out", import.meta.url).pathname;
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".jpg": "image/jpeg" };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(out, path.endsWith("/") ? path + "index.html" : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, done));
const base = `http://localhost:${server.address().port}`;

const blockNames = ["dashboard", "review", "settings", "sign-in", "verify", "pricing", "article", "assistant", "changelog", "reference"];
const blockViews = blockNames.map((n) => `/blocks/${n}/view/`);
const pages = ["/", "/blocks/", "/create/", ...["app", "account", "marketing", "content", ...blockNames].map((n) => `/blocks/${n}/`), "/skills/", ...["typography", "emphasis", "motion", "interaction", "stability"].map((n) => `/skills/${n}/`), "/pages/", ...["install", "color", "type", "space", "layout", "motion", "mode", "agent-workspace", "chat-workspace", "message-run", "message-media", "work-board", "month-calendar", "year-calendar", "org-chart", "bracket", "country-flag", "chat-reference", "accordion", "button", "callout", "code", "contents", "dialog", "field", "figure", "figures", "link", "list", "page", "page-actions", "prose", "quote", "rows", "sidenote", "table", "tabs", "tooltip", "tiles", "steps", "code-group", "select", "picker", "filters", "toolbar", "checkbox", "radio-group", "segmented", "slider", "switch", "pager", "breadcrumb", "clauses", "compare", "scroll-area", "call-to-action", "link-card", "link-row", "menu", "context-menu", "popover", "toast", "split-button", "badge", "heading", "video", "award", "profile-banner", "profile-card", "profile-header", "recap", "diff-block"].map((n) => `/pages/${n}/`)];
const fails = [];
let checks = 0;
const eq = (what, got, want, tol = 0.51) => {
  checks++;
  if (Math.abs(got - want) > tol) fails.push(`${what}: ${got} (want ${want})`);
};

// What a token is at a window width: the unit follows the window on a desktop and is fixed under it.
// The docs pages are fixed: the unit is 8 on every screen. Only a fluid Page (the lab demo) grows with the window.
const fluidUnitAt = (w) => (w >= t.breakpoint.desktop ? Math.min(t.unit.max, Math.max(t.unit.min, (w * t.unit.vw) / 100)) : t.unit.touch);
const unitAt = (w) => (w >= t.breakpoint.desktop ? t.unit.value : t.unit.touch);
const fontAt = (name, w) => {
  const f = t.font[name];
  // An app or docs page on a desktop: the larger of desktop and touch, so it never reads smaller than a phone.
  // On a phone body and reading take the input's size.
  return w >= t.breakpoint.desktop ? Math.max(f.touch, f.desktop[0]) : w < t.breakpoint.phone && "phone" in f ? f.phone : f.touch;
};
const spaceAt = (n, w) => (n / t.unit.value) * unitAt(w);
const controlAt = (k, w) => {
  const c = t.control[k];
  const label = fontAt(c.font, w);
  return c.tap
    ? { height: t.size.target.value - 2 * Math.floor((t.size.target.value - spaceAt(c.height, w)) / 2), padding: spaceAt(c.padding, w), font: label }
    : { height: Math.max(c.height, spaceAt(40, w)), padding: spaceAt(c.padding, w), font: label };
};

const b = await chromium.launch();
for (const width of [1920, 1440, 1100, 768, 390, 320]) {
  const ctx = await b.newContext({ viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  const mode = width >= t.breakpoint.desktop ? "desktop" : width >= t.breakpoint.phone ? "tablet" : "phone";
  for (const path of pages) {
    await p.goto(base + path);
    await p.evaluate(() => document.fonts.ready);
    const at = `${width} ${path}`;
    const m = await p.evaluate(() => {
      const r = (el) => el.getBoundingClientRect();
      const cs = (el, pseudo) => getComputedStyle(el, pseudo);
      const main = document.querySelector(".interspan-page-main");
      const h1 = document.querySelector("h1");
      // A title with actions beside it (Heading) names its line; any other title is followed by it.
      const said = document.querySelector("main .interspan-heading:has(h1) > .interspan-heading-description");
      const lead = said ?? h1.nextElementSibling;
      const rail = document.querySelector(".interspan-page-rail");
      const wide = main.hasAttribute("data-wide");
      const h2 = document.querySelector("section > h2");
      const header = document.querySelector(".interspan-header");
      const name = document.querySelector(".interspan-header-home .interspan-text");
      return {
        wide,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        // What sticks out past the window, with no box between it and the page that clips it: named when overflow is off.
        past: [...document.querySelectorAll("body *")]
          .filter((el) => {
            if (r(el).right <= document.documentElement.clientWidth + 0.5 || !el.getClientRects().length) return false;
            for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (cs(a).overflowX !== "visible") return false;
            return true;
          })
          .slice(0, 3)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} right ${Math.round(r(el).right)}`),
        mainLeft: r(main).left, mainRight: Math.max(r(main).right, rail ? r(rail).right : 0), sideRight: (() => { const n = document.querySelector(".interspan-page-side nav"); return n ? r(n).right : 0; })(), bar: r(document.querySelector(".interspan-header")).height,
        h1: { size: parseFloat(cs(h1).fontSize), weight: +cs(h1).fontWeight, bottom: r(h1).bottom },
        leadTop: r(lead).top, leadSize: parseFloat(cs(lead).fontSize), leadFont: said ? "body" : "lead",
        ...(h2 ? {
          h2Size: parseFloat(cs(h2).fontSize), h2Top: r(h2).top, h2NextTop: r(h2.nextElementSibling.matches('.interspan-table-wrap') ? h2.nextElementSibling.firstElementChild : h2.nextElementSibling).top, h2Bottom: r(h2).bottom,
          sectionGap: r(h2.parentElement).top - r(h2.parentElement.previousElementSibling).bottom,
        } : {}),
        headerTop: r(header).top, headerBottom: r(header).bottom, nameTop: r(name).top, nameBottom: r(name).bottom,
        buttons: [...document.querySelectorAll(".interspan-button:not([data-full-width])")].filter((el) => el.checkVisibility()).map((el) => ({
          coarse: matchMedia("(pointer: coarse)").matches,
          compactAction: el.matches('.interspan-message-run-item[data-floating-actions] > .interspan-message-run-actions .interspan-button[data-size="small"][data-icon-only]') && matchMedia("(hover: hover) and (pointer: fine)").matches,
          size: el.closest(".interspan-controls, .interspan-toolbar-row")?.dataset.size ?? el.dataset.size, inControls: !!el.closest(".interspan-controls, .interspan-toolbar-row"), h: r(el).height, w: r(el).width, square: el.classList.contains("interspan-split-opener") || el.hasAttribute("data-icon-only"), pad: parseFloat(cs(el).paddingLeft), padR: parseFloat(cs(el).paddingRight),
          inRow: !!el.closest(".interspan-table tbody"), font: parseFloat(cs(el).fontSize), weight: +cs(el).fontWeight, choice: el.matches('.interspan-picker[data-variant="plain"]:not([data-icon-only])'), radius: parseFloat(cs(el).borderRadius), round: !!el.closest('[data-shape="round"]'),
          tap: el.dataset.size === "small" ? r(el).height - parseFloat(cs(el, "::after").top) - parseFloat(cs(el, "::after").bottom) : r(el).height,
        })),
        inputs: [...document.querySelectorAll(".interspan-field input")].filter((el) => el.offsetParent).map((el) => {
          // In an app or screen page a field or group given no size is small, and a finger's height on a phone.
          const holder = el.closest(".interspan-controls, .interspan-toolbar-row") ?? el.closest(".interspan-sized") ?? el.closest(".interspan-field");
          const appDefault = holder.hasAttribute("data-size-default") && !!el.closest('.interspan-page:is([data-layout="app"], [data-layout="screen"])');
          return { size: appDefault ? "small" : holder.dataset.size ?? "large", phoneRow: !!el.closest(".interspan-sized") || appDefault, height: r(el).height };
        }),
        tabs: [...document.querySelectorAll(".interspan-tab")].filter((el) => el.getClientRects().length).map((el) => r(el).height),
        rules: [...document.querySelectorAll(".interspan-table tbody td")].slice(0, 6).map((el) => {
          // The line over the first row is the column names' own.
          const names = el.parentElement.matches(":first-child") ? el.closest("table").tHead?.rows[0]?.cells[0] : undefined;
          return parseFloat(cs(el).borderTopWidth) || parseFloat(cs(el.parentElement).borderTopWidth) || (names ? parseFloat(cs(names).borderBottomWidth) : 0);
        }),
      };
    });
    eq(`${at} sideways overflow${m.overflow ? ` (${m.past.join(", ") || "nothing named"})` : ""}`, m.overflow, 0);
    const L = mode === "desktop" ? Object.fromEntries(Object.entries(t.layout.desktop).map(([k, v]) => [k, spaceAt(v, width)])) : t.layout[mode];
    eq(`${at} bar height`, m.bar, spaceAt(t.size.header.value, width));
    if (m.wide) {
      eq(`${at} page starts on the margin`, m.mainLeft, L.margin);
      eq(`${at} page ends on the margin`, width - m.mainRight, L.margin);
    } else if (mode === "desktop") {
      // The page, at most 1040, stands in the middle of the window; with no room for that it starts one margin after the side
      // and runs to the window's margin, with no gap for an empty column.
      const docWidth = Math.min(spaceAt(104, width) * 10, width - m.sideRight - L.margin * 2);
      eq(`${at} document width`, m.mainRight - m.mainLeft, docWidth, 1);
      eq(`${at} document centered or one margin after the side`, m.mainLeft, Math.max(m.sideRight + L.margin, (width - docWidth) / 2), 1);
    } else {
      eq(`${at} margin`, m.mainLeft, L.margin);
    }
    // A tool page (Create) names itself in its bar of settings, so its canvas starts in the first screen: no display head or lead.
    if (path !== "/create/") {
      eq(`${at} head size`, m.h1.size, fontAt("display", width));
      eq(`${at} head weight`, m.h1.weight, t.font.display.weight, 0);
      eq(`${at} lead size`, m.leadSize, fontAt(m.leadFont, width));
      eq(`${at} head to lead`, m.leadTop - m.h1.bottom, spaceAt(24, width));
    }
    if (m.h2Size) eq(`${at} section heading size`, m.h2Size, fontAt("heading", width));
    if (!m.wide && m.h2Size) eq(`${at} section gap`, m.sectionGap, spaceAt(64, width));
    if (m.h2Size) eq(`${at} heading to content`, m.h2NextTop - m.h2Bottom, spaceAt(24, width));
    eq(`${at} name centered in the header`, (m.headerTop + m.headerBottom) / 2 - (m.nameTop + m.nameBottom) / 2, 0);
    for (const [i, bn] of m.buttons.entries()) {
      // In a Controls row the row's size wins; on a phone the row is large, its words the phone's input size like the fields'.
      const phoneRow = bn.inControls && width < t.breakpoint.phone;
      const c = phoneRow ? { ...controlAt("large", width), font: t.size["input-phone"].value } : controlAt(bn.size, width);
      // Only fine pointers use the compact icon row. Touch controls keep the full target.
      const height = bn.compactAction || (bn.inRow && bn.square) ? spaceAt(24, width) : c.height;
      eq(`${at} button ${i} ${bn.size} height`, bn.h, height, 0.05);
      // An arrow-only opener or a mark alone is square; every button with words has the size's padding.
      if (bn.square) eq(`${at} button ${i} square`, bn.w, bn.h, 0.05);
      else {
        eq(`${at} button ${i} padding`, bn.pad, c.padding, 0.05);
        eq(`${at} button ${i} padding right`, bn.padR, c.padding, 0.05);
      }
      // A button in a table's row reads at the row's size on a phone.
      eq(`${at} button ${i} label size`, bn.font, bn.inRow && width < t.breakpoint.phone ? t.font.body.phone : c.font, 0.05);
      // A plain picker is a value in a row or a line of words, so it takes their weight.
      eq(`${at} button ${i} weight`, bn.weight, bn.choice ? 400 : 500, 0);
      // Square unless the page chose round (data-shape="round"), where a control takes the round control corner.
      eq(`${at} button ${i} corner`, bn.radius, bn.round ? t.shape.control.value : 0, 0);
      eq(`${at} button ${i} pointer target`, bn.tap, bn.coarse ? Math.max(t.size.target.value, height) : height, 0.05);
    }
    for (const i of m.inputs) eq(`${at} ${i.size} input height`, i.height, controlAt(i.phoneRow && width < t.breakpoint.phone ? "large" : i.size, width).height, 0.05);
    for (const h of m.tabs) eq(`${at} tab height`, h, t.size.target.value, 0.01);
    for (const w of m.rules) eq(`${at} rule weight`, w, t.size.line.value, 0.01);
  }
  await ctx.close();
}
// Links: none points at "#", and every link to a place on a docs page (outside a specimen's stage) finds it.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  for (const path of [...pages, ...["line-chart", "area-chart", "bar-chart", "heatmap", "presence-map", "radar-chart", "sparkline", "stat", "meter", "progress"].map((n) => `/pages/${n}/`), "/demos/lab/", "/demos/docs/", "/demos/release/", ...blockViews]) {
    await p.goto(base + path);
    const demo = path.startsWith("/demos/") || blockViews.includes(path);
    const bad = await p.evaluate((demo) =>
      [...document.querySelectorAll("a[href]")]
        .filter((a) => {
          const href = a.getAttribute("href");
          if (href === "#") return true;
          // A demo is a made-up site: a link to a part it leaves out is held in place there.
          if (demo || !href.startsWith("#") || a.closest(".example-stage, .stage, .index-preview")) return false;
          return !document.getElementById(decodeURIComponent(href.slice(1)));
        })
        .map((a) => `${a.getAttribute("href")} (${a.textContent.trim().slice(0, 30)})`),
      demo,
    );
    checks++;
    if (bad.length) fails.push(`${path} links that go nowhere: ${bad.join(", ")}`);
  }
  // The side nav never moves: at the top, after the first scroll, in the middle and at the very end its top is the same.
  // It scrolls in its own column, and the current page is in view on arrival.
  for (const height of [900, 700]) {
    await p.setViewportSize({ width: 1440, height });
    await p.goto(base + "/pages/tooltip/");
    // Server HTML has no scroll position. Wait for the side rail to mount,
    // then measure the actual selected row without scrolling it into view.
    await p.locator(".interspan-page-side[data-scrolls]").waitFor({ timeout: 5000 });
    const side = () => p.evaluate(() => {
      const nav = document.querySelector(".interspan-page-side");
      const here = nav.querySelector('[aria-current="page"]').getBoundingClientRect();
      const box = nav.getBoundingClientRect();
      return { top: box.top, inView: here.top >= box.top && here.bottom <= box.bottom };
    });
    const arrival = await side();
    checks++;
    if (!arrival.inView) fails.push(`${height} side nav: the current page is out of view on arrival`);
    for (const y of [20, 40, 400, "end"]) {
      await p.evaluate((y) => scrollTo(0, y === "end" ? document.documentElement.scrollHeight : y), y);
      const now = await side();
      checks++;
      if (Math.abs(now.top - arrival.top) > 0.5) fails.push(`${height} side nav moved at scroll ${y}: ${arrival.top} to ${now.top}`);
    }
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  // A bracket button opens its brand marks under a pointer, inside its own padding: it never changes size, so nothing beside it moves.
  await p.goto(base + "/pages/button/");
  const bracket = p.locator('.example-stage .interspan-button[data-variant="bracket"]').first();
  const box = async () => bracket.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const marks = [...el.querySelectorAll(".interspan-button-mark")].map((m) => getComputedStyle(m, "::before").content);
    return { width: r.width, height: r.height, marks: marks.join(" "), open: [...el.querySelectorAll(".interspan-button-mark")].map((m) => Number(getComputedStyle(m).opacity)) };
  });
  const rest = await box();
  await bracket.hover();
  await p.waitForTimeout(400);
  const hover = await box();
  checks += 3;
  if (rest.open.some((o) => o > 0)) fails.push(`bracket button shows its marks at rest: ${rest.open.join(", ")}`);
  if (hover.open.some((o) => o < 1)) fails.push(`bracket button does not show its marks under a pointer: ${hover.open.join(", ")}`);
  if (Math.abs(hover.width - rest.width) > 0.5 || Math.abs(hover.height - rest.height) > 0.5) fails.push(`bracket button changes size under a pointer: ${rest.width}x${rest.height} to ${hover.width}x${hover.height}`);
  if (hover.marks !== '"[" "]"') fails.push(`bracket button marks are not the brackets: ${hover.marks}`);
  // Pickers in one toolbar share a height (a small button's) and a text size, and every picker draws the same arrow.
  await p.goto(base + "/pages/picker/");
  const bar = await p.evaluate(() => {
    const row = document.querySelector(".example-stage .interspan-picker")?.parentElement;
    if (!row) return null;
    const probe = document.createElement("div");
    probe.style.height = "var(--interspan-control-small-height)";
    probe.style.font = "var(--interspan-font-label)";
    row.append(probe);
    const small = probe.getBoundingClientRect().height;
    probe.remove();
    const items = [...row.children].map((el) => ({ h: el.getBoundingClientRect().height, f: getComputedStyle(el).fontSize })).concat({ h: small, f: getComputedStyle(row.firstElementChild).fontSize });
    const arrows = [...row.querySelectorAll(".interspan-picker-arrow")].map((a) => a.getBoundingClientRect().width + "x" + a.getBoundingClientRect().height);
    return { items, arrows };
  });
  checks += 3;
  if (!bar) fails.push("picker toolbar example missing");
  else {
    if (new Set(bar.items.map((i) => i.h)).size !== 1) fails.push(`toolbar heights differ: ${bar.items.map((i) => i.h).join(", ")}`);
    if (new Set(bar.items.map((i) => i.f)).size !== 1) fails.push(`toolbar text sizes differ: ${bar.items.map((i) => i.f).join(", ")}`);
    if (new Set(bar.arrows).size !== 1) fails.push(`picker arrows differ: ${bar.arrows.join(", ")}`);
  }
  // Opening a picker moves nothing on the page, and its list opens under it, inside the window.
  const trigger = p.locator(".example-stage .interspan-picker").nth(2);
  const scrollBefore = await p.evaluate(() => scrollY);
  const triggerBox = await trigger.boundingBox();
  await trigger.click();
  await p.waitForTimeout(300);
  const opened = await p.evaluate(() => {
    const panel = document.querySelector(".interspan-picker-panel");
    if (!panel) return null;
    const r = panel.getBoundingClientRect();
    return { top: r.top, left: r.left, right: r.right, scroll: scrollY, options: panel.querySelectorAll('[role="option"]').length };
  });
  const triggerAfter = await trigger.boundingBox();
  checks += 3;
  if (!opened) fails.push("picker list did not open");
  else {
    if (opened.scroll !== scrollBefore || Math.abs(triggerAfter.x - triggerBox.x) > 0.5) fails.push("opening a picker moved the page");
    if (Math.abs(opened.left - triggerBox.x) > 0.5 || opened.top < triggerBox.y + triggerBox.height) fails.push(`picker list not under its picker: ${opened.left},${opened.top}`);
    if (opened.options !== 3) fails.push(`picker list shows ${opened.options} options, not 3`);
  }
  await p.keyboard.press("Escape");
  await ctx.close();
}
// A fluid Page grows with the window on a desktop, as the lab does; a docs page keeps every size at every width.
{
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  for (const width of [1100, 1440, 1920, 2560]) {
    await p.setViewportSize({ width, height: 900 });
    await p.goto(base + "/demos/lab/");
    const lab = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".interspan-page .interspan-text[data-size=\"body\"]")).fontSize));
    await p.goto(base + "/pages/button/");
    const docs = await p.evaluate(() => ({ body: parseFloat(getComputedStyle(document.querySelector(".interspan-page-main .interspan-text[data-size=\"body\"]")).fontSize), header: document.querySelector(".interspan-header").getBoundingClientRect().height }));
    const u = fluidUnitAt(width);
    eq(`lab ${width} body grows with the window`, lab, Math.max(t.font.body.floor, (t.font.body.desktop[0] / t.unit.value) * u), 0.05);
    eq(`docs ${width} body stays`, docs.body, fontAt("body", width), 0.05);
    eq(`docs ${width} header stays`, docs.header, t.size.header.value, 0.05);
  }
  await ctx.close();
}
// Between the phone and the desktop: the header's row never runs past the window (it takes its phone form when it does not
// fit), the page never scrolls sideways, and in a nav a line with a method keeps the list's pitch.
{
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  for (const width of [1280, 1024, 860, 760, 700, 640]) {
    await p.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/pages/install/", "/blocks/reference/view/"]) {
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(100);
      const m = await p.evaluate(() => {
        const header = document.querySelector(".interspan-header");
        const parts = header ? [...header.querySelectorAll("*")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width) : [];
        return { sideways: document.documentElement.scrollWidth - innerWidth, past: Math.max(0, ...parts.map((e) => e.getBoundingClientRect().right - innerWidth)) };
      });
      if (m.sideways > 0.5) fails.push(`${width} ${path}: scrolls sideways by ${m.sideways}`);
      if (m.past > 16.5) fails.push(`${width} ${path}: header runs ${m.past.toFixed(1)} past the window`);
    }
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(base + "/blocks/reference/view/");
  const pitch = await p.evaluate(() =>
    [...document.querySelectorAll(".interspan-nav ul")].flatMap((ul) => {
      const as = [...ul.querySelectorAll(":scope > li > a")].filter((a) => a.checkVisibility());
      return as.slice(1).map((a, i) => ({ method: a.hasAttribute("data-method") || as[i].hasAttribute("data-method"), step: a.getBoundingClientRect().top - as[i].getBoundingClientRect().bottom }));
    }),
  );
  const plain = pitch.find((x) => !x.method)?.step;
  for (const x of pitch) if (x.method && plain !== undefined && Math.abs(x.step - plain) > 0.5) { fails.push(`nav: a line with a method steps ${x.step.toFixed(1)}, a plain one ${plain.toFixed(1)}`); break; }
  await ctx.close();
}
// Detection: on every docs page, at a desktop and a phone width, nothing a person would call sloppy.
// The page never scrolls sideways or past its own end; no part of an example leaves its frame; nothing uses a browser's
// own control; one-line parts stay on one line; text and controls are never cut; tables of the same columns line up on a desktop;
// and below a line of text there is clear room before the next line, measured from its descenders to the next capitals.
{
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await p.setViewportSize({ width, height });
    for (const path of [...pages, "/pages/changelog/", ...["line-chart", "area-chart", "bar-chart", "heatmap", "presence-map", "radar-chart", "sparkline", "stat", "meter", "progress"].map((n) => `/pages/${n}/`), ...blockViews]) {
      await p.goto(base + path);
      // On slow CPUs fonts can settle before React mounts the scrollbar.
      // Wait for the measurement hook to attach, independently of whether
      // the code fits. The overflow assertions below still test its result.
      await p.waitForFunction(() =>
        [...document.querySelectorAll(".interspan-code-block pre + .interspan-scroll-thumb")]
          .every(bar => bar.style.getPropertyValue("animation-timeline") !== ""),
        undefined, { timeout: 5000 });
      // Parts measure themselves once the fonts are in; read the page after that.
      await p.evaluate(() => document.fonts.ready.then(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))));
      // A scrolling box takes its data-fits a moment later (scroll-state.ts). Give each that hides nothing time to take it; one that
      // never does is still found below.
      await p.waitForFunction(() => [...document.querySelectorAll('[data-axis="x"]')].every((e) => {
        const past = e.scrollWidth - e.clientWidth, cs = getComputedStyle(e);
        return past <= 0.5 || past - parseFloat(cs.paddingInlineEnd) > 2 || !/(auto|scroll)/.test(cs.overflowX);
      }), undefined, { timeout: 3000 }).catch(() => {});
      const found = await p.evaluate((desktop) => {
        const out = [];
        const shown = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length > 0;
        const name = (e) => `${e.tagName.toLowerCase()}${e.classList[0] ? "." + e.classList[0] : ""} "${(e.textContent || "").trim().slice(0, 24)}"`;
        const root = document.documentElement;
        if (root.scrollWidth > innerWidth + 0.5) out.push(`scrolls sideways by ${root.scrollWidth - innerWidth}`);
        // The wheel always reaches the page: a box that cannot scroll up and down never holds an up-and-down wheel.
        for (const e of document.querySelectorAll("body *")) {
          const cs = getComputedStyle(e);
          if (cs.overscrollBehaviorY === "auto" || e.closest("dialog, .interspan-menu, .interspan-command")) continue;
          const scrollsY = /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 0.5;
          const scrolls = /(auto|scroll|hidden)/.test(cs.overflowX + cs.overflowY);
          if (scrolls && !scrollsY) out.push(`${name(e)} holds the wheel with nothing to scroll up and down`);
        }
        // Nothing scrolls by a hair: a box either fits, or hides enough to be worth scrolling to.
        for (const e of document.querySelectorAll("body *")) {
          const cs = getComputedStyle(e);
          if (!shown(e) || e.closest(".wall-act:not([data-open])")) continue;
          for (const [axis, past, pad] of [["sideways", e.scrollWidth - e.clientWidth, parseFloat(cs.paddingInlineEnd)], ["up and down", e.scrollHeight - e.clientHeight, parseFloat(cs.paddingBlockEnd)]]) {
            const scrolls = /(auto|scroll)/.test(axis === "sideways" ? cs.overflowX : cs.overflowY);
            if (scrolls && past > 0.5 && past - pad <= 2) out.push(`${name(e)} scrolls ${axis} by a hair (${past})`);
          }
        }
        // One mode on screen, the visitor's: nothing on our pages sets the other mode for itself.
        const pageMode = root.dataset.mode === "dark" ? "dark" : "light";
        for (const e of document.querySelectorAll("body [data-mode]")) if (e.dataset.mode !== pageMode && shown(e)) out.push(`${name(e)} shows ${e.dataset.mode} on a ${pageMode} page`);
        // The bracket button is the page's one action: at most one on a page, outside the examples.
        const brackets = [...document.querySelectorAll('.interspan-button[data-variant="bracket"]')].filter((b) => !b.closest(".example-stage, .interspan-menu"));
        if (brackets.length > 1) out.push(`${brackets.length} bracket buttons on one page`);
        // One place for each destination: no two visible links to the same page, but for the logo and the current page.
        const seen = new Map();
        for (const a of document.querySelectorAll("a[href]")) {
          if (a.closest(".example-stage, .interspan-menu, .interspan-header-home, .interspan-page-side, .interspan-contents, main") || a.getAttribute("aria-current")) continue;
          const r = a.getBoundingClientRect();
          if (!r.width || getComputedStyle(a).visibility === "hidden") continue;
          if (a.getAttribute("href").includes("#")) continue;
          const key = new URL(a.href).href;
          if (seen.has(key)) out.push(`two links to ${key}`);
          seen.set(key, true);
        }
        // A footer stands at the window's foot or below it, never stranded halfway up a short page.
        const foot = document.querySelector(".interspan-page-foot");
        if (foot && root.scrollHeight <= innerHeight + 1 && foot.getBoundingClientRect().bottom < innerHeight - 0.5) out.push(`footer stranded ${(innerHeight - foot.getBoundingClientRect().bottom).toFixed(1)} above the window's foot`);
        if (root.scrollHeight - root.getBoundingClientRect().height > 1) out.push(`scrolls ${(root.scrollHeight - root.getBoundingClientRect().height).toFixed(1)} past its end`);
        for (const stage of document.querySelectorAll(".example-stage")) {
          const box = stage.getBoundingClientRect();
          const off = [...stage.querySelectorAll("*")].find((e) => {
            if (!shown(e) || e.closest("[popover], dialog, .interspan-visually-hidden, .interspan-scroll, .interspan-tabs-list, .interspan-chart-scroller > *, .interspan-attachments > *")) return false;
            // Words cut with an ellipsis measure their whole length: the box that cuts them is the one to judge.
            if (getComputedStyle(e.parentElement).textOverflow === "ellipsis") return false;
            const r = e.getBoundingClientRect();
            return r.width > 0 && (r.left < box.left - 0.5 || r.right > box.right + 0.5);
          });
          if (off) out.push(`outside its example frame: ${name(off)}`);
        }
        for (const e of document.querySelectorAll("input[type=date], input[type=time], input[type=datetime-local], input[type=month], input[type=week], input[type=color], input[type=range], select"))
          if (shown(e) && getComputedStyle(e).opacity !== "0" && (!(e.tagName === "SELECT" || e.type === "range") || !["none", "base-select"].includes(getComputedStyle(e).appearance))) out.push(`browser control: ${e.tagName.toLowerCase()} ${e.type}`);
        const lines = (e) => {
          const ys = [];
          const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            if (!n.textContent.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const r of range.getClientRects()) if (r.width > 1) ys.push(r);
          }
          return ys;
        };
        for (const e of document.querySelectorAll(".interspan-button, [role=tab], .interspan-picker, th, kbd, .interspan-rows-lead, .interspan-rows-trail, .interspan-breadcrumb a, .interspan-header a")) {
          if (!shown(e)) continue;
          const mids = lines(e).map((r) => r.top + r.height / 2).sort((a, z) => a - z);
          const fs = parseFloat(getComputedStyle(e).fontSize);
          if (mids.some((y, i) => i && y - mids[i - 1] > fs * 0.8)) out.push(`wraps: ${name(e)}`);
        }
        for (const e of document.querySelectorAll("body *")) {
          if (!shown(e) || e.closest("pre, .interspan-scroll")) continue;
          const o = getComputedStyle(e).overflowX;
          // An ellipsis is a cut the design asks for: the line says it goes on.
          // In a seventh of a phone dots would take one of seven letters, so a title in a month just ends with its day.
          if ((o === "hidden" || o === "clip") && !e.matches('.interspan-visually-hidden, .interspan-month-week[data-words="1"] .interspan-month-title') && getComputedStyle(e).textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 1 && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) out.push(`text cut: ${name(e)}`);
        }
        if (desktop) {
          for (const sec of document.querySelectorAll("section, main")) {
            const by = {};
            for (const t of sec.querySelectorAll("table")) {
              if (!shown(t) || t.closest(".example-stage, .index-preview, .wall") || t.closest("section, main") !== sec) continue;
              const cells = [...(t.rows[0]?.cells ?? [])];
              if (cells.length > 1) (by[cells.length] ??= []).push(cells.map((c) => Math.round(c.getBoundingClientRect().left)).join("/"));
            }
            for (const [n, list] of Object.entries(by)) if (new Set(list).size > 1) out.push(`tables of ${n} columns do not line up: ${list.join(" | ")}`);
          }
        }
        // Clear room under text: from the descenders of a line to the capitals of the next text below it in the same column.
        const texts = [...document.querySelectorAll("body *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && shown(e) && !e.closest("pre, code, table, svg, .interspan-header, .interspan-visually-hidden, [role=tooltip], [popover]"));
        for (const e of texts) {
          let n = e;
          let next = null;
          while (n && n !== document.body && !next) {
            let s = n.nextElementSibling;
            while (s && !s.textContent.trim()) s = s.nextElementSibling;
            if (s) next = s;
            else n = n.parentElement;
          }
          if (!next) continue;
          const below = [next, ...next.querySelectorAll("*")].find((x) => texts.includes(x));
          if (!below) continue;
          const a = lines(e).at(-1);
          const c = lines(below)[0];
          if (!a || !c || c.top < a.bottom - 1 || c.left > a.right || c.right < a.left) continue;
          const clear = c.top + 0.24 * parseFloat(getComputedStyle(below).fontSize) - a.bottom;
          // An app page's title and its line read as one unit, 12 from baseline to capitals: only the title's descenders need
          // their 4 clear there.
          const isTitleLine = e.matches(".interspan-heading-title") && below.matches(".interspan-heading-description") && !!e.closest('.interspan-page:is([data-layout="app"], [data-layout="screen"], [data-layout="door"])');
          if (clear < (isTitleLine ? 4 : Math.max(4, 0.3 * Math.max(parseFloat(getComputedStyle(e).fontSize), parseFloat(getComputedStyle(below).fontSize))))) out.push(`${clear.toFixed(1)} clear under ${name(e)} to ${name(below)}`);
        }
        return [...new Set(out)];
      }, width >= 1100);
      found.push(...(await p.evaluate(cutControls)));
      checks++;
      if (found.length) fails.push(`${width} ${path}: ${found.join("; ")}`);
    }
  }
  await ctx.close();
}
// States paint: a button that opens something looks open while it is, in light and dark, and returns to rest when closed.
// A declared state that paints nothing (a rule another rule outranks) fails here, in a real render.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const look = (el) =>
    el.evaluate((e) => {
      const c = getComputedStyle(e);
      const arrow = e.querySelector(".interspan-picker-arrow");
      return [c.backgroundColor, c.color, c.borderColor, c.outlineColor, getComputedStyle(e, "::after").rotate, arrow ? getComputedStyle(arrow).rotate : ""].join(" | ");
    });
  for (const mode of ["light", "dark"]) {
    for (const path of ["/pages/picker/", "/pages/menu/", "/pages/split-button/", "/pages/field/"]) {
      await p.goto(base + path);
      await p.evaluate((m) => document.documentElement.setAttribute("data-mode", m), mode);
      const openers = p.locator('.example-stage button[aria-haspopup]:not(:disabled), .example-stage button.interspan-field-date');
      const count = await openers.count();
      for (let i = 0; i < count; i++) {
        const o = openers.nth(i);
        if (!(await o.isVisible())) continue;
        await o.scrollIntoViewIfNeeded();
        await p.mouse.move(0, 0);
        await p.waitForTimeout(220);
        const rest = await look(o);
        await o.click();
        await p.mouse.move(0, 0);
        await p.waitForTimeout(220);
        const open = await look(o);
        checks++;
        if (open === rest) fails.push(`${mode} ${path} opener ${i}: looks the same open as closed (${rest})`);
        await p.keyboard.press("Escape");
        await p.mouse.move(0, 0);
        // Focus comes back to the opener with its ring; the ring is focus, not open, so it is left out of the comparison.
        await o.evaluate((e) => e.blur());
        await p.waitForTimeout(220);
        checks++;
        if ((await look(o)) !== rest) fails.push(`${mode} ${path} opener ${i}: still looks open after Escape`);
      }
    }
  }
  await ctx.close();
}
// Proximity: a label stands 12 (--interspan-gap-label) over what it names and a note 8 (--interspan-gap-item) under its
// box, measured between what is seen; a list's lines stand 8 apart, closer than its label; and on every block, the gaps
// inside a part are smaller than the gap around it. proximity.js reads the page.
{
  const ink = await readFile(new URL("./proximity.js", import.meta.url), "utf8");
  // Each part's first gaps, label to thing to note: [page, part, how many gaps from its start].
  const labels = [
    ["/pages/field/", ".interspan-field", 2],
    ["/pages/select/", ".interspan-select", 2],
    ["/pages/slider/", ".interspan-slider", 1],
    ["/pages/stepper/", ".interspan-stepper", 1],
    ["/pages/one-time-code/", ".interspan-one-time-code", 2],
    ["/pages/radio-group/", ".interspan-choice", 1],
    ["/pages/meter/", ".interspan-meter", 1],
    ["/pages/progress/", ".interspan-progress", 2],
    ["/blocks/settings/view/", ".interspan-segmented-field", 1],
  ];
  // What is not a part of a page: a table's head and body, a chart's marks, code. A Form's buttons stand 40 under its
  // fields by rule, further than a door's title stands from them.
  const skip = "pre, svg, table, .interspan-code, .interspan-code-block, .interspan-chart, .interspan-visually-hidden, .interspan-form";
  const blocks = ["admin", "api-keys", "article", "assistant", "changelog", "dashboard", "plans", "pricing", "project", "reference", "review", "runs", "settings", "sign-in", "verify"];
  for (const width of [1440, 390]) {
    const ctx = await b.newContext({ viewport: { width, height: 900 } });
    await ctx.addInitScript(ink);
    const p = await ctx.newPage();
    for (const [path, sel, n] of width === 1440 ? labels : []) {
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
      const found = await p.evaluate(([sel, n]) => {
        const { ink, gap } = window.__proximity;
        return [...document.querySelectorAll(sel)].filter((el) => !el.closest(".interspan-code")).flatMap((el) => {
          // A mark laid over the box (a search's magnifier) shares the box's place: it is part of the box, not under it.
          const kids = [...el.children].filter((c) => ink(c) && !c.matches(".interspan-field-icon"));
          const note = ".interspan-field-hint, .interspan-field-error, .interspan-one-time-code-error";
          return kids.slice(1, n + 1).map((c, i) => [(el.innerText || "").trim().split("\n")[0], Math.round(gap(kids[i], c) * 10) / 10, c.matches(note) ? 8 : 12]);
        });
      }, [sel, n]);
      for (const [what, g, want] of found) {
        checks++;
        if (Math.abs(g - want) > 1) fails.push(`${path} ${sel} “${what}”: a label or note stands ${g} off (want ${want})`);
      }
    }
    // A list's marks stand 8 apart: closer than its label stands over them (12), and the list to what follows (24).
    if (width === 1440) {
      await p.goto(base + "/pages/radio-group/");
      await p.evaluate(() => document.fonts.ready);
      const pitches = await p.evaluate(() => {
        const { gap } = window.__proximity;
        return [...document.querySelectorAll("fieldset.interspan-choice:not([data-described])")].flatMap((f) => {
          const marks = [...f.querySelectorAll(".interspan-choice-option input")];
          return marks.slice(1).map((m, i) => [f.querySelector("legend")?.innerText || "", Math.round(gap(marks[i], m) * 10) / 10]);
        });
      });
      for (const [what, g] of pitches) {
        checks++;
        if (Math.abs(g - 8) > 1) fails.push(`/pages/radio-group/ “${what}”: options stand ${g} apart (want 8)`);
      }
      // With descriptions: 12 from a label to its words, 24 from the words to the next mark.
      const described = await p.evaluate(() => {
        const { gap } = window.__proximity;
        return [...document.querySelectorAll("fieldset.interspan-choice[data-described] .interspan-choice-option")].flatMap((option) => {
          const [label, words] = option.querySelectorAll("span");
          const next = option.nextElementSibling?.querySelector("input");
          const inside = [[label.innerText, "its words", Math.round(gap(label, words) * 10) / 10, 12]];
          return next ? [...inside, [label.innerText, "the next mark", Math.round(gap(words, next) * 10) / 10, 24]] : inside;
        });
      });
      for (const [what, to, g, want] of described) {
        checks++;
        if (Math.abs(g - want) > 1) fails.push(`/pages/radio-group/ “${what}”: stands ${g} from ${to} (want ${want})`);
      }
    }
    for (const name of blocks) {
      const path = `/blocks/${name}/view/`;
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
      const found = await p.evaluate((skip) => window.__proximity.groups(skip), skip);
      checks++;
      if (found.length) fails.push(`${width} ${path}: ${found.join("; ")}`);
    }
    await ctx.close();
  }
}
// Type hierarchy: one size per level, and a parent never reads smaller than what it holds. In a settings group every item
// (a field's words, a button's, a segment, an option, a table's row, a line of words) is one size, under the group's
// name and over its labels; in a Form or a group of controls the fields and buttons share one size; and a page's title
// is never under a section's name. Measured on every block at a desktop and a phone width.
{
  const blocks = ["admin", "api-keys", "article", "assistant", "changelog", "dashboard", "plans", "pricing", "project", "reference", "review", "runs", "settings", "sign-in", "verify"];
  for (const width of [1440, 390]) {
    const p = await b.newPage({ viewport: { width, height: 900 } });
    for (const name of blocks) {
      const path = `/blocks/${name}/view/`;
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
      const found = await p.evaluate(() => {
        const size = (el) => Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
        const seen = (el) => el.getClientRects().length > 0 && !el.closest(".interspan-visually-hidden, [hidden]");
        const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        const out = [];
        const items = "input:not([type=range], [type=radio], [type=checkbox]), select, .interspan-button-label, .interspan-segmented button, .interspan-choice-option > span, td, .interspan-section-content > .interspan-text[data-size=body]";
        const labels = ".interspan-field > label, .interspan-select > label, legend, th, .interspan-segmented-label, .interspan-slider > label, .interspan-meter-label";
        for (const section of document.querySelectorAll(".interspan-page:is([data-layout=app], [data-layout=screen]) .interspan-section[data-named]")) {
          const name = section.querySelector(".interspan-section-name");
          const its = [...section.querySelectorAll(items)].filter((el) => seen(el) && (el.matches("input, select") || own(el)))
            // On a phone what is typed takes the input's size, so the browser never zooms in: the one size apart.
            .filter((el) => innerWidth >= 640 || !el.matches("input, select"));
          const sizes = [...new Set(its.map(size))];
          const what = name?.innerText.trim() || "section";
          if (sizes.length > 1) out.push(`“${what}” sets its items at ${sizes.join(", ")} (want one size)`);
          if (!sizes.length) continue;
          const top = Math.max(...sizes);
          if (name && size(name) < top) out.push(`“${what}” is ${size(name)}, under its items at ${top}`);
          for (const l of [...section.querySelectorAll(labels)].filter(seen)) if (size(l) > top) out.push(`“${what}” label “${l.innerText.trim()}” is ${size(l)}, over its items at ${top}`);
        }
        for (const group of document.querySelectorAll(".interspan-form, .interspan-sized")) {
          const isApp = !!group.closest(".interspan-page:is([data-layout=app], [data-layout=screen])");
          const its = [...group.querySelectorAll("input:not([type=range], [type=radio], [type=checkbox]):not(.interspan-one-time-code input), select, .interspan-button:not([data-variant=plain]) .interspan-button-label")].filter(seen)
            .filter((el) => innerWidth >= 640 || !isApp || !el.matches("input, select"));
          const sizes = [...new Set(its.map(size))];
          if (sizes.length > 1) out.push(`a group of controls mixes ${sizes.join(", ")} (want one size)`);
        }
        const title = document.querySelector(".interspan-heading-title, h1");
        for (const n of document.querySelectorAll(".interspan-section-name")) if (title && seen(n) && size(n) > size(title)) out.push(`section “${n.innerText.trim()}” is over the page title`);
        return out;
      });
      checks++;
      if (found.length) fails.push(`${width} ${path}: ${found.join("; ")}`);
    }
    await p.close();
  }
}
// AgentWorkspace is a viewport screen at every width. Exercise it in both modes and verify that its prompt stays
// visible while work scrolls, and that opening details keeps the work's width instead of redrawing the transcript.
// Moves the canvas and waits until the page has heard of it.
const scrollCanvas = (p, top) => p.locator("[data-interspan-canvas]").evaluate((el, top) => new Promise((done) => {
  el.addEventListener("scroll", () => requestAnimationFrame(done), { once: true });
  el.scrollTop = top;
}), top);
for (const width of [1920, 1440, 1100, 768, 390, 320]) for (const colorScheme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, colorScheme });
  const p = await ctx.newPage();
  const at = `${width} ${colorScheme} AgentWorkspace`;
  const pageErrors = [];
  p.on("pageerror", (error) => pageErrors.push(error.message));
  await p.goto(base + "/demos/agent-workspace/");
  await p.evaluate(() => document.fonts.ready);
  // That nothing overflows is not enough: a canvas that may scroll sideways leaves it to the browser whether a finger moves it.
  eq(`${at} canvas held sideways`, Number(await p.locator("[data-interspan-canvas]").evaluate((el) => getComputedStyle(el).overflowX === "hidden")), Number(width < 1100));
  const sizes = () => p.evaluate(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    const canvas = document.querySelector("[data-interspan-canvas]");
    const prompt = box(".interspan-agent-workspace-prompt");
    return {
      overflowX: document.documentElement.scrollWidth - innerWidth,
      overflowY: document.documentElement.scrollHeight - innerHeight,
      canvasHeight: canvas.clientHeight,
      contentWidth: box(".interspan-agent-workspace-content").width,
      promptTop: prompt.top,
      promptBottom: prompt.bottom,
      scrollTop: canvas.scrollTop,
      windowTop: scrollY,
    };
  });
  const before = await sizes();
  eq(`${at} window x`, before.overflowX, 0);
  eq(`${at} window y`, before.overflowY, 0);
  checks++;
  if (before.canvasHeight <= 0 || before.promptTop < 0 || before.promptBottom > 900) fails.push(`${at}: work or prompt outside viewport`);
  await scrollCanvas(p, 300);
  const scrolled = await sizes();
  eq(`${at} fixed prompt`, scrolled.promptTop, before.promptTop);
  eq(`${at} window stayed`, scrolled.windowTop, 0);
  checks++;
  if (scrolled.scrollTop <= 0) fails.push(`${at}: work did not scroll independently`);
  // A reader who goes back up gets a mark over the end of the work, and nothing moves for it.
  await scrollCanvas(p, 100);
  const latest = p.getByRole("button", { name: "Jump to latest", exact: true });
  await latest.waitFor();
  const away = await latest.evaluate((el) => {
    const mark = el.getBoundingClientRect(), canvas = el.closest("[data-interspan-canvas]"), view = canvas.getBoundingClientRect();
    return { below: view.bottom - mark.bottom, room: canvas.clientHeight };
  });
  eq(`${at} jump to latest stands at the work's end`, away.below, 8);
  eq(`${at} jump to latest takes no room`, away.room, before.canvasHeight);
  await latest.press("Enter");
  await latest.waitFor({ state: "detached" });
  eq(`${at} the keyboard goes on to the prompt`, await p.evaluate(() => document.activeElement?.tagName), "TEXTAREA");
  await p.getByRole("button", { name: "Details", exact: true }).click();
  await p.getByRole("heading", { name: "Session", exact: true }).waitFor();
  const opened = await sizes();
  eq(`${at} inspector preserves work width`, opened.contentWidth, before.contentWidth);
  const panel = await p.locator(".interspan-inspector").boundingBox();
  checks++;
  if (!panel || panel.x < -1 || panel.x + panel.width > width + 1 || panel.y < -1 || panel.y + panel.height > 901) fails.push(`${at}: inspector outside viewport`);
  eq(`${at} inspector receives focus`, await p.locator(".interspan-inspector").evaluate((el) => el.contains(document.activeElement) ? 1 : 0), 1);
  await p.keyboard.press("Escape");
  await p.locator(".interspan-inspector").waitFor({ state: "hidden" });
  eq(`${at} inspector restores focus`, await p.getByRole("button", { name: "Details", exact: true }).evaluate((el) => el === document.activeElement ? 1 : 0), 1);
  await p.getByRole("textbox", { name: "Message", exact: true }).fill("Check the keyboard flow too.");
  await p.getByRole("textbox", { name: "Message", exact: true }).press("Enter");
  await p.getByText("Check the keyboard flow too.", { exact: true }).waitFor();
  const sent = await sizes();
  eq(`${at} prompt after send`, sent.promptTop, before.promptTop);
  eq(`${at} window after send`, sent.overflowY, 0);
  checks++;
  if (pageErrors.length) fails.push(`${at}: ${pageErrors.join("; ")}`);
  await ctx.close();
}
// Renaming edits the link in its row. Creating a thread uses a separate form.
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + "/pages/page/");
  const thread = name => p.getByRole("link", { name, exact: true });
  const original = thread("Research notes");
  const href = await original.getAttribute("href");
  const rename = p.getByRole("menuitem", { name: "Rename…", exact: true });
  const field = p.locator(".interspan-nav li").getByRole("textbox", { name: "Thread name", exact: true });
  await original.click({ button: "right" });
  await rename.click();
  eq("right click offers rename", Number(await field.inputValue() === "Research notes"), 1);
  await field.fill("Discard me");
  await field.press("Escape");
  await original.waitFor();
  eq("Escape cancels inline rename", await field.count(), 0);
  await original.press("Shift+F10");
  await rename.waitFor();
  await p.keyboard.press("Escape");
  await original.dblclick();
  eq("double-click selects the whole name", await field.evaluate(el =>
    Number(el === document.activeElement && el.selectionStart === 0 && el.selectionEnd === el.value.length)), 1);
  await p.keyboard.type("Project ideas");
  await p.keyboard.press("Enter");
  const renamed = thread("Project ideas");
  eq("Enter saves without changing the destination", Number(await renamed.getAttribute("href") === href), 1);
  await renamed.press("F2");
  eq("F2 edits the saved name", Number(await field.inputValue() === "Project ideas"), 1);
  await field.fill("   ");
  await field.press("Enter");
  await p.getByRole("alert").filter({ hasText: "Enter a thread name." }).waitFor();
  eq("rejected rename keeps the draft", Number(await field.inputValue() === "   "), 1);
  await field.fill("Project outline");
  await thread("Release plan").focus();
  eq("blur saves the new name", Number(await thread("Project outline").getAttribute("href") === href), 1);
  await p.getByRole("button", { name: "New thread", exact: true }).click();
  const draft = p.getByRole("textbox", { name: "New thread name", exact: true });
  eq("group action starts a blank thread", Number(await draft.inputValue() === ""), 1);
  await draft.fill("Meeting notes");
  await p.getByRole("button", { name: "Create thread", exact: true }).click();
  await thread("Meeting notes").waitFor();
  await p.close();
}
// A bar covers its days, a week holds all of them at any width, and the open event is told.
for (const width of [320, 1440]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  await p.goto(base + "/pages/month-calendar/");
  const at = "month-calendar " + width;
  const month = p.locator(".interspan-month");
  await month.getByRole("button", { name: "Search 2.0, December 10" }).press("Enter");
  eq(at + " open", await month.locator('[aria-current="true"]').count(), 1);
  eq(at + " bars", await month.getByRole("button", { name: /^Pat, / }).count(), 2);
  const [day, bar] = await month.evaluate((el) => [".interspan-month-day", '[aria-label^="Winter break"]'].map((s) => el.querySelector(s).getBoundingClientRect().width));
  eq(at + " bar over its days", Math.round(bar / day), 4);
  eq(at + " viewport", await p.evaluate(() => document.documentElement.scrollWidth), width);
  const heights = (of) => p.evaluate((of) => [...document.querySelectorAll(of)].map((el) => el.getBoundingClientRect().height), of);
  const weeks = await heights(".interspan-month-week");
  eq(at + " weeks", weeks.length, 6);
  eq(at + " weeks of one height", Math.max(...weeks), Math.min(...weeks));
  const days = (title) => month.locator("[data-event]", { hasText: title }).first().getAttribute("aria-label");
  await month.getByRole("button", { name: /^Search 2.0, / }).press("Alt+ArrowDown");
  eq(at + " moved a week by key", await days("Search 2.0"), "Search 2.0, December 17");
  eq(at + " keeps the focus", await p.waitForFunction(() => document.activeElement?.dataset.event, null, { timeout: 5000 }).then((h) => h.jsonValue()), "search");
  if (width > 1000) {
    // By mouse: to another day, then an end alone, then given up with Escape. The click that ends a drag opens nothing.
    const middle = async (day) => { const r = await month.locator(`[data-day="${day}"]`).boundingBox(); return [r.x + r.width / 2, r.y + 14]; };
    const drag = async (from, to, key) => {
      await p.mouse.move(...from); await p.mouse.down(); await p.mouse.move(...to, { steps: 6 });
      if (key) await p.keyboard.press(key);
      await p.mouse.up();
    };
    const box = async (title) => { const r = await month.locator("[data-event]", { hasText: title }).first().boundingBox(); return r; };
    let r = await box("Search 2.0");
    await drag([r.x + 40, r.y + 8], await middle("2026-12-22"));
    eq(at + " moved by mouse", await days("Search 2.0"), "Search 2.0, December 22");
    r = await box("Winter break");
    await drag([r.x + 3, r.y + 8], await middle("2026-12-23"));
    eq(at + " made longer", await days("Winter break"), "Winter break, December 23 – December 31");
    r = await box("Search 2.0");
    await drag([r.x + 40, r.y + 8], await middle("2026-12-02"), "Escape");
    eq(at + " given up", await days("Search 2.0"), "Search 2.0, December 22");
    eq(at + " drags open nothing", await month.locator('[aria-current="true"]').first().getAttribute("data-event"), "search");
  }
  await p.goto(base + "/pages/year-calendar/");
  const small = await heights(".interspan-year-month");
  eq(at + " small months of one height", Math.max(...small), Math.min(...small));
  await p.locator(".interspan-year").getByRole("button", { name: "March, Offsite" }).click();
  await p.getByText("Opened: 2026-03").waitFor();
  eq(at + " year", await p.locator('.interspan-year-days > [data-tone="error"]').count(), 1);
  eq(at + " year viewport", await p.evaluate(() => document.documentElement.scrollWidth), width);
  await p.close();
}
// The list and board share a selection. Docked boards scroll within their own bounds.
for (const width of [320, 1440]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  await p.goto(base + "/pages/work-board/");
  const at = "work-board " + width;
  const work = p.locator(".interspan-work");
  await work.locator('[data-item="122"]').focus();
  await p.keyboard.press("j");
  await p.keyboard.press("Enter");
  await work.locator('[data-item="123"][aria-current="true"]').waitFor();
  await p.getByRole("radio", { name: "Board", exact: true }).click();
  await work.locator(".interspan-work-lanes").waitFor();
  eq(at + " selection", await work.locator('[data-item="123"][aria-current="true"]').count(), 1);
  eq(at + " viewport", await p.evaluate(() => document.documentElement.scrollWidth), width);
  await work.locator('[data-item="122"]').focus();
  await p.keyboard.press("ArrowRight");
  eq(at + " next column", await work.locator('[data-item="116"]:focus').count(), 1);
  await p.getByRole("button", { name: "Move ENG-116" }).click();
  await p.getByRole("menuitem", { name: "To do" }).click();
  await work.locator('[data-group="todo"] [data-item="116"]').waitFor();
  eq(at + " moved", await work.locator('[data-group="todo"] [data-item]').count(), 3);
  if (width > 1000) {
    await work.locator('[data-item="122"]').dragTo(work.locator('[data-group="doing"] .interspan-work-heading'));
    eq(at + " drop into empty column", await work.locator('[data-group="doing"] [data-item="122"]').count(), 1);
  }
  await p.close();
}
{
  const p = await b.newPage({ viewport: { width: 320, height: 700 }, hasTouch: true });
  await p.goto(base + "/pages/message-run/");
  const bar = p.locator(".interspan-message-run-item[data-floating-actions] > .interspan-message-run-actions").first();
  eq("touch actions visible without hover", await bar.evaluate(el => Number(getComputedStyle(el).opacity)), 1);
  const target = await bar.locator(".interspan-button[data-icon-only]").first().evaluate(el => {
    const style = getComputedStyle(el, "::after");
    return el.getBoundingClientRect().height - parseFloat(style.top) - parseFloat(style.bottom);
  });
  eq("floating toolbar touch target", target, t.size.target.value);
  const lines = await bar.evaluate(el => new Set([...el.children].filter(c => c.offsetParent).map(c => Math.round(c.getBoundingClientRect().top))).size);
  eq("touch actions stand on one line", lines, 1);
  eq("touch actions reach no further than the canvas", await bar.evaluate(el => {
    const canvas = el.closest(".interspan-scroll");
    return canvas ? canvas.scrollWidth - canvas.clientWidth : 0;
  }), 0);
  eq("touch actions have no box", await bar.evaluate(el => parseFloat(getComputedStyle(el).borderTopWidth)), 0);
  await p.goto(base + "/demos/agent-workspace/");
  await scrollCanvas(p, 300);
  await scrollCanvas(p, 100);
  await p.getByRole("button", { name: "Jump to latest", exact: true }).waitFor();
  eq("jump to latest reaches no further than the work", await p.locator("[data-interspan-canvas]").evaluate((el) => el.scrollWidth - el.clientWidth), 0);
  // What waits in the menu is said on its button.
  await p.goto(base + "/demos/chat/");
  eq("menu button says what waits", await p.getByRole("button", { name: "Menu, 1 needs you", exact: true }).count(), 1);
  await p.close();
}
// A finger that rests on a message opens its menu from the window's foot. A tap and a drag stay what they are.
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await p.goto(base + "/pages/message-run/");
  await p.evaluate(() => document.fonts.ready);
  const message = p.locator(".interspan-message-run-item:has([data-long-press])"), words = message.locator(".interspan-message-run-body"), sheet = p.locator("[data-sheet]");
  await message.scrollIntoViewIfNeeded();
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, ...points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
  const at = async (locator) => { const box = await locator.boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };
  const rest = async (from, by = 0, ms = 700) => {
    await touch("touchStart", from);
    if (by) await touch("touchMove", [from[0], from[1] + by]);
    await p.waitForTimeout(ms);
    await touch("touchEnd");
  };
  // A reaction's room for a finger ends at the words over it.
  eq("touch: the words over a reaction are the message's", await message.evaluate((item) => {
    const from = [...document.querySelectorAll(".interspan-message-reaction")].find((el) => el.checkVisibility());
    const foot = Object.assign(document.createElement("div"), { className: "interspan-message-run-foot", innerHTML: `<span class="interspan-message-run-reactions">${from.outerHTML}</span>` });
    const old = item.querySelector(":scope > .interspan-message-run-foot");
    if (old) old.replaceWith(foot); else item.append(foot);
    const body = item.querySelector(".interspan-message-run-body").getBoundingClientRect(), chip = foot.querySelector("button"), at = chip.getBoundingClientRect();
    const hits = [body.bottom - 1, body.bottom - 7, at.top + at.height / 2].map((y) => chip.contains(document.elementFromPoint(at.left + 10, y)));
    if (old) foot.replaceWith(old); else foot.remove();
    return String(hits);
  }), "false,false,true");
  eq("long press: the message has the whole width", (await words.boundingBox()).width, (await message.boundingBox()).width);
  await rest(await at(words), 0, 100);
  eq("long press: a tap opens nothing", await sheet.count(), 0);
  await rest(await at(words), 40);
  eq("long press: a drag opens nothing", await sheet.count(), 0);
  const link = message.getByRole("link", { name: "review" }), before = p.url();
  await link.scrollIntoViewIfNeeded();
  await rest(await at(link));
  await sheet.waitFor();
  eq("long press: the link under it stays unpressed", Number(p.url() === before), 1);
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  eq("long press: letting go leaves focus in the sheet", await sheet.evaluate((el) => Number(el.contains(document.activeElement))), 1);
  const box = await sheet.boundingBox();
  eq("long press: the sheet stands on the foot", box.y + box.height, 844);
  eq("long press: the sheet is as wide as the window", box.width, 390);
  eq("long press: a row is a finger high", await sheet.getByRole("menuitem", { name: "Copy text" }).evaluate((el) => el.getBoundingClientRect().height), t.size.target.value);
  // Dragged a little it comes back, and dragged on it leaves.
  const head = [195, box.y + 6];
  await touch("touchStart", head);
  await touch("touchMove", [195, head[1] + 30]);
  await touch("touchEnd");
  eq("long press: a short drag leaves the sheet", (await sheet.boundingBox()).y, box.y);
  await touch("touchStart", head);
  await touch("touchMove", [195, head[1] + 40]);
  await touch("touchMove", [195, head[1] + 120]);
  await touch("touchEnd");
  await sheet.waitFor({ state: "detached" });
  // A tap beside it closes it and presses nothing.
  await rest(await at(words));
  await sheet.waitFor();
  await p.touchscreen.tap(...(await at(link)));
  await sheet.waitFor({ state: "detached" });
  eq("long press: a tap beside the sheet only closes it", Number(p.url() === before), 1);
  await rest(await at(words));
  await sheet.getByRole("menuitemcheckbox", { name: "Thumbs up" }).tap();
  await message.getByRole("button", { name: "Thumbs up, 1, You" }).waitFor();
  eq("long press: picking closes the sheet", await sheet.count(), 0);
  // The whole line of a message is its own: also under its picture, and beside its words. It is filled while its sheet stands.
  const run = p.locator(".interspan-message-run[data-long-press-area]").first(), whole = await run.boundingBox(), last = await run.locator(".interspan-message-run-item:has([data-long-press])").first().boundingBox();
  await rest([whole.x + 4, last.y + last.height - 4]);
  await sheet.waitFor();
  eq("long press: the message under the finger is filled", await run.evaluate((el) => Number(el.hasAttribute("data-pressed"))), 1);
  eq("long press: a sheet's first action is not lit", await sheet.locator(".interspan-menu-item").first().evaluate((el) => Number(getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)")), 1);
  await p.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached" });
  eq("long press: and no longer once it has gone", await run.evaluate((el) => Number(el.hasAttribute("data-pressed"))), 0);
  // Rows do it on their own: no button in view, and the row stays unopened.
  await p.goto(base + "/pages/rows/");
  await p.evaluate(() => document.fonts.ready);
  const row = p.locator(".interspan-rows li:has([data-long-press])").first();
  await row.scrollIntoViewIfNeeded();
  eq("long press: a row's button is out of view", await row.locator("[data-long-press]").evaluate((el) => el.offsetWidth), 1);
  await rest(await at(row.locator(":scope > button")));
  await sheet.waitFor();
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  eq("long press: a row's sheet stands on the foot", await sheet.evaluate((el) => el.getBoundingClientRect().bottom), 844);
  eq("long press: a row's sheet says what it is for", Number(!!(await sheet.locator(".interspan-menu-title").innerText()).trim()), 1);
  // What wraps its own thing does too. A finger that lifts as the sheet comes up under it picks nothing there.
  await p.goto(base + "/pages/context-menu/");
  await p.evaluate(() => document.fonts.ready);
  const card = p.getByRole("link", { name: "Weekly digest" }).first(), there = p.url();
  await p.evaluate(() => scrollTo(0, 0));
  const low = await card.boundingBox();
  await p.setViewportSize({ width: 390, height: Math.ceil(low.y + low.height + 8) });
  await touch("touchStart", await at(card));
  await sheet.waitFor();
  await touch("touchEnd");
  await p.waitForTimeout(400);
  eq("long press: lifting over a sheet picks nothing", await sheet.count(), 1);
  eq("long press: nor does it follow the link under the finger", Number(p.url() === there), 1);
  await ctx.close();
}
// Opening a panel never moves the title or the control that opened it.
for (const width of [1100, 1440, 1920]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  await p.goto(base + "/demos/chat/");
  await p.evaluate(() => document.fonts.ready);
  const details = p.getByRole("button", { name: "Details", exact: true });
  const places = async () => [(await p.locator(".interspan-app-frame-bar .interspan-heading-title").boundingBox()).x, (await details.boundingBox()).x];
  const before = await places();
  await details.click();
  await p.locator(".interspan-inspector").waitFor();
  const after = await places();
  eq(`${width} ChatWorkspace title holds its place`, after[0], before[0]);
  eq(`${width} ChatWorkspace opener holds its place`, after[1], before[1]);
  await p.close();
}
// A clipped workspace has no room beside a row, so a plain button's words meet the edge and the button stays inside it.
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + "/demos/chat/");
  const [words, box] = await p.evaluate(() => {
    const row = document.createElement("div");
    row.className = "interspan-row";
    row.innerHTML = '<button class="interspan-button" data-variant="plain" data-size="small">Open</button>';
    document.querySelector(".interspan-page-main").append(row);
    const range = document.createRange();
    range.selectNodeContents(row.firstChild);
    const left = row.getBoundingClientRect().left;
    return [range.getBoundingClientRect().left - left, row.firstChild.getBoundingClientRect().left - left];
  });
  eq("a plain button's words meet a clipped row's edge", words, 0);
  eq("a plain button stays inside a clipped row", box, 0);
  await p.close();
}
// A reaction picker is a single keyboard stop into the grid and never toggles a choice off.
{
  const p = await b.newPage({ viewport: { width: 390, height: 800 } });
  await p.goto(base + "/pages/message-run/");
  const trigger = p.getByRole("button", { name: "Add reaction", exact: true });
  const panel = p.getByRole("dialog", { name: "Add reaction" });
  const actor = p.getByRole("img", { name: "Claude Code", exact: true }).first();
  eq("agent mark has accessible name and hover title", Number(await actor.getAttribute("title") === "Claude Code"), 1);
  const reaction = p.getByRole("button", { name: "Heart, 1, You" });
  eq("my reaction is pressed", Number(await reaction.getAttribute("aria-pressed") === "true"), 1);
  eq("my reaction has a visible check", await reaction.locator(".interspan-message-reaction-face > svg").count(), 1);
  eq("a teammate's reaction has no check", await p.getByRole("button", { name: "Thumbs up, 1, Pat" }).locator(".interspan-message-reaction-face > svg").count(), 0);
  const row = p.locator(".interspan-message-run-item[data-floating-actions]").first();
  const height = (await row.boundingBox()).height;
  await row.hover();
  eq("floating actions do not shift the message", (await row.boundingBox()).height, height);
  eq("a message under the pointer shows its actions", Number(await row.getAttribute("data-shown") !== null), 1);
  await p.mouse.move(0, 0);
  eq("nothing stays filled once the pointer is gone", await p.locator("[data-hovered], [data-shown]").count(), 0);
  await trigger.focus();
  eq("toolbar visible on keyboard focus", await row.locator(".interspan-message-run-actions").evaluate(el => Number(getComputedStyle(el).opacity)), 1);
  await trigger.click();
  await panel.getByLabel("Search emoji").fill("rock");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await p.getByRole("button", { name: "Rocket, 1, You" }).waitFor();
  await row.hover();
  await trigger.click();
  await panel.getByRole("button", { name: "Travel" }).click();
  const rocket = panel.getByRole("button", { name: "Rocket" });
  eq("picker reflects selected reaction", Number(await rocket.getAttribute("aria-pressed") === "true"), 1);
  await rocket.click();
  eq("picker leaves a reaction selected", await p.getByRole("button", { name: "Rocket, 1, You" }).count(), 1);
  await row.hover();
  await trigger.click();
  await p.keyboard.press("Escape");
  eq("picker restores keyboard focus", await trigger.evaluate(el => Number(el === document.activeElement)), 1);
  // Where there is room past the column, every message has its actions at the same place, on its own line.
  await p.setViewportSize({ width: 1440, height: 800 });
  await p.evaluate(() => {
    const run = document.querySelector(".interspan-message-run:has([data-floating-actions])");
    const canvas = Object.assign(document.createElement("div"), { id: "canvas" });
    canvas.style.cssText = "position: fixed; inset: 0; overflow: auto; z-index: 9; padding: 80px 400px; background: white";
    for (const [variant, words] of [["plain", "Short"], ["bubble", "ok"], ["plain", "Long words. ".repeat(40)], ["bubble", "Long words. ".repeat(40)]]) {
      const copy = run.cloneNode(true);
      copy.dataset.variant = variant;
      copy.querySelector(".interspan-message-run-body").textContent = words;
      canvas.append(copy);
    }
    document.body.append(canvas);
  });
  const places = [];
  for (const item of await p.locator("#canvas .interspan-message-run-item[data-floating-actions]").all()) {
    await item.locator(":scope > .interspan-message-run-body").hover();
    eq("the whole line under the pointer is filled", await item.evaluate(el => getComputedStyle(el.closest(".interspan-message-run"), "::after").width === document.getElementById("canvas").clientWidth + "px" ? 1 : 0), 1);
    places.push(await item.evaluate(el => {
      const bar = el.querySelector(":scope > .interspan-message-run-actions").getBoundingClientRect(), run = el.closest(".interspan-message-run").getBoundingClientRect();
      return { left: bar.left - run.right, own: bar.top >= run.top - 8 && bar.bottom <= run.bottom + 8 };
    }));
  }
  // A reaction on any of them, and on one with a line for its time, moves nothing.
  const moved = await p.evaluate(() => {
    const canvas = document.getElementById("canvas"), items = [...canvas.querySelectorAll(".interspan-message-run-item[data-floating-actions]")];
    const reaction = document.querySelector(".interspan-message-reaction").closest(".interspan-message-run-reactions, span").outerHTML;
    return items.flatMap((item) => ["", '<span class="interspan-message-run-meta">Now</span>'].map((meta) => {
      item.querySelector(":scope > .interspan-message-run-foot")?.remove();
      const foot = Object.assign(document.createElement("div"), { className: "interspan-message-run-foot", innerHTML: meta });
      if (meta) item.append(foot);
      const before = canvas.scrollHeight, tops = items.map((el) => el.getBoundingClientRect().top);
      foot.innerHTML = `${meta}<span class="interspan-message-run-reactions">${reaction}</span>`;
      item.append(foot);
      const by = Math.max(Math.abs(canvas.scrollHeight - before), ...items.map((el, at) => Math.abs(el.getBoundingClientRect().top - tops[at])));
      foot.remove();
      return by;
    }));
  });
  eq("a reaction moves nothing", Math.max(...moved), 0);
  eq("every message has its actions at one place", new Set(places.map(at => Math.round(at.left))).size, 1);
  eq("that place is past the column, on the message's own line", Number(places.length > 3 && places.every(at => at.left >= 0 && at.own)), 1);
  await p.close();
}
// A narrow list must be able to unstack without remounting. A compact list may truncate the
// detail as long as the title still fits. Both choices and buttons end at the same edge.
{
  const p = await b.newPage({ viewport: { width: 390, height: 900 } });
  await p.goto(base + "/pages/rows/");
  await p.evaluate(() => document.fonts.ready);
  const rows = p.locator(".interspan-rows:is([data-choose], [data-open]):not([data-across]):has(.interspan-rows-end)");
  await p.locator(".interspan-rows[data-choose][data-stacked]").waitFor();
  const aligned = () => rows.evaluateAll((lists) => lists.every((list) => {
    const stacked = list.hasAttribute("data-stacked");
    return [...list.querySelectorAll(".interspan-rows-body")].every((body) => {
      const text = body.querySelector(".interspan-rows-text").getBoundingClientRect();
      const end = body.querySelector(".interspan-rows-end").getBoundingClientRect();
      return stacked ? end.top >= text.bottom && Math.abs(end.left - text.left) < 0.5
        : end.left > text.right && Math.abs(end.right - body.getBoundingClientRect().right) < 0.5;
    });
  }));
  eq("Rows examples", await rows.count(), 6);
  const line = await p.locator('.interspan-rows[aria-label="Tasks"] li[data-links]').first().evaluate((row) => {
    const at = (name) => row.querySelector(name).getBoundingClientRect();
    return { start: at(".interspan-rows-links").left + parseFloat(getComputedStyle(row.querySelector(".interspan-rows-links")).paddingLeft) - at(".interspan-rows-title").left, over: at(".interspan-rows-links").top - at(".interspan-rows-actions").bottom };
  });
  eq("A row's links start under its title", line.start, 0);
  eq("A row's actions stay off its links", Number(line.over >= 0), 1);
  eq("A part's links start under its title", await p.locator('.interspan-rows[aria-label="Tasks"] li:has(.interspan-rows-links[data-level])').evaluate((row) => {
    const at = (name) => row.querySelector(name).getBoundingClientRect();
    return at(".interspan-rows-links").left + parseFloat(getComputedStyle(row.querySelector(".interspan-rows-links")).paddingLeft) - at(".interspan-rows-title").left;
  }), 0);
  eq("A part's line turns at the middle of its title", await p.locator('.interspan-rows[aria-label="Tasks"] li:has(.interspan-rows-turn)').evaluateAll((rows) => Math.max(...rows.map((row) => {
    const title = row.querySelector(".interspan-rows-title").getBoundingClientRect();
    return Math.abs(row.querySelector(".interspan-rows-turn").getBoundingClientRect().bottom - (title.top + title.height / 2));
  }))), 0, 1);
  eq("Faces start on one line down the page", await p.locator(".interspan-rows-end > .interspan-avatar-stack").evaluateAll((stacks) => {
    const starts = stacks.map((stack) => stack.getBoundingClientRect().left);
    return starts.length < 2 ? NaN : Math.max(...starts) - Math.min(...starts);
  }), 0);
  eq("A mark stands level with its title", await p.locator('.interspan-rows[data-status="marks"] li:has(.interspan-rows-kind)').evaluateAll((rows) => Math.max(...rows.map((row) => {
    const [mark, title] = [".interspan-rows-status svg", ".interspan-rows-title"].map((name) => row.querySelector(name)).map((el) => { const at = el.getBoundingClientRect(); return at.top + at.height / 2; });
    return Math.abs(mark - title);
  }))), 0);
  eq("A part's mark stands under its row's kind, and its own kind under its row's title", await p.locator('.interspan-rows[data-status="marks"] li:has([data-level])').evaluate((part) => {
    const box = (row, name) => row.querySelector(name).getBoundingClientRect(), middle = (at) => at.left + at.width / 2, over = part.previousElementSibling;
    return Math.max(Math.abs(middle(box(part, ".interspan-rows-status svg")) - middle(box(over, ".interspan-rows-kind svg"))), Math.abs(box(part, ".interspan-rows-kind svg").left - box(over, ".interspan-rows-title").left));
  }), 0);
  const unread = await p.getByRole("option", { name: /Sam Ortiz/ }).evaluate((row) => {
    const title = getComputedStyle(row.querySelector(".interspan-rows-title"));
    const badge = row.querySelector('.interspan-badge[data-tone="unread"]');
    return badge?.textContent === "Unread" && badge.offsetWidth === badge.offsetHeight && title.fontWeight === title.getPropertyValue("--interspan-font-weight-unread").trim();
  });
  eq("Rows emphasize the unread title", Number(unread), 1);
  eq("Rows narrow end alignment", Number(await aligned()), 1);
  eq("Compact Rows keep the status beside the title", await p.locator(".interspan-rows[data-open][data-compact]:not([data-stacked])").count(), 5);
  eq("Unread sits right after the title", Number((await p.locator('.interspan-rows-head > .interspan-rows-title + .interspan-badge[data-tone="unread"]').count()) > 0), 1);
  eq("A tag stands 8 after its row's title", await p.getByRole("option", { name: /Alex Chen/ }).evaluate((row) => {
    const title = row.querySelector(".interspan-rows-title");
    return title.nextElementSibling.getBoundingClientRect().left - title.getBoundingClientRect().right;
  }), 8);
  const acting = p.locator(".interspan-rows li[data-actions]").first();
  // Measured inside the row, so a scroll on hover doesn't count as a shift.
  const parts = () => acting.evaluate((li) => {
    const at = li.getBoundingClientRect();
    return JSON.stringify([li, ...li.querySelectorAll(".interspan-rows-title, .interspan-rows-detail, .interspan-rows-end")].map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - at.left, r.top - at.top, r.width, r.height];
    }));
  });
  await acting.scrollIntoViewIfNeeded();
  const restingBox = await parts();
  const actions = acting.locator(".interspan-rows-actions");
  eq("Row actions wait out of sight", await actions.evaluate((el) => Number(getComputedStyle(el).visibility === "hidden")), 1);
  await acting.hover();
  eq("Row actions show under a pointer", await actions.evaluate((el) => Number(getComputedStyle(el).visibility === "visible")), 1);
  eq("Row actions move nothing", Number(restingBox === (await parts())), 1);
  await p.mouse.move(0, 0);
  await p.setViewportSize({ width: 320, height: 900 });
  await p.locator('.interspan-rows[data-open][data-stacked][aria-label="Briefs"]').waitFor();
  eq("Rows stacked end alignment", Number(await aligned()), 1);
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.locator(".interspan-rows[data-stacked]").first().waitFor({ state: "hidden" });
  eq("Rows wide end alignment after resize", Number(await aligned()), 1);
  // Across: one line each in columns when there is room, two when there isn't, the unread mark hanging before the title.
  const across = p.locator(".interspan-rows[data-across]");
  const columns = () => across.evaluate((list) => {
    const starts = (part) => [...list.querySelectorAll(`.interspan-rows-${part}`)].map((el) => Math.round(el.getBoundingClientRect().left));
    const ends = [...list.querySelectorAll(".interspan-rows-trail")].map((el) => Math.round(el.getBoundingClientRect().right));
    const first = list.querySelector(".interspan-rows-line");
    const top = (part) => first.querySelector(`.interspan-rows-${part}`).getBoundingClientRect().top;
    return {
      aligned: Number([starts("title"), starts("topic"), ends].every((edge) => new Set(edge).size === 1)),
      folded: Number(top("detail") - top("title") > 12),
      hangs: Number(first.querySelector(".interspan-badge").getBoundingClientRect().right < first.querySelector(".interspan-rows-title").getBoundingClientRect().left),
      note: Number(first.querySelector(".interspan-rows-note").offsetWidth > 0),
    };
  });
  const wide = await columns();
  eq("Rows across line up in columns", wide.aligned, 1);
  eq("Rows across take one line", wide.folded, 0);
  eq("Rows across hang the unread mark", wide.hangs, 1);
  eq("Rows across show the note", wide.note, 1);
  await p.setViewportSize({ width: 390, height: 900 });
  const narrow = await columns();
  eq("Rows across line up when folded", narrow.aligned, 1);
  eq("Rows across fold when narrow", narrow.folded, 1);
  eq("Rows across drop the note when folded", narrow.note, 0);
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.getByRole("option", { name: /Li Wen/ }).press("Home");
  eq("Rows Home chooses the first row", await rows.locator('[aria-selected="true"]').evaluate((el) => Number(el === el.parentElement.firstElementChild)), 1);
  await p.locator(".interspan-rows[data-open] button").first().click();
  await p.getByRole("dialog").waitFor();
  const current = p.locator('.interspan-rows[data-open] [aria-current="true"]');
  eq("Rows mark the open item", await current.count(), 1);
  await p.keyboard.press("Escape");
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  eq("Rows clear the current item on close", await current.count(), 0);
  await p.goto(base + "/pages/file-button/");
  const file = p.getByRole("button", { name: "Choose PDFs", exact: true });
  eq("FileButton offers a labelled icon", await file.locator(".interspan-button-icon").count(), 1);
  const chooser = p.waitForEvent("filechooser");
  await file.click();
  await (await chooser).setFiles({ name: "review.pdf", mimeType: "application/pdf", buffer: Buffer.from("test") });
  await p.getByText("review.pdf", { exact: true }).waitFor();
  await p.getByRole("button", { name: "Clear", exact: true }).click();
  eq("FileButton clears the chosen file", await p.getByText("review.pdf", { exact: true }).count(), 0);
  const wordmark = await p.locator(".interspan-header-maker svg").first().evaluate(el => el.outerHTML);
  await p.goto(base + "/blocks/plans/view/");
  await p.evaluate(() => document.fonts.ready);
  // Exercise the plain-action slot with the existing example's button.
  const edges = await p.locator(".interspan-sidebar").evaluate((sidebar) => {
    const slot = document.createElement("div");
    slot.className = "interspan-sidebar-actions";
    const action = document.querySelector("main .interspan-button").cloneNode(true);
    action.dataset.variant = "plain";
    slot.append(action);
    sidebar.querySelector(".interspan-sidebar-tools").append(slot);
    const left = (sel) => sidebar.querySelector(sel).getBoundingClientRect().left;
    const nav = sidebar.querySelector(".interspan-nav a");
    return {
      brand: left(".interspan-header-home .interspan-text"), search: left(".interspan-command-trigger-label"),
      action: left(".interspan-button-label"), nav: nav.getBoundingClientRect().left + parseFloat(getComputedStyle(nav).paddingLeft),
    };
  });
  for (const [part, edge] of Object.entries(edges)) eq("Sidebar aligns " + part, edge, edges.brand);
  // Exercise sidebarSearch="brand" with a real cap-height wordmark. Its brackets
  // and descenders extend beyond the SVG box in both directions.
  const brand = await p.locator(".interspan-sidebar").evaluate((sidebar, wordmark) => {
    const row = document.createElement("div");
    row.className = "interspan-sidebar-brand";
    const home = sidebar.querySelector(".interspan-header-home");
    const link = home.querySelector("a");
    link.innerHTML = wordmark;
    home.replaceChildren(link);
    sidebar.prepend(row);
    row.append(home, sidebar.querySelector(".interspan-command-trigger"));
    const svg = link.querySelector("svg");
    const ink = [...svg.querySelectorAll("path")].map(path => path.getBoundingClientRect());
    const top = Math.min(...ink.map(r => r.top)), bottom = Math.max(...ink.map(r => r.bottom));
    const box = svg.getBoundingClientRect(), bar = row.getBoundingClientRect();
    return {
      extends: top < box.top && bottom > box.bottom,
      visible: top >= bar.top && bottom <= bar.bottom && getComputedStyle(svg).overflowY === "visible"
        && [top, bottom].every(y => link.contains(document.elementFromPoint(box.left + box.width / 2, y))),
    };
  }, wordmark);
  eq("Sidebar mark extends past its capitals", Number(brand.extends), 1);
  eq("Sidebar shows the full mark and link target", Number(brand.visible), 1);
  await p.setViewportSize({ width: 390, height: 800 });
  const fits = await p.locator(".interspan-header").evaluate(header => {
    const home = header.querySelector(".interspan-header-home");
    home.style.minBlockSize = "var(--interspan-space-104)";
    return header.offsetHeight >= home.offsetHeight;
  });
  eq("Header grows with a taller child", Number(fits), 1);
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(base + "/blocks/admin/view/");
  const label = p.locator(".interspan-sidebar .interspan-nav-name .interspan-text:not(:has(a))").first();
  const truncation = await label.evaluate(el => {
    el.textContent = "Gateway ".repeat(20);
    const style = getComputedStyle(el);
    return el.scrollWidth > el.clientWidth && style.textOverflow === "ellipsis"
      && style.overflowX === "clip" && style.overflowY === "visible";
  });
  eq("Sidebar headings ellipsize without cutting off descenders", Number(truncation), 1);
  await p.close();
}
// The mark on the menu button is whole pixels each way, at any text size, and the button's own box never cuts it.
for (const text of [16, 17, 19, 23]) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await p.goto(base + "/demos/chat/");
  await p.addStyleTag({ content: `html { font-size: ${text}px !important; }` });
  const mark = await p.locator(".interspan-header-attention").evaluate((el) => {
    const { width, height } = el.getBoundingClientRect();
    return width > 0 && width === height && Number.isInteger(width) && getComputedStyle(el).backgroundImage === "none";
  });
  eq(`Menu mark is square at ${text} px text`, Number(mark), 1);
  await p.close();
}
// A closing search still paints during the exit transition. It must never expand back to its unfiltered list.
for (const width of [1440, 940, 390]) {
  const p = await b.newPage({ viewport: { width, height: 900 }, reducedMotion: width === 390 ? "reduce" : "no-preference" });
  await p.goto(base + "/demos/chat/");
  await p.locator(".interspan-command-trigger-keys[data-ready]").first().waitFor({ state: "attached" });
  // A host header may give every focused descendant a ring outside its box.
  await p.addStyleTag({ content: ".interspan :focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }" });
  // The demo ignores links to missing targets. Supply a target for the keyboard selection.
  await p.locator(".interspan-agent-workspace-content").evaluate((el) => { el.id = "results"; });
  if (width < 1100) await p.locator(".interspan-header-menu").click();
  const trigger = p.locator(".interspan-command-trigger:visible");
  const search = p.locator(".interspan-command[open]");
  for (const key of ["Escape", "Control+k", "backdrop", "Enter"]) {
    const at = width + " Command " + key;
    if (key === "Control+k") await p.keyboard.press(key);
    else await trigger.click();
    const input = search.locator("input");
    eq(at + " fresh query", (await input.inputValue()).length, 0);
    const singleEdge = await input.evaluate((el) => {
      const style = getComputedStyle(el);
      return el === document.activeElement && style.outlineStyle === "none" && style.boxShadow === "none"
        && parseFloat(style.borderBottomWidth) > 0 && style.borderBottomStyle === "solid"
        && style.borderBottomColor === getComputedStyle(el.closest("dialog")).borderTopColor;
    });
    eq(at + " focused search has a single quiet divider", Number(singleEdge), 1);
    eq(at + " first option selected", await search.locator('[role="option"]').first().evaluate((el) => Number(el.getAttribute("aria-selected") === "true")), 1);
    await input.fill("results");
    const dialog = await search.elementHandle();
    await dialog.evaluate((el) => Promise.allSettled(el.getAnimations().map((a) => a.finished)));
    const h = (await dialog.boundingBox()).height;
    if (key === "backdrop") await p.mouse.click(2, 2);
    else await p.keyboard.press(key);
    await search.waitFor({ state: "detached", timeout: 3000 });
    const jumped = await dialog.evaluate(async (el, height) => {
      for (let frame = 0; frame < 60; frame++) {
        if (!el.getClientRects().length) return false;
        if (el.querySelector("input").value !== "results" || Math.abs(el.getBoundingClientRect().height - height) > 1) return true;
        await new Promise(requestAnimationFrame);
      }
      return true;
    }, h);
    eq(at + " keeps filtered results throughout exit", Number(jumped), 0);
    if (width < 1100 && key !== "Enter") {
      eq(at + " menu remains open", await p.locator(".interspan-menu[data-open]").count(), 1);
      eq(at + " keeps the page held", await p.locator("html[data-interspan-hold]").count(), 1);
    }
  }
  eq(width + " Command followed the result", Number(p.url().endsWith("#results")), 1);
  await p.locator("html[data-interspan-hold]").waitFor({ state: "detached", timeout: 3000 });
  await p.close();
}
// A field has one focus look, however it is reached.
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await p.goto(base + "/pages/field/");
  await p.addStyleTag({ content: "* { transition: none !important }" });
  const field = p.locator(".interspan-field:not([data-invalid]) > input:not(:disabled)").first();
  const look = () => field.evaluate((el) => {
    const css = getComputedStyle(el);
    const probe = document.createElement("span");
    probe.style.color = "var(--interspan-color-text)";
    el.parentElement.append(probe);
    const ink = getComputedStyle(probe).color;
    probe.remove();
    return Number(el === document.activeElement && css.outlineStyle === "solid" && css.outlineWidth === "1px" && css.outlineColor === ink && css.boxShadow === "none");
  });
  await field.click();
  eq("Field focus by pointer is one ink hairline", await look(), 1);
  await p.keyboard.press("Shift+Tab");
  await p.keyboard.press("Tab");
  eq("Field focus by keyboard is one ink hairline", await look(), 1);
  await field.evaluate((el) => { el.blur(); el.focus(); });
  eq("Field focus by script is one ink hairline", await look(), 1);
  await p.close();
}
// Only the answers scroll: the card fits its window at any height and is never a scroller around the list.
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await p.goto(base + "/pages/command/");
  await p.locator(".interspan-command-trigger-keys[data-ready]").first().waitFor({ state: "attached" });
  await p.keyboard.press("Control+k");
  const search = p.locator(".interspan-command[open]");
  await search.locator("input").fill("e");
  for (const [width, height] of [[1440, 900], [1440, 400], [1440, 200], [1440, 140], [390, 844], [390, 200]]) {
    await p.setViewportSize({ width, height });
    const at = `${width}x${height} Command`;
    const m = await search.evaluate((el) => {
      const list = el.querySelector(".interspan-command-list");
      el.scrollTop = 50;
      return { card: el.scrollTop, fits: Number(el.getBoundingClientRect().bottom <= innerHeight), list: Number(list.scrollHeight > list.clientHeight && list.clientHeight > 0) };
    });
    eq(at + " card does not scroll", m.card, 0);
    eq(at + " card fits the window", m.fits, 1);
    eq(at + " answers scroll", m.list, 1);
  }
  await p.close();
}
// A chat keeps one readable transcript aligned with its prompt. Speaker groups and attachments have no card rules.
for (const width of [1920, 1440, 1100, 768, 390, 320]) for (const colorScheme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, colorScheme });
  const p = await ctx.newPage();
  const at = `${width} ${colorScheme} ChatWorkspace`;
  const errors = [];
  p.on("pageerror", (error) => errors.push(error.message));
  // An award's picture is a whole multiple of its 16 pixels, and one square of its steps is filled each time it was earned.
  await p.goto(base + "/pages/award/");
  const awards = await p.evaluate(() => [...document.querySelectorAll('.interspan-award:not([data-tier="honor"])')].filter((el) => el.checkVisibility()).map((el) => {
    const steps = el.querySelectorAll(".interspan-award-steps > span");
    return { size: el.dataset.size, level: el.dataset.level, width: el.querySelector(".interspan-award-art").getBoundingClientRect().width, steps: steps.length, filled: [...steps].filter((step) => "filled" in step.dataset).length };
  }));
  eq(at + " awards shown", awards.length, 55);
  for (const award of awards) eq(`${at} ${award.size} award picture`, award.width, award.size === "large" ? 64 : 16);
  for (const [i, [level, filled, steps]] of [[1, 2, 5], [2, 12, 15], [3, 15, 15], [0, 0, 5]].entries()) {
    eq(`${at} award ${i} level`, Number(awards[i].level), level);
    eq(`${at} award ${i} steps`, awards[i].steps, steps);
    eq(`${at} award ${i} filled`, awards[i].filled, filled);
  }
  // A tier takes the level's place, and shows levels only where asked; each tier has more colors than the last.
  const tiers = await p.evaluate(() => [...document.querySelectorAll('.interspan-award[data-tier]:not([data-level], [data-tier="honor"])')].filter((el) => el.checkVisibility()).map((el) => ({
    tier: el.dataset.tier, steps: el.querySelectorAll(".interspan-award-steps").length, shades: new Set([...el.querySelectorAll("path")].map((path) => getComputedStyle(path).fill)).size,
  })));
  eq(at + " tiers in order", Number(tiers.map((award) => award.tier).join() === "common,rare,epic,legendary,legendary,epic,rare"), 1);
  for (const [i, award] of tiers.entries()) {
    // The first four count how many times, the others show progress.
    eq(`${at} ${award.tier} award steps`, award.steps, i < 4 ? 0 : 1);
    eq(`${at} ${award.tier} award shades`, award.shades, award.tier === "epic" ? 6 : award.tier === "legendary" ? 7 : 3);
  }
  // An honor is a plate of 22 units with its picture and name on it at any size, the reverse of the page, and an outline until it is earned.
  const honors = await p.evaluate(() => [...document.querySelectorAll('.interspan-award[data-tier="honor"]')].filter((el) => el.checkVisibility()).map((el) => {
    const plate = el.querySelector(".interspan-award-plate"), box = plate.getBoundingClientRect(), art = el.querySelector("svg").getBoundingClientRect();
    const name = el.querySelector(".interspan-award-name"), words = el.querySelector(".interspan-award-title").getBoundingClientRect();
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const red = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); return canvas.getImageData(0, 0, 1, 1).data[0]; };
    const ground = getComputedStyle(plate, "::before"), text = getComputedStyle(name);
    return {
      size: el.dataset.size, room: el.getBoundingClientRect().width, isEarned: !el.dataset.level, isTen: /10x/.test(el.textContent), height: box.height, art: art.height, ratio: art.width / art.height, top: art.top - box.top, start: art.left - box.left, gap: words.left - art.right, end: box.right - words.right,
      isWhole: name.scrollWidth <= name.clientWidth + 1, font: parseFloat(text.fontSize), weight: text.fontWeight, isMono: /mono/i.test(text.fontFamily.split(",")[0]),
      hasGround: ground.content !== "none", ground: red(ground.backgroundColor), ink: red(text.color), isOneColor: getComputedStyle(el.querySelector("path")).fill === text.color,
    };
  }));
  eq(at + " honors shown", honors.length, 11);
  for (const [i, honor] of honors.entries()) {
    const it = `${at} honor ${i}`;
    const unit = honor.size !== "large" ? 1 : width >= 640 ? 2 : honor.room >= 320 ? 1.5 : 1;
    for (const [what, units] of Object.entries({ height: 22, art: 14, top: 4, start: 6, gap: 6, end: 8, font: 12 })) eq(`${it} ${what}`, honor[what], units * unit);
    if (honor.isTen) eq(`${it} picture 19 by 14`, Math.round(honor.ratio * 14), 19);
    eq(`${it} name whole`, Number(honor.isWhole), 1);
    eq(`${it} name weight`, Number(honor.weight), 500);
    eq(`${it} name in mono`, Number(honor.isMono), 1);
    eq(`${it} picture in the name's color`, Number(honor.isOneColor), 1);
    eq(`${it} ground once earned`, Number(honor.hasGround), Number(honor.isEarned));
    if (!honor.isEarned) continue;
    eq(`${it} ground`, honor.ground, colorScheme === "dark" ? 255 : 10);
    eq(`${it} ink`, honor.ink, colorScheme === "dark" ? 10 : 255);
  }
  // What a person wears stands on their name's line, or under the name where the two don't fit, and what is under the name stands below both.
  await p.goto(base + "/pages/table/");
  const named = await p.evaluate(() => {
    const el = [...document.querySelectorAll(".interspan-table .interspan-avatar-named")].find((el) => el.checkVisibility());
    const middle = (part) => { const box = part.getBoundingClientRect(); return box.y + box.height / 2; };
    const name = el.querySelector(".interspan-avatar-name"), marks = el.querySelector(".interspan-avatar-marks");
    const wraps = marks.getBoundingClientRect().y >= name.getBoundingClientRect().bottom - 1;
    return { off: wraps ? marks.getBoundingClientRect().x - name.getBoundingClientRect().x : middle(marks) - middle(name), under: el.nextElementSibling.getBoundingClientRect().y >= el.getBoundingClientRect().bottom - 1, width: innerWidth };
  });
  eq(at + " marks off their name", named.off, 0);
  if (named.width < 640) eq(at + " description under the marks", Number(named.under), 1);
  // What hangs on a face takes no room, sits on its middle and keeps its pixels whole.
  await p.goto(base + "/pages/avatar/");
  const worn = await p.evaluate(() => [...document.querySelectorAll(".interspan-avatar-decoration")].filter((el) => el.checkVisibility()).map((el) => {
    const mark = el.parentElement, face = mark.getBoundingClientRect(), art = el.getBoundingClientRect();
    const rest = [mark.offsetWidth, mark.parentElement.offsetWidth, mark.parentElement.offsetHeight].join();
    const off = Math.abs(face.x + face.width / 2 - art.x - art.width / 2) + Math.abs(face.y + face.height / 2 - art.y - art.height / 2);
    el.style.display = "none";
    const same = rest === [mark.offsetWidth, mark.parentElement.offsetWidth, mark.parentElement.offsetHeight].join();
    el.style.display = "";
    return { width: art.width, size: mark.parentElement.dataset.size, off, same: Number(same) };
  }));
  eq(at + " decorations shown", worn.length, 54);
  for (const [i, art] of worn.entries()) {
    eq(`${at} decoration ${i} width`, art.width, { small: 32, large: 48, profile: 120 }[art.size]);
    eq(`${at} decoration ${i} off the middle`, art.off, 0);
    eq(`${at} decoration ${i} takes no room`, art.same, 1);
  }
  // Faces in a stack step by 16 and part by a line, and the count follows them. An owner stands 4 apart from the rest.
  const stacks = await p.evaluate(() => [...document.querySelectorAll(".interspan-avatar-stack")].filter((el) => el.checkVisibility()).map((el) => {
    const faces = [...el.querySelectorAll(".interspan-avatar-mark")].map((mark) => mark.getBoundingClientRect());
    return { faces: faces.length, width: faces[0].width, steps: faces.slice(1).map((face, i) => face.x - faces[i].x), more: el.querySelector(".interspan-avatar-stack-more")?.textContent ?? "", label: el.getAttribute("aria-label") };
  }));
  eq(at + " stacks shown", stacks.length, 3);
  for (const [i, stack] of stacks.entries()) {
    eq(`${at} stack ${i} faces`, stack.faces, [3, 5, 5][i]);
    eq(`${at} stack ${i} face`, stack.width, 20);
    for (const [n, step] of stack.steps.entries()) eq(`${at} stack ${i} step ${n}`, step, i === 2 && n === 0 ? 24 : 16);
    eq(`${at} stack ${i} count`, Number(stack.more === ["", "+2", ""][i]), 1);
    eq(`${at} stack ${i} names everyone`, stack.label.split(", ").length, [3, 7, 5][i]);
  }
  // A banner fills its width with whole cells of 2.5, and the picture stands 64 over its edge.
  await p.goto(base + "/pages/profile-banner/");
  const banner = await p.locator(".interspan-profile-banner").first().evaluate((el) => {
    const scene = el.firstElementChild.getBoundingClientRect(), canvas = el.querySelector("canvas"), cells = canvas.getBoundingClientRect();
    return { height: scene.height, cell: cells.width / canvas.width, rows: canvas.height, spare: cells.right - scene.right, over: scene.bottom - el.querySelector(".interspan-avatar-mark").getBoundingClientRect().top, clear: el.querySelector(".interspan-avatar-text").getBoundingClientRect().top - el.querySelector(".interspan-avatar-decoration").getBoundingClientRect().bottom };
  });
  eq(at + " banner height", banner.height, 180);
  eq(at + " banner cell", banner.cell, 2.5, 0.01);
  eq(at + " banner rows", banner.rows, 72);
  eq(at + " banner filled to its end", Number(banner.spare > -0.1 && banner.spare < 2.5), 1);
  eq(at + " picture over the banner", banner.over, 64);
  eq(at + " name clear of what the picture wears", banner.clear, 12);
  // Comments start level with their message in a column of 312, 40 after the conversation, and never on each other. Without room they stand under it.
  await p.goto(base + "/pages/chat-workspace/");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(100);
  const said = await p.locator(".interspan-chat-workspace", { has: p.locator(".interspan-message-comments") }).first().evaluate((el) => {
    const box = (part) => part.getBoundingClientRect(), all = [...el.querySelectorAll(".interspan-message-comments")], [first, next] = all.map(box);
    const run = box(el.querySelector('.interspan-message-run[data-role="assistant"]')), words = box(el.querySelector(".interspan-agent-workspace-content")), foot = box(el.querySelector(".interspan-agent-workspace-foot")), canvas = el.querySelector("[data-interspan-canvas]");
    return { place: all.map((one) => one.dataset.place).join(), room: canvas.clientWidth, level: first.top - run.top, width: first.width, off: first.left - words.right, gap: next.top - first.bottom, past: first.right - box(canvas).right, prompt: foot.left - words.left, start: first.left - words.left, under: first.top - run.top };
  });
  const hasColumn = said.room >= 880;
  eq(at + " comments beside or under", Number(said.place === (hasColumn ? "beside,beside" : "under,under")), 1);
  eq(at + " prompt under the conversation with comments", said.prompt, 0);
  if (hasColumn) {
    eq(at + " comments level with their message", said.level, 0);
    eq(at + " comments width", said.width, 312);
    eq(at + " comments after the conversation", said.off, 40);
    eq(at + " comments in the window", Number(said.past <= 0), 1);
    eq(at + " comments apart", Number(said.gap >= 24), 1);
  } else {
    eq(at + " comments at the message's edge", said.start, 0);
    eq(at + " comments under their message", Number(said.under > 0), 1);
  }
  // A decoration not earned cannot be picked, and the keys pass it by.
  await p.goto(base + "/pages/decoration-picker/");
  const picker = p.locator(".interspan-decorations").first();
  eq(at + " decorations to pick", await picker.locator("input:enabled").count(), 4);
  await picker.locator("input:checked").focus();
  await p.keyboard.press("ArrowDown");
  eq(at + " keys go from the last earned to none", await picker.locator("input").first().evaluate((el) => Number(el.checked)), 1);
  // A theme picked is the page's at once: its color, its choice kept, and its scene in whole cells of 2 on its tile.
  await p.goto(base + "/pages/theme-picker/");
  const themes = p.locator(".interspan-themes").first(), ground = () => p.evaluate(() => getComputedStyle(document.body.querySelector(".interspan")).backgroundColor), plain = await ground();
  eq(at + " themes to pick", await themes.locator("input:enabled").count(), 3);
  for (const name of ["cat", "ribbon"]) {
    await themes.locator(`input[value="${name}"]`).check();
    const now = await p.evaluate(() => ({ theme: document.documentElement.dataset.theme, kept: localStorage.getItem("interspan-theme") }));
    eq(`${at} theme ${name} on the page and kept`, Number(now.theme === name && now.kept === name && (await ground()) !== plain), 1);
  }
  eq(at + " theme cell", await themes.locator("canvas").first().evaluate((el) => el.getBoundingClientRect().height / el.height), 2, 0.01);
  await themes.locator("input").first().check();
  eq(at + " no theme is the plain page", Number((await ground()) === plain), 1);
  // A message's pictures keep their place before they load, two are never cut, the fourth of many counts the rest, and only words have a bubble.
  await p.route("**/sample-*.jpg", (route) => route.abort());
  await p.goto(base + "/pages/message-media/");
  await p.locator(".interspan-message-media [data-gone]").first().waitFor();
  const kept = await p.evaluate(() => [...document.querySelectorAll('.interspan-message-media[data-layout="one"] > [data-sized]')].slice(0, 1).map((el) => el.getBoundingClientRect()).map((box) => box.width / box.height));
  eq(at + " a picture's place before it loads", kept[0], 1.5, 0.01);
  await p.unroute("**/sample-*.jpg");
  await p.goto(base + "/pages/message-media/");
  await p.evaluate(() => document.fonts.ready);
  const media = await p.evaluate(() => {
    const row = [...document.querySelectorAll('.interspan-message-media[data-layout="row"] > *')].map((el) => el.getBoundingClientRect());
    const sent = [...document.querySelectorAll('.interspan-message-run[data-variant="bubble"] .interspan-message-run-words')];
    return { ratios: row.map((box) => box.width / box.height), heights: row.map((box) => box.height), tiles: document.querySelectorAll('.interspan-message-media[data-count="4"] > *').length,
      rest: document.querySelector(".interspan-message-media-rest").textContent, empty: sent[0].getBoundingClientRect().height,
      over: [...document.querySelectorAll(".interspan-message-media")].filter((el) => el.scrollWidth > el.clientWidth).length };
  });
  for (const ratio of media.ratios) eq(at + " two upright pictures whole", ratio, 0.75, 0.01);
  eq(at + " two upright pictures share a height", media.heights[0], media.heights[1]);
  eq(at + " tiles of six pictures", media.tiles, 4);
  eq(at + " the last tile counts the rest", Number(media.rest), 2);
  eq(at + " no bubble without words", media.empty, 0);
  eq(at + " pictures stay in the column", media.over, 0);
  // An org chart: a picture stands on the middle its lines are drawn to, each level is set in by half a picture and 16, and a row's pictures share a top.
  await p.goto(base + "/pages/org-chart/");
  await p.evaluate(() => document.fonts.ready);
  const chart = await p.evaluate(() => {
    const root = [...document.querySelectorAll(".interspan-org-chart")].find((el) => el.checkVisibility()), mark = (li) => li.querySelector(".interspan-avatar-mark").getBoundingClientRect();
    const line = getComputedStyle(root.querySelector(".interspan-scroll li li li"), "::before"), leaf = root.querySelector(".interspan-scroll li li li"), lead = leaf.parentElement.closest("li"), row = [...lead.parentElement.children];
    return { middle: mark(leaf).top + mark(leaf).height / 2 - leaf.getBoundingClientRect().top - parseFloat(line.height), indent: mark(leaf).left - mark(lead).left - mark(lead).width / 2, tops: new Set(row.map((li) => Math.round(mark(li).top))).size, over: root.querySelector(".interspan-scroll").scrollWidth - root.querySelector(".interspan-scroll").clientWidth, row: row.length, room: root.clientWidth };
  });
  eq(at + " org chart line to the picture's middle", chart.middle, 0);
  eq(at + " org chart indent", chart.indent, 16);
  eq(at + " org chart row", chart.tops, chart.room >= 900 ? 1 : chart.row);
  eq(at + " org chart fits", chart.over, 0);
  // Those who lead together share a top where there is room, and the line from one ends by the next one's picture, on its middle.
  const together = await p.evaluate(() => {
    const roots = [...document.querySelectorAll(".interspan-org-chart")].filter((el) => el.checkVisibility()), root = roots.find((el) => el.querySelectorAll(".interspan-scroll > ul > li").length > 1), leads = [...root.querySelectorAll(".interspan-scroll > ul > li")];
    const mark = (li) => li.querySelector(".interspan-avatar-mark").getBoundingClientRect(), person = leads[0].querySelector(".interspan-org-chart-person"), line = getComputedStyle(person, "::before"), isWide = root.clientWidth >= 900;
    return { isWide, tops: new Set(leads.map((li) => Math.round(mark(li).top))).size, lefts: new Set(leads.map((li) => Math.round(mark(li).left))).size, count: leads.length, gap: mark(leads[1]).left - person.getBoundingClientRect().right, middle: mark(leads[0]).top + mark(leads[0]).height / 2 - person.getBoundingClientRect().top - parseFloat(line.marginTop), over: root.querySelector(".interspan-scroll").scrollWidth - root.querySelector(".interspan-scroll").clientWidth };
  });
  eq(at + " org chart leads share a top", together.tops, together.isWide ? 1 : together.count);
  eq(at + " org chart leads share an edge", together.lefts, together.isWide ? together.count : 1);
  if (together.isWide) {
    eq(at + " org chart line to the next lead", together.gap, 8);
    eq(at + " org chart line on the middle", together.middle, 0);
  }
  eq(at + " org chart leads fit", together.over, 0);
  // A bracket: a match stands on the middle of the two that lead to it, the lines meet there, and only the rounds scroll.
  await p.goto(base + "/pages/bracket/");
  await p.evaluate(() => document.fonts.ready);
  // It scrolls once React runs, which a slow machine gets to after the page has loaded. If it never does, the check below says so.
  await p.waitForFunction(() => { const scroll = [...document.querySelectorAll(".interspan-bracket")].find((el) => el.checkVisibility()).querySelector(".interspan-scroll"); return scroll.scrollWidth === scroll.clientWidth || scroll.scrollLeft > 0; }, null, { timeout: 5000 }).catch(() => {});
  const knockout = await p.evaluate(() => {
    const root = [...document.querySelectorAll(".interspan-bracket")].find((el) => el.checkVisibility()), rounds = [...root.querySelectorAll(".interspan-bracket-round")].map((r) => [...r.querySelectorAll("li")]), middle = (li) => { const b = li.querySelector(".interspan-bracket-match").getBoundingClientRect(); return (b.top + b.bottom) / 2; };
    const off = rounds.slice(1).flatMap((round, i) => round.map((li, k) => Math.abs(middle(li) - (middle(rounds[i][2 * k]) + middle(rounds[i][2 * k + 1])) / 2)));
    const scroll = root.querySelector(".interspan-scroll"), at = root.querySelector('.interspan-bracket-head[data-round="1"]').getBoundingClientRect().left - scroll.getBoundingClientRect().left;
    return { off: Math.max(...off), counts: rounds.map((r) => r.length).join(), at, more: scroll.scrollWidth - scroll.clientWidth, left: scroll.scrollLeft, page: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  eq(at + " bracket matches on the middle", knockout.off, 0);
  eq(at + " bracket rounds halve", knockout.counts, "8,4,2,1");
  if (knockout.more > 0) eq(at + " bracket opens where it has got to", Math.round(knockout.at) === 12 || Math.round(knockout.left) === knockout.more, true);
  eq(at + " bracket keeps the page still", knockout.page, 0);
  // Whoever won has room between the rounds' names and the final.
  const crowned = await p.evaluate(() => [...document.querySelectorAll(".interspan-bracket-champion")].filter((el) => el.checkVisibility()).map((el) => {
    const box = el.getBoundingClientRect(), final = el.parentElement.querySelector(".interspan-bracket-match").getBoundingClientRect(), head = el.closest(".interspan-bracket-rounds").querySelector('.interspan-bracket-head[data-side="final"]').getBoundingClientRect();
    return box.height > 0 && box.top >= head.bottom && box.bottom <= final.top;
  }));
  eq(at + " bracket has room for whoever won", crowned.length > 0 && crowned.every(Boolean), true);
  const meets = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".interspan-bracket[data-champion]")].filter((el) => el.checkVisibility()).flatMap((root) => {
    const rounds = [...root.querySelectorAll(".interspan-bracket-round")].map((r) => [...r.querySelectorAll(".interspan-bracket-match")].map((el) => { const box = el.getBoundingClientRect(); return (box.top + box.bottom) / 2; }));
    return rounds.slice(1).flatMap((round, i) => round.map((middle, k) => Math.abs(middle - (rounds[i][2 * k] + rounds[i][2 * k + 1]) / 2)));
  })));
  eq(at + " bracket under whoever won on the middle", meets, 0);
  // What stands after a speaker's name is 12 from it whichever side they speak from, and an honor's plate is on the name's middle.
  await p.goto(base + "/pages/message-run/");
  await p.evaluate(() => document.fonts.ready);
  const after = await p.evaluate(() => [...document.querySelectorAll(".interspan-message-run-author")].filter((el) => el.checkVisibility()).flatMap((el) => {
    const meta = el.closest(".interspan-message-run-who").querySelector(".interspan-avatar-marks, .interspan-message-run-meta");
    if (!meta || el.closest('[data-role="assistant"]')) return [];
    const plate = meta.querySelector(".interspan-award-plate"), name = (el.querySelector(".interspan-message-run-name") ?? el).getBoundingClientRect(), box = (plate ?? meta).getBoundingClientRect();
    return [{ gap: Math.max(box.left - name.right, name.left - box.right), off: plate ? Math.abs(box.top + box.height / 2 - name.top - name.height / 2) : 0, isUnder: box.top >= name.bottom }];
  }));
  // A person's line stays one line however short it is: the name, what they wear with a streak's days beside its flame, and the time.
  await p.goto(base + "/pages/award/");
  await p.evaluate(() => document.fonts.ready);
  eq(at + " a person's line never parts", await p.evaluate(() => {
    const run = [...document.querySelectorAll(".interspan-message-run")].find((el) => el.checkVisibility() && el.querySelector(".interspan-award-beside")), apart = [];
    const middle = (el) => { const box = el.getBoundingClientRect(); return box.top + box.height / 2; };
    for (let width = 400; width >= 232; width -= 12.3) {
      run.style.inlineSize = `${width}px`;
      const parts = [...run.querySelectorAll(".interspan-message-run-name, .interspan-avatar-marks .interspan-award-art, .interspan-award-beside, .interspan-message-run-meta")];
      if (parts.some((el) => Math.abs(middle(el) - middle(parts[0])) > 1.5) || run.scrollWidth > run.clientWidth + 1) apart.push(Math.round(width));
    }
    // A hair too short, as fractions of a pixel make it in some windows.
    const streak = run.querySelector(".interspan-award:has(> .interspan-award-beside)");
    streak.style.inlineSize = `${streak.getBoundingClientRect().width - 0.5}px`;
    if (Math.abs(middle(streak.querySelector(".interspan-award-beside")) - middle(streak.querySelector("svg"))) > 1.5) apart.push("a hair");
    return apart.join(", ");
  }), "");
  await p.goto(base + "/pages/message-run/");
  // What a message answers is one line over its run, outside the bubble, and ends within the column however long its words are.
  const quotes = await p.evaluate(() => [...document.querySelectorAll(".interspan-message-run > .interspan-message-quote")].map((el) => {
    const box = el.getBoundingClientRect(), run = el.parentElement.getBoundingClientRect();
    return { height: box.height, over: el.parentElement.querySelector(".interspan-message-run-main").getBoundingClientRect().top - box.bottom, out: Math.max(0, run.left - box.left, box.right - run.right) };
  }));
  eq(at + " quotes over a message", quotes.length, 2);
  for (const quote of quotes) {
    eq(at + " a quote is one line", quote.height, 24);
    eq(at + " a quote stands close over its message", quote.over, 4);
    eq(at + " a quote stays in the column", quote.out, 0);
  }
  eq(at + " words after a speaker's name", after.length, 10);
  for (const [i, { gap, off, isUnder }] of after.entries()) {
    // On a phone a long plate goes to a line of its own.
    if (isUnder && width < 640) continue;
    eq(`${at} after name ${i} gap`, gap, 12);
    eq(`${at} after name ${i} off its middle`, Number(off <= 1), 1);
  }
  // A workspace can answer a missing profile photo with 204. Exercise both states in the same demo.
  const missingPhoto = colorScheme === "dark";
  if (missingPhoto) await p.route("**/icon.svg", route => route.fulfill({ status: 204 }));
  await p.goto(base + "/demos/chat/");
  await p.evaluate(() => document.fonts.ready);
  const photo = p.locator(".interspan-message-run-avatar img").first();
  await p.waitForFunction(() => document.querySelector(".interspan-message-run-avatar img")?.complete);
  await photo.waitFor({ state: missingPhoto ? "hidden" : "visible", timeout: 3000 });
  eq(at + " avatar shows only loaded images", await photo.evaluate(img => Number(img.naturalWidth > 0)), Number(!missingPhoto));
  eq(at + " avatar keeps initials", await photo.evaluate(img => Number(img.parentElement.textContent === "PK")), 1);
  const metrics = () => p.evaluate(() => {
    const r = (selector) => document.querySelector(selector).getBoundingClientRect();
    const content = r(".interspan-agent-workspace-content"), prompt = r(".interspan-agent-workspace-prompt");
    const canvas = document.querySelector("[data-interspan-canvas]");
    const cs = (selector) => getComputedStyle(document.querySelector(selector));
    return {
      x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight,
      contentX: content.x, contentWidth: content.width, promptX: prompt.x, promptWidth: prompt.width,
      promptTop: prompt.top, promptBottom: prompt.bottom, scrollTop: canvas.scrollTop,
      toolbarRule: parseFloat(cs(".interspan-app-frame-bar").borderBottomWidth), footerRule: parseFloat(cs(".interspan-app-frame-status").borderTopWidth),
      referenceRule: parseFloat(cs(".interspan-chat-reference").borderTopWidth),
      toolRule: parseFloat(cs(".interspan-toolchain").borderTopWidth),
      runs: document.querySelectorAll(".interspan-message-run").length,
      avatars: document.querySelectorAll(".interspan-message-run-avatar").length,
      items: document.querySelectorAll(".interspan-message-run-item").length,
      youMark: document.querySelector('.interspan-message-run[data-variant="bubble"] .interspan-avatar-mark').textContent,
    };
  });
  const before = await metrics();
  eq(`${at} window x`, before.x, 0);
  eq(`${at} window y`, before.y, 0);
  eq(`${at} transcript/prompt start`, before.contentX, before.promptX);
  eq(`${at} transcript/prompt width`, before.contentWidth, before.promptWidth);
  // A table's own room and a small button's touch area reach past the edge, and neither lets anything slide sideways.
  const slid = await p.evaluate(() => {
    const table = document.createElement("div");
    table.className = "interspan-table-wrap interspan-scroll";
    table.innerHTML = '<table class="interspan-table"><tbody><tr><td>Plan</td></tr></tbody></table>';
    document.querySelector(".interspan-agent-workspace-content").append(table);
    const button = document.createElement("button");
    button.className = "interspan-button";
    Object.assign(button.dataset, { variant: "plain", size: "small", iconOnly: "" });
    button.style.cssText = "position: absolute; inset-inline-end: -6px";
    const bar = document.querySelector(".interspan-app-frame-bar");
    bar.style.position = "relative";
    bar.append(button);
    const by = ["[data-interspan-canvas]", ".interspan-app-frame-bar"].map((selector) => {
      const el = document.querySelector(selector), style = getComputedStyle(el);
      return style.overflowX === "hidden" ? 0 : el.scrollWidth - el.clientWidth;
    });
    table.remove();
    button.remove();
    bar.style.position = "";
    return by;
  });
  eq(`${at} work slides sideways`, slid[0], 0);
  eq(`${at} bar slides sideways`, slid[1], 0);
  eq(`${at} toolbar rules`, before.toolbarRule, 0);
  eq(`${at} footer rules`, before.footerRule, 0);
  // Force a title wrap in the space available to a link inside a narrow reply.
  const linked = await p.locator(".interspan-chat-reference").first().evaluate(reference => {
    const css = reference.style.cssText;
    reference.style.inlineSize = "100px";
    const icon = reference.querySelector("svg").getBoundingClientRect();
    const title = reference.querySelector(".interspan-chat-reference-title");
    const range = document.createRange();
    range.selectNodeContents(title.lastChild);
    const first = range.getClientRects()[0];
    const aligned = Math.abs(icon.y + icon.height / 2 - first.y - first.height / 2) < 3;
    const contained = reference.scrollWidth <= reference.clientWidth + 1;
    reference.style.cssText = css;
    return { aligned, contained };
  });
  eq(`${at} link icon beside first line`, Number(linked.aligned), 1);
  eq(`${at} wrapped link fits`, Number(linked.contained), 1);
  eq(`${at} reference card rules`, before.referenceRule, 0);
  eq(`${at} tool feed rules`, before.toolRule, 0);
  const besideName = await p.evaluate(() => [...document.querySelectorAll(".interspan-message-run:has(.interspan-message-run-avatar)")].map((run) => {
    const middle = (el) => { const box = el.getBoundingClientRect(); return box.y + box.height / 2; };
    return Math.abs(middle(run.querySelector(".interspan-avatar-mark")) - middle(run.querySelector(".interspan-message-run-author")));
  }));
  eq(`${at} pictures centered on their names`, Math.max(...besideName), 0);
  eq(`${at} one avatar unless hidden`, before.avatars, before.runs - 1);
  const assistant = p.locator('.interspan-message-run[data-role="assistant"][data-hide-avatar]');
  eq(`${at} hidden avatar keeps author link`, await assistant.locator("a.interspan-message-run-author").count(), 1);
  eq(`${at} no avatar gutter`, (await assistant.locator(".interspan-message-run-body").first().boundingBox()).x, before.contentX);
  // A toolbar must contain its controls at every heading size.
  const contained = await p.locator(".interspan-heading").first().evaluate((original) => {
    const heading = original.cloneNode(true);
    const actions = heading.querySelector(".interspan-heading-actions");
    actions.prepend(actions.firstElementChild.cloneNode(true));
    actions.firstElementChild.querySelector(".interspan-button-label").textContent = "Resume";
    heading.querySelector(".interspan-heading-title").textContent = "Fails at the limit";
    const description = document.createElement("p");
    description.className = "interspan-heading-description";
    description.textContent = "This failed";
    heading.append(description);
    original.after(heading);
    const results = ["display", "title", "heading"].map((size) => {
      heading.dataset.size = size;
      // The bar clips, so it holds them whole. On a phone they overhang the heading itself.
      const bounds = heading.closest(".interspan-app-frame-bar").getBoundingClientRect();
      return [...actions.children].every((button) => {
        const r = button.getBoundingClientRect();
        return r.top >= bounds.top && r.bottom <= bounds.bottom && r.left >= bounds.left && r.right <= bounds.right;
      });
    });
    heading.remove();
    return results;
  });
  for (const [index, fits] of contained.entries()) eq(`${at} bar contains actions of heading ${index}`, Number(fits), 1);
  if (width >= 1100) {
    const starts = await p.locator(".interspan-sidebar").evaluate((sidebar) => {
      const left = (selector) => sidebar.querySelector(selector).getBoundingClientRect().left;
      return [left(".interspan-command-trigger-label"), left(".interspan-button-label"),
        left(".interspan-nav-icon + span"), left(".interspan-nav-icon + .interspan-apps-name")];
    });
    for (const x of starts.slice(1)) eq(`${at} sidebar icon label alignment`, x, starts[0]);
  }
  // The default shape stays square across hero and chat composers, icon buttons and outgoing messages.
  const radii = await p.locator(".interspan-promptbox").first().evaluate((box) => {
    const probe = box.cloneNode(true);
    const icon = probe.querySelector(".interspan-button");
    icon.setAttribute("data-icon-only", "");
    const radius = (el) => getComputedStyle(el).borderTopLeftRadius;
    const bubble = radius(document.querySelector('.interspan-message-run[data-variant="bubble"] .interspan-message-run-body'));
    box.after(probe);
    const chat = [radius(probe), radius(icon)];
    document.querySelector(".interspan-page-main").append(probe);
    const plain = radius(probe);
    probe.dataset.variant = "hero";
    const hero = [radius(probe), radius(icon)];
    probe.remove();
    return { chat, hero, plain, bubble };
  });
  eq(at + " square chat controls", Number([radii.plain, radii.bubble, ...radii.chat, ...radii.hero].every((r) => r === "0px")), 1);
  // The focused text area changes the border. A toolbar button has its own outline instead.
  if (width === 1440 || width === 390) {
    const box = p.locator(".interspan-promptbox");
    const input = box.locator("textarea");
    const resting = await box.evaluate((el) => getComputedStyle(el).borderColor);
    const singleCue = () => box.evaluate(async (el, idle) => {
      await Promise.allSettled(el.getAnimations().map((a) => a.finished));
      const frame = getComputedStyle(el);
      const active = document.activeElement;
      if (!el.contains(active) || frame.boxShadow !== "none" || frame.outlineStyle !== "none") return false;
      const outlined = getComputedStyle(active).outlineStyle !== "none";
      return active.matches("textarea") ? !outlined && frame.borderColor !== idle
        : active.matches("button") && outlined && frame.borderColor === idle;
    }, resting);
    await input.focus();
    eq(at + " prompt programmatic focus", Number(await singleCue()), 1);
    await input.blur();
    await input.click();
    eq(at + " prompt pointer focus", Number(await singleCue()), 1);
    await p.keyboard.press("Tab");
    eq(at + " prompt action focus", Number(await singleCue()), 1);
    const excess = await p.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return Math.max(0, parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset));
    });
    eq(at + " keyboard ring stays within the action", excess, 0);
    await p.keyboard.press("Shift+Tab");
    eq(at + " prompt keyboard focus", Number(await singleCue()), 1);
    await input.blur();
    const bar = box.locator(".interspan-promptbox-bar");
    const containedTargets = await bar.locator(".interspan-button").evaluateAll(buttons => buttons.length > 0 &&
      buttons.every(button => {
        const style = getComputedStyle(button, "::after");
        return style.content === "none" || [style.top, style.right, style.bottom, style.left].every(value => parseFloat(value) >= 0);
      }));
    eq(at + " composer actions stay within their cells", Number(containedTargets), 1);
    const position = await bar.evaluate((el) => ({ x: 2, y: el.clientHeight - 2 }));
    await bar.click({ position });
    eq(at + " prompt toolbar space focuses input", Number(await input.evaluate((el) => document.activeElement === el)), 1);
    await input.blur();
    await box.click({ position: { x: 0, y: 1 } });
    eq(at + " prompt frame focuses input", Number(await input.evaluate((el) => document.activeElement === el)), 1);
    await input.blur();
  }
  const outgoing = await p.locator('.interspan-message-run[data-variant="bubble"]').evaluate((run) => {
    const right = (el) => el.getBoundingClientRect().right;
    return {
      avatar: right(run.querySelector(".interspan-message-run-avatar")),
      textEdge: right(run.querySelector(".interspan-message-run-main")),
      bodies: [...run.querySelectorAll(".interspan-message-run-body")].map(right),
    };
  });
  eq(`${at} outgoing avatar on reading edge`, outgoing.avatar, before.contentX + before.contentWidth);
  for (const edge of outgoing.bodies) eq(`${at} grouped message ends`, edge, outgoing.textEdge);
  checks++;
  if (before.youMark !== "AL" || before.items <= before.runs || before.promptTop < 0 || before.promptBottom > 900) fails.push(`${at}: grouped identity or fixed prompt failed`);
  await p.locator("[data-interspan-canvas]").evaluate((el) => { el.scrollTop = el.scrollHeight; });
  eq(`${at} fixed composer while scrolling`, (await metrics()).promptTop, before.promptTop);
  await p.getByRole("button", { name: "Details", exact: true }).click();
  await p.getByRole("heading", { name: "Conversation", exact: true }).waitFor();
  const docked = await metrics();
  eq(`${at} docked alignment`, docked.promptX, docked.contentX);
  eq(`${at} docked measure`, docked.promptWidth, docked.contentWidth);
  const side = await p.locator(".interspan-inspector").boundingBox();
  if (width >= 1100) {
    checks++;
    if (docked.promptX + docked.promptWidth > side.x + 1) fails.push(`${at}: inspector covers composer`);
    eq(`${at} no horizontal panning`, await p.locator("[data-interspan-canvas]").evaluate((el) => el.scrollWidth - el.clientWidth), 0);
  } else {
    eq(`${at} full width inspector`, side.width, width);
    await p.keyboard.press("Shift+Tab");
    eq(`${at} keeps backward focus`, await p.locator(".interspan-inspector").evaluate((el) => Number(el.contains(document.activeElement))), 1);
    await p.keyboard.press("Tab");
  }
  const density = await p.locator(".interspan-inspector-section").first().evaluate((el) => {
    const s = getComputedStyle(el); return { padding: parseFloat(s.paddingTop), gap: parseFloat(s.rowGap) };
  });
  eq(`${at} inspector section padding`, density.padding, spaceAt(24, width));
  eq(`${at} inspector name/content step`, density.gap, spaceAt(16, width));
  const compact = await p.locator('.interspan-inspector').evaluate((el) => {
    const list = el.querySelector('.interspan-list[data-variant="plain"]'), item = list.firstElementChild;
    const form = el.querySelector('.interspan-form[data-density="compact"]');
    return { listGap: parseFloat(getComputedStyle(list).rowGap), itemInset: parseFloat(getComputedStyle(item).paddingInlineStart), itemRule: parseFloat(getComputedStyle(item).borderTopWidth), actionsGap: parseFloat(getComputedStyle(form.querySelector('.interspan-form-actions')).marginTop) };
  });
  eq(`${at} plain people list step`, compact.listGap, spaceAt(8, width));
  eq(`${at} plain people list inset`, compact.itemInset, 0);
  eq(`${at} plain people list rules`, compact.itemRule, 0);
  eq(`${at} compact comment action step`, compact.actionsGap, spaceAt(16, width));
  await p.locator(".interspan-inspector").evaluate((panel) => {
    const dialog = document.createElement("dialog");
    dialog.append(document.createElement("button"));
    panel.append(dialog);
    dialog.showModal();
  });
  await p.keyboard.press("Escape");
  await p.locator(".interspan-inspector > dialog[open]").waitFor({ state: "hidden" });
  eq(`${at} Escape only closes the preview`, await p.locator(".interspan-inspector").count(), 1);
  eq(`${at} inspector keyboard focus`, await p.locator(".interspan-inspector").evaluate((el) => Number(el.contains(document.activeElement))), 1);
  await p.keyboard.press("Escape");
  await p.locator(".interspan-inspector").waitFor({ state: "hidden" });
  eq(`${at} restores details focus`, await p.getByRole("button", { name: "Details", exact: true }).evaluate((el) => Number(el === document.activeElement)), 1);
  await p.getByRole("textbox", { name: "Message", exact: true }).fill("Keep this in the conversation.");
  await p.getByRole("textbox", { name: "Message", exact: true }).press("Enter");
  await p.getByText("Keep this in the conversation.", { exact: true }).waitFor();
  eq(`${at} sent new run`, (await metrics()).runs, before.runs + 1);
  const sent = p.getByRole("article", { name: "You", exact: true });
  eq(`${at} no sender row or avatar`, await sent.locator(".interspan-message-run-head, .interspan-message-run-avatar").count(), 0);
  const sentBody = sent.locator(".interspan-message-run-body");
  const body = await sentBody.boundingBox();
  eq(`${at} bubble right edge`, body.x + body.width, before.contentX + before.contentWidth);
  eq(`${at} outgoing corner`, await sentBody.evaluate((el) => parseFloat(getComputedStyle(el).borderRadius)), 0);
  const runHeight = (await sent.boundingBox()).height;
  await sentBody.hover();
  eq(`${at} hover keeps run height`, (await sent.boundingBox()).height, runHeight);
  eq(`${at} action strip follows body`, await sent.evaluate(el => {
    const strip = el.querySelector(".interspan-message-run-actions").getBoundingClientRect();
    return Number(strip.top >= el.querySelector(".interspan-message-run-body").getBoundingClientRect().bottom
      && strip.bottom <= el.getBoundingClientRect().bottom + 0.5);
  }), 1);
  eq(`${at} chat prompt corner`, await p.locator(".interspan-promptbox").evaluate((el) => parseFloat(getComputedStyle(el).borderRadius)), 0);
  const action = sent.getByRole("button", { name: "Message actions" });
  await p.mouse.move(0, 0);
  const actionFill = () => action.evaluate(async (button) => {
    await Promise.allSettled(button.getAnimations().map((a) => a.finished));
    return getComputedStyle(button).backgroundColor;
  });
  eq(at + " compact hover action", (await action.boundingBox()).width, 24);
  eq(at + " contained action strip", await sent.evaluate(el => {
    const strip = el.querySelector(".interspan-message-run-actions").getBoundingClientRect();
    const run = el.getBoundingClientRect();
    return Number(strip.left >= run.left && strip.right <= run.right);
  }), 1);
  const idleFill = await actionFill();
  eq(at + " quiet action", Number(idleFill === "rgba(0, 0, 0, 0)"), 1);
  await action.focus();
  eq(at + " keyboard action highlight", Number(await actionFill() !== idleFill), 1);
  eq(`${at} keyboard reveals actions`, await sent.locator(".interspan-message-run-actions").evaluate((el) => Number(getComputedStyle(el).opacity)), 1);
  await p.keyboard.press("Enter");
  await p.getByRole("menuitem", { name: "Reuse" }).waitFor();
  await p.keyboard.press("Enter");
  eq(`${at} reuses message`, Number(await p.getByRole("textbox", { name: "Message", exact: true }).inputValue() === "Keep this in the conversation."), 1);
  checks++;
  if (width < 1100) await p.getByRole("button", { name: /^Menu/ }).click();
  const unreadLink = p.getByRole("link", { name: /#engineering.*Unread/ });
  const mark = await unreadLink.evaluate((link) => {
    const badge = link.querySelector('.interspan-badge[data-tone="unread"]');
    const dot = getComputedStyle(badge, "::before");
    const probe = document.createElement("span");
    probe.style.color = "var(--interspan-color-blue)";
    link.append(probe);
    const result = {
      square: badge.offsetWidth === badge.offsetHeight && dot.width === dot.height && parseFloat(dot.width) > 0 && dot.borderRadius === "0px",
      blue: ["Top", "Right", "Bottom", "Left"].every((side) => dot[`border${side}Color`] === getComputedStyle(probe).color && dot[`border${side}Width`] === dot.borderTopWidth),
      strong: getComputedStyle(link).fontWeight === getComputedStyle(link).getPropertyValue("--interspan-font-weight-unread").trim(),
    };
    probe.remove();
    return result;
  });
  eq(at + " unread marker and title", Number(mark.square && mark.blue && mark.strong), 1);
  const urgentLink = p.getByRole("link", { name: /Review the empty state.*Needs you/ });
  await urgentLink.waitFor();
  checks++;
  if (!await urgentLink.locator(".interspan-badge").isVisible()) fails.push(`${at}: status is not readable beside its nav row`);
  const navBadge = await urgentLink.evaluate((el) => {
    const label = el.querySelector('span:not([class])').getBoundingClientRect(), badge = el.querySelector('.interspan-nav-badge').getBoundingClientRect(), row = el.getBoundingClientRect();
    return { labelRight: label.right, badgeLeft: badge.left, badgeRight: badge.right, rowRight: row.right, flex: getComputedStyle(el).display };
  });
  checks++;
  if (navBadge.flex !== "flex" || navBadge.labelRight > navBadge.badgeLeft || navBadge.badgeRight > navBadge.rowRight) fails.push(`${at}: status badge overlaps its navigation title or clips`);
  if (errors.length) fails.push(`${at}: ${errors.join("; ")}`);
  await ctx.close();
}
// The invisible part of each button also has to fit the message, in both directions.
for (const width of [320, 390, 768, 1100, 1440]) {
  const p = await b.newPage({ viewport: { width, height: 820 }, hasTouch: width < 1100 });
  await p.goto(base + "/demos/chat/");
  await p.locator(".interspan-command-trigger-keys[data-ready]").first().waitFor({ state: "attached" });
  const input = p.getByRole("textbox", { name: "Message", exact: true });
  if (width >= 1100) await p.getByRole("button", { name: "Details", exact: true }).click();
  await input.fill("Message actions");
  await input.press("Enter");
  const actions = p.locator(".interspan-message-run-actions").last();
  if (width < 1100) {
    // The tooltip introduces an anchor between the thread slot and its icon button.
    const replyFits = await actions.evaluate((actions) => {
      const slot = document.createElement("span");
      slot.className = "interspan-message-run-thread";
      const anchor = document.createElement("span");
      anchor.className = "interspan-floating-anchor";
      const button = document.createElement("button");
      button.className = "interspan-button";
      button.dataset.iconOnly = "";
      button.dataset.size = "small";
      anchor.append(button);
      slot.append(anchor);
      actions.before(slot);
      const bounds = slot.getBoundingClientRect(), rect = button.getBoundingClientRect();
      const hit = getComputedStyle(button, "::after");
      const left = rect.left + parseFloat(hit.left), right = rect.right - parseFloat(hit.right);
      slot.remove();
      return left >= bounds.left - 0.5 && right <= bounds.right + 0.5 && right - left >= 44;
    });
    eq(width + " thread reply with tooltip contains full hit area", Number(replyFits), 1);
  }
  const fits = await actions.evaluate((strip) => {
    const opener = strip.querySelector("button");
    for (let i = 0; i < 7; i++) strip.append(opener.cloneNode(true));
    const row = strip.getBoundingClientRect();
    return [...strip.querySelectorAll("button")].every((button) => {
      const hit = getComputedStyle(button, "::after"), rect = button.getBoundingClientRect();
      return rect.left + parseFloat(hit.left) >= row.left - 0.5 && rect.right - parseFloat(hit.right) <= row.right + 0.5;
    });
  });
  eq(width + " message action targets contained", Number(fits), 1);
  await p.close();
}
// Compact form density changes group spacing only. Standalone forms retain their existing 24/40 rhythm.
for (const width of [1440, 390]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  await p.goto(base + "/pages/form/");
  const forms = await p.locator('.interspan-form').evaluateAll((els) => els.map((el) => {
    const style = (selector) => getComputedStyle(el.querySelector(selector));
    return { density: el.dataset.density, fields: parseFloat(style('.interspan-form-fields').rowGap), actions: parseFloat(style('.interspan-form-actions').marginTop), note: el.querySelector('.interspan-form-note') ? parseFloat(style('.interspan-form-note').marginTop) : null, label: parseFloat(style('.interspan-field > label').marginBottom), hint: el.querySelector('.interspan-field-hint') ? parseFloat(style('.interspan-field-hint').marginTop) : null };
  }));
  for (const [index, form] of forms.entries()) {
    const compact = form.density === "compact", at = `${width} Form ${index}`;
    eq(`${at} field step`, form.fields, spaceAt(compact ? 16 : 24, width));
    eq(`${at} action step`, form.actions, spaceAt(compact ? 16 : 40, width));
    eq(`${at} label step`, form.label, spaceAt(12, width));
    if (form.note !== null) eq(`${at} note step`, form.note, spaceAt(compact ? 12 : 24, width));
    if (form.hint !== null) eq(`${at} hint step`, form.hint, spaceAt(8, width));
  }
  await p.close();
}
// Let the browser convert the palette to sRGB and composite translucent badge fills before measuring text contrast.
for (const colorScheme of ["light", "dark"]) {
  const p = await b.newPage({ colorScheme });
  const checkContrast = async (label, el, surface = "bg") => {
    const ratio = await el.evaluate((el, surface) => {
      const style = getComputedStyle(el);
      const text = el.hasAttribute("placeholder") ? getComputedStyle(el, "::placeholder") : style;
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const paint = (color) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
      };
      const luminance = () => {
        const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (byte) => {
          const c = byte / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      paint(style.getPropertyValue("--interspan-color-" + surface));
      paint(style.backgroundColor);
      const bg = luminance();
      ctx.globalAlpha = Number(text.opacity);
      paint(text.color);
      const fg = luminance();
      return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
    }, surface);
    checks++;
    if (!(ratio >= 4.5)) fails.push(`${colorScheme} ${label} on ${surface}: ${ratio.toFixed(2)}:1 (want 4.5:1)`);
  };
  await p.goto(base + "/pages/badge/");
  for (const tone of ["neutral", "success", "warning", "error"]) {
    const badge = p.locator(`.interspan-badge[data-tone="${tone}"]`).first();
    if (tone !== "neutral") {
      const colored = await badge.evaluate(el => getComputedStyle(el).color !== getComputedStyle(el.parentElement).color);
      eq(`${colorScheme} ${tone} badge keeps its own color`, Number(colored), 1);
    }
    for (const surface of ["bg", "bg-raised", "bg-subtle", "bg-subtle-hover", "bg-selected"]) {
      await checkContrast(tone + " badge", badge, surface);
    }
  }
  await p.goto(base + "/pages/field/");
  await p.addStyleTag({ content: "* { transition: none !important }" });
  for (const selector of ["input[placeholder]", "textarea[placeholder]", 'select:has(option[value=""]:checked)', ".interspan-field-date"]) {
    const field = p.locator(".interspan-field " + selector).first();
    if (selector === ".interspan-field-date") await field.evaluate(el => el.setAttribute("data-empty", ""));
    await checkContrast(selector + " placeholder", field);
    await field.hover();
    await checkContrast(selector + " placeholder on hover", field);
  }
  await p.goto(base + "/pages/writing/");
  await checkContrast("Writing placeholder", p.locator(".interspan-writing[placeholder]").first());
  await p.goto(base + "/pages/picker/");
  await p.locator(".interspan-picker").filter({ hasText: "Providers" }).first().click();
  await checkContrast("Picker search", p.locator(".interspan-picker-search:visible").first(), "bg-raised");
  await p.close();
}
await measureOverlays(b, base, eq);
await measureRows(b, base, eq);
await measureBehavior(b, (what, got, want) => eq(got === want ? what : `${what}, got "${got}"`, Number(got === want), 1));
await measureSurfaces(b, base, eq);
await measureGlyphs(b, base, eq);
await measureLines(b, base, eq);
await measureLetters(b, base, eq, [...pages.filter((path) => path.startsWith("/pages/")), ...blockViews], t.font);
await measureTargets(b, base, eq);
await measureCuts(b, base, eq);
await b.close();
server.close();
if (fails.length) {
  console.error(fails.join("\n"));
  console.error(`\n${fails.length} of ${checks} measures are off.`);
  process.exit(1);
}
// The home page prints this count, so it is never typed by hand.
await writeFile(new URL("../site/measure.json", import.meta.url), `${JSON.stringify({ measures: checks })}\n`);
console.log(`measure: ${checks} measures match the tokens`);
