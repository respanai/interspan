/** Words whose tails or tops some box around them cuts, or can leave undrawn. Runs in the page.
 * A box that clips, sideways alone too, has to hold the whole ink of its letters: what hides up and down cuts the tail of a p
 * everywhere, and Safari takes what stands outside a box that clips sideways for not there when it paints only a part again. */
export function cutLetters() {
  const pen = document.createElement("canvas").getContext("2d");
  const inks = new Map();
  const inkOf = (element) => {
    const s = getComputedStyle(element);
    // At a hundred pixels, since a canvas rounds what it measures.
    const font = `${s.fontWeight} 100px ${s.fontFamily}`;
    if (!inks.has(font)) {
      pen.font = font;
      const line = pen.measureText("bdfhklgjpqy");
      inks.set(font, { up: line.actualBoundingBoxAscent, down: line.actualBoundingBoxDescent, cap: pen.measureText("H").actualBoundingBoxAscent, ascent: line.fontBoundingBoxAscent, full: line.fontBoundingBoxAscent + line.fontBoundingBoxDescent });
    }
    return inks.get(font);
  };
  const cuts = new Map();
  let held = 0;
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = words.nextNode()); ) {
    const element = node.parentElement;
    if (!/[\p{L}\d]/u.test(node.data) || element.closest("svg, script, style, noscript, .interspan-visually-hidden, .wall-cut") || !element.checkVisibility({ visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const ink = inkOf(element);
    const lines = [...range.getClientRects()].filter((r) => r.width > 1).map((r) => {
      // The height says the size they are drawn at, in a picture of a part too.
      const scale = r.height / ink.full;
      const base = r.top + ink.ascent * scale;
      return { top: base - ink.up * scale, cap: base - ink.cap * scale, base, bottom: base + ink.down * scale };
    });
    for (let box = element, { position } = getComputedStyle(element); box && box !== document.body; box = box.parentElement) {
      const s = getComputedStyle(box);
      if (box !== element) {
        if (position === "fixed") break;
        if (position === "absolute" && s.position === "static" && s.transform === "none") continue;
        position = s.position;
      }
      if (s.display === "contents" || s.display === "inline") continue;
      // What scrolls can bring the line in.
      if (/auto|scroll/.test(s.overflowY)) break;
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      const r = box.getBoundingClientRect();
      const top = r.top + box.clientTop;
      const bottom = top + box.clientHeight;
      if (bottom - top < 2) break;
      // A line that is out as a whole is hidden on purpose.
      for (const line of lines) {
        if (line.base < top + 1 || line.cap > bottom - 1) continue;
        held++;
        const cut = Math.max(line.bottom - bottom, top - line.top);
        // Past a box that only clips sideways, more than a tail out is a line that runs on below it, seen in full.
        if (cut <= 0.5 || (s.overflowY === "visible" && cut > (line.bottom - line.base) * 1.5)) continue;
        const name = (b) => `${b.tagName.toLowerCase()}${b.classList.length ? "." + [...b.classList].join(".") : ""}`;
        const key = `${name(box)}${box === element ? "" : " > " + name(element)}`;
        if (!(cuts.get(key)?.cut >= cut)) cuts.set(key, { cut, said: `${key} by ${cut.toFixed(1)}, "${node.data.trim().slice(0, 20)}"` });
      }
    }
  }
  return { cuts: [...cuts.values()].map((c) => c.said), held };
}

/** The parts whose words end in dots, each as it stands in a page, and the one size it comes in, where it has one. */
const cutParts = [
  ["chart-key", `<div class="interspan-chart-keys" style="max-inline-size:100%"><span class="interspan-chart-key">@</span></div>`],
  ["chart-key button", `<div class="interspan-chart-keys" style="max-inline-size:100%"><button class="interspan-chart-key">@</button></div>`],
  ["chart-value", `<div class="interspan-chart" data-horizontal style="display:block;inline-size:100%;block-size:1cap"><div class="interspan-chart-values" style="position:relative;block-size:1cap"><span class="interspan-chart-value" style="inset-block-end:0">@</span></div></div>`],
  ["link-words", `<a class="interspan-link" data-variant="standalone" style="display:flex;white-space:nowrap;max-inline-size:100%"><span class="interspan-link-words interspan-text">@</span></a>`],
  ["name-words", `<div class="interspan-top-list"><span class="interspan-name"><span class="interspan-name-words"><span class="interspan-name-text">@</span></span></span></div>`],
  ["button-label", `<button class="interspan-button"><span class="interspan-button-label">@</span></button>`],
  ["badge", `<span class="interspan-badge">@</span>`],
  ["app-menu", `<button class="interspan-app-menu" style="max-inline-size:100%"><span class="interspan-text">@</span></button>`],
  ["rows-title", `<ul class="interspan-rows" data-open><li><button><span class="interspan-rows-text"><span class="interspan-rows-title">@</span></span></button></li></ul>`],
  ["command-title", `<span class="interspan-command-title" style="max-inline-size:100%">@</span>`],
  ["work-name", `<span class="interspan-work-name" style="max-inline-size:100%">@</span>`],
  ["app-frame title", `<div class="interspan-app-frame-bar"><div class="interspan-heading"><h2 class="interspan-heading-title">@</h2></div></div>`, "title"],
  ["nav name", `<div class="interspan-sidebar" style="display:block;inline-size:100%"><div class="interspan-nav"><div class="interspan-nav-name"><span class="interspan-text">@</span></div></div></div>`],
  ["account name", `<div class="interspan-account"><span class="interspan-account-name interspan-text">@</span></div>`],
];
/** Each of them in every type size, in one column at the page's top. Runs in the page. */
export function standLetters([parts, fonts]) {
  const host = document.createElement("div");
  host.id = "letters";
  host.className = "interspan";
  host.style.cssText = "position:absolute;inset:0 auto auto 0;z-index:9999;display:grid;grid-template-columns:repeat(auto-fill,120px);gap:24px 16px;inline-size:100%;padding:16px;background:#fff;color:#000";
  for (const font of fonts) for (const [name, html, only = font] of parts) {
    if (font !== only) continue;
    const cell = document.createElement("div");
    cell.dataset.part = `${name}, ${font}`;
    cell.style.cssText = "position:relative;display:grid;grid-template-columns:minmax(0,1fr);align-content:start;justify-items:start;min-inline-size:0";
    cell.innerHTML = html.replace("@", "jgpqy jgpqy jgpqy jgpqy");
    for (const words of cell.querySelectorAll("*")) words.style.font = `var(--interspan-font-${font})`;
    host.append(cell);
  }
  document.body.append(host);
  return host.childElementCount;
}
export const letterParts = (fonts) => [cutParts, Object.keys(fonts)];

/** Words cut short, in every type size and on every page given, on a desktop and on a phone. */
export async function measureLetters(browser, base, eq, paths, fonts) {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    let held = 0;
    const look = async (where) => {
      const letters = await page.evaluate(cutLetters);
      held += letters.held;
      eq(`${width} ${where} letters cut (${letters.cuts.slice(0, 6).join("; ")})`, letters.cuts.length, 0);
    };
    for (const path of paths) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await look(path);
    }
    await page.evaluate(standLetters, letterParts(fonts));
    await look("every type size");
    eq(`${width} lines held`, Number(held > 1000), 1);
    await page.close();
  }
}
