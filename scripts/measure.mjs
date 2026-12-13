// Measures the built site in a browser and fails when a rendered value is not its token.
// It serves site/out itself. Run `npm run measure` after a build.
import { createServer } from "node:http";
import { execSync } from "node:child_process";
import { readFile } from "node:fs/promises";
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

const pages = ["/", "/skills/", ...["typography", "emphasis", "motion", "interaction", "stability"].map((n) => `/skills/${n}/`), "/pages/", ...["install", "color", "type", "space", "layout", "motion", "mode", "accordion", "button", "callout", "code", "contents", "dialog", "field", "figure", "figures", "link", "list", "page", "prose", "quote", "rows", "sidenote", "table", "tabs", "tooltip", "tiles", "steps", "code-group", "select", "picker", "checkbox", "radio-group", "pager", "breadcrumb", "clauses", "call-to-action", "link-card", "link-row"].map((n) => `/pages/${n}/`)];
const fails = [];
let checks = 0;
const eq = (what, got, want, tol = 0.51) => {
  checks++;
  if (Math.abs(got - want) > tol) fails.push(`${what}: ${got} (want ${want})`);
};

// What a token is at a window width: the unit follows the window on a desktop and is fixed under it.
const unitAt = (w) => (w >= t.breakpoint.desktop ? Math.min(t.unit.max, Math.max(t.unit.min, (w * t.unit.vw) / 100)) : t.unit.touch);
const fontAt = (name, w) => {
  const f = t.font[name];
  return w >= t.breakpoint.desktop ? Math.min(f.cap ?? Infinity, Math.max(f.floor, (f.desktop[0] / t.unit.value) * unitAt(w))) : f.touch;
};
const spaceAt = (n, w) => (n / t.unit.value) * unitAt(w);
const controlAt = (k, w) => {
  const c = t.control[k];
  const label = fontAt(c.font, w);
  return c.em
    ? { height: Math.max(t.size.target.value - 2 * Math.floor((t.size.target.value - spaceAt(c.height, w)) / 2), c.em.height * label), padding: Math.max(spaceAt(c.padding, w), c.em.padding * label), font: label }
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
      const lead = h1.nextElementSibling;
      const wide = main.hasAttribute("data-wide");
      const h2 = document.querySelector("section > h2");
      const header = document.querySelector(".interspan-header");
      const name = document.querySelector(".interspan-header-home .interspan-text");
      return {
        wide,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        mainLeft: r(main).left, mainRight: r(main).right, bar: r(document.querySelector(".interspan-header")).height,
        h1: { size: parseFloat(cs(h1).fontSize), weight: +cs(h1).fontWeight, bottom: r(h1).bottom },
        leadTop: r(lead).top, leadSize: parseFloat(cs(lead).fontSize),
        ...(h2 ? {
          h2Size: parseFloat(cs(h2).fontSize), h2Top: r(h2).top, h2NextTop: r(h2.nextElementSibling.matches('.interspan-table-wrap') ? h2.nextElementSibling.firstElementChild : h2.nextElementSibling).top, h2Bottom: r(h2).bottom,
          sectionGap: r(h2.parentElement).top - r(h2.parentElement.previousElementSibling).bottom,
        } : {}),
        headerTop: r(header).top, headerBottom: r(header).bottom, nameTop: r(name).top, nameBottom: r(name).bottom,
        buttons: [...document.querySelectorAll(".interspan-button:not([data-full-width])")].filter((el) => el.checkVisibility()).map((el) => ({
          size: el.dataset.size, h: r(el).height, pad: parseFloat(cs(el).paddingLeft), padR: parseFloat(cs(el).paddingRight),
          font: parseFloat(cs(el).fontSize), weight: +cs(el).fontWeight, radius: parseFloat(cs(el).borderRadius),
          tap: el.dataset.size === "small" ? r(el).height - parseFloat(cs(el, "::after").top) - parseFloat(cs(el, "::after").bottom) : r(el).height,
        })),
        inputs: [...document.querySelectorAll(".interspan-field input")].filter((el) => el.offsetParent).map((el) => ({ size: el.closest(".interspan-field").dataset.size ?? "large", height: r(el).height })),
        tabs: [...document.querySelectorAll(".interspan-tab")].map((el) => r(el).height),
        rules: [...document.querySelectorAll(".interspan-table tbody td")].slice(0, 6).map((el) => parseFloat(cs(el).borderTopWidth)),
      };
    });
    eq(`${at} sideways overflow`, m.overflow, 0);
    const L = mode === "desktop" ? Object.fromEntries(Object.entries(t.layout.desktop).map(([k, v]) => [k, spaceAt(v, width)])) : t.layout[mode];
    eq(`${at} bar height`, m.bar, spaceAt(t.size.header.value, width));
    if (m.wide) {
      eq(`${at} page starts on the margin`, m.mainLeft, L.margin);
      eq(`${at} page ends on the margin`, width - m.mainRight, L.margin);
    } else if (mode === "desktop") {
      const col = (width - 2 * L.margin - 3 * L.gutter) / 4;
      eq(`${at} document starts on column 2`, m.mainLeft, L.margin + col + L.gutter);
      eq(`${at} document ends on column 3`, m.mainRight, L.margin + 3 * col + 2 * L.gutter);
    } else {
      eq(`${at} margin`, m.mainLeft, L.margin);
    }
    eq(`${at} head size`, m.h1.size, fontAt("display", width));
    eq(`${at} head weight`, m.h1.weight, t.font.display.weight, 0);
    eq(`${at} lead size`, m.leadSize, fontAt("lead", width));
    eq(`${at} head to lead`, m.leadTop - m.h1.bottom, spaceAt(24, width));
    if (m.h2Size) eq(`${at} section heading size`, m.h2Size, fontAt("heading", width));
    if (!m.wide && m.h2Size) eq(`${at} section gap`, m.sectionGap, spaceAt(64, width));
    if (m.h2Size) eq(`${at} heading to content`, m.h2NextTop - m.h2Bottom, spaceAt(24, width));
    eq(`${at} name centered in the header`, (m.headerTop + m.headerBottom) / 2 - (m.nameTop + m.nameBottom) / 2, 0);
    for (const [i, bn] of m.buttons.entries()) {
      const c = controlAt(bn.size, width);
      eq(`${at} button ${i} ${bn.size} height`, bn.h, c.height, 0.05);
      eq(`${at} button ${i} padding`, bn.pad, c.padding, 0.05);
      eq(`${at} button ${i} padding right`, bn.padR, c.padding, 0.05);
      eq(`${at} button ${i} label size`, bn.font, c.font, 0.05);
      eq(`${at} button ${i} weight`, bn.weight, 500, 0);
      eq(`${at} button ${i} corner`, bn.radius, 0, 0);
      eq(`${at} button ${i} touch target`, bn.tap, Math.max(t.size.target.value, c.height), 0.05);
    }
    for (const i of m.inputs) eq(`${at} ${i.size} input height`, i.height, controlAt(i.size, width).height, 0.05);
    for (const h of m.tabs) eq(`${at} tab height`, h, t.size.target.value, 0.01);
    for (const w of m.rules) eq(`${at} rule weight`, w, t.size.line.value, 0.01);
  }
  await ctx.close();
}
// Links: none points at "#", and every link to a place on a docs page (outside a specimen's stage) finds it.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  for (const path of [...pages, ...["line-chart", "area-chart", "bar-chart", "sparkline", "stat", "meter"].map((n) => `/pages/${n}/`), "/demos/lab/", "/demos/docs/", "/demos/release/"]) {
    await p.goto(base + path);
    const demo = path.startsWith("/demos/");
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
  // The side nav scrolls in its own column: scrolling the page never moves it (until the footer arrives), and the current page is in view on arrival.
  for (const height of [900, 700]) {
    await p.setViewportSize({ width: 1440, height });
    await p.goto(base + "/pages/tooltip/");
    const side = () => p.evaluate(() => {
      const nav = document.querySelector(".interspan-page-side");
      const first = nav.querySelector("a").getBoundingClientRect().top;
      const here = nav.querySelector('[aria-current="page"]').getBoundingClientRect();
      const box = nav.getBoundingClientRect();
      return { first, inView: here.top >= box.top && here.bottom <= box.bottom };
    });
    const arrival = await side();
    await p.evaluate(() => scrollTo(0, 200));
    const before = await side();
    // As far as the page goes before its footer arrives and carries the side off with the body, as it should.
    await p.evaluate(() => {
      const body = document.querySelector(".interspan-page-body");
      scrollTo(0, body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom) + scrollY - innerHeight);
    });
    const after = await side();
    checks += 2;
    if (!arrival.inView) fails.push(`${height} side nav: the current page is out of view on arrival`);
    if (Math.abs(after.first - before.first) > 0.5) fails.push(`${height} side nav moved with the page: ${before.first} to ${after.first}`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  // The mark on a primary shows under a pointer without changing the button's size, and sits inside the button, whole.
  await p.goto(base + "/pages/button/");
  const primary = p.locator('.example-stage .interspan-button[data-variant="primary"]').first();
  const box = async () => primary.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const marks = [...el.querySelectorAll(".interspan-button-mark")].map((m) => getComputedStyle(m, "::before").content);
    return { width: r.width, height: r.height, overflow: getComputedStyle(el.querySelector(".interspan-button-mark")).overflowY, marks: marks.join(" ") };
  });
  const rest = await box();
  await primary.hover();
  await p.waitForTimeout(400);
  const hover = await box();
  checks += 2;
  if (Math.abs(hover.width - rest.width) > 0.5 || Math.abs(hover.height - rest.height) > 0.5) fails.push(`primary button changes size under a pointer: ${rest.width}x${rest.height} to ${hover.width}x${hover.height}`);
  if (hover.overflow !== "visible") fails.push(`primary button mark clips: overflow ${hover.overflow}`);
  checks++;
  if (hover.marks !== '"[" "]"') fails.push(`primary button marks are not the brackets: ${hover.marks}`);
  // Pickers in one toolbar share a height (a small button's) and a text size, and every picker draws the same arrow.
  await p.goto(base + "/pages/picker/");
  const bar = await p.evaluate(() => {
    const row = document.querySelector(".example-stage .interspan-picker")?.parentElement;
    if (!row) return null;
    const probe = document.createElement("div");
    probe.style.height = "var(--interspan-control-small-height)";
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
await b.close();
server.close();
if (fails.length) {
  console.error(fails.join("\n"));
  console.error(`\n${fails.length} of ${checks} measures are off.`);
  process.exit(1);
}
console.log(`measure: ${checks} measures match the tokens`);
