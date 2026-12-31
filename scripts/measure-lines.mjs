// Words of one size that are centered beside each other stand on one line: their letters, not their boxes. A box is not
// centered on its letters, so one trimmed line beside an untrimmed one (a button beside a plain span) is half a pixel off,
// and a browser paints letters on whole pixels, so it shows as one.
const paths = ["badge", "button", "chat-workspace", "comment", "filters", "menu", "message", "message-run", "picker", "rows", "segmented", "stepper", "table", "toolbar", "work-board"].map((n) => `/pages/${n}/`);

/** How far a speaker's initials and time stand off the line of the name beside them, a step larger, at most. */
const offSpeaker = () => {
  const baseOf = (element) => {
    const stand = document.createElement("span");
    stand.style.display = "inline-block";
    element.append(stand);
    const { bottom } = stand.getBoundingClientRect();
    stand.remove();
    return bottom;
  };
  return Math.max(...[...document.querySelectorAll("main .interspan-message-run")].flatMap((run) => {
    const mark = run.querySelector(":scope > .interspan-message-run-avatar .interspan-avatar-mark:not(:has(img))");
    const name = run.querySelector(".interspan-message-run-name") ?? run.querySelector(".interspan-message-run-author:not(:has(.interspan-message-run-mark))");
    const time = run.querySelector(".interspan-message-run-head .interspan-message-run-meta");
    const isBeside = (other) => other && name && Math.abs(baseOf(other) - baseOf(name)) < 8;
    return [mark, time].filter(isBeside).map((other) => Math.abs(baseOf(other) - baseOf(name)));
  }));
};

/** The rows on this page whose letters are off one another, and how many were compared. */
const offLines = () => {
  const ascents = new Map();
  const ascentOf = (element) => {
    const s = getComputedStyle(element);
    const key = [s.fontWeight, s.fontSize, s.fontFamily].join();
    if (!ascents.has(key)) {
      const line = document.createElement("div");
      Object.assign(line.style, { position: "absolute", fontWeight: s.fontWeight, fontSize: s.fontSize, fontFamily: s.fontFamily, lineHeight: "2" });
      const stand = document.createElement("span");
      stand.style.display = "inline-block";
      line.append("H", stand);
      document.body.append(line);
      const letters = document.createRange();
      letters.selectNode(line.firstChild);
      ascents.set(key, stand.getBoundingClientRect().bottom - letters.getBoundingClientRect().top);
      line.remove();
    }
    return ascents.get(key);
  };
  const off = [];
  let compared = 0;
  for (const row of document.querySelectorAll("main *")) {
    const style = getComputedStyle(row);
    const height = row.getBoundingClientRect().height;
    if (!style.display.endsWith("flex") || style.alignItems !== "center" || style.flexDirection !== "row" || !height || height > 48) continue;
    const lines = [];
    const words = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    for (let node; (node = words.nextNode()); ) {
      const element = node.parentElement;
      if (!/[\p{L}\d]/u.test(node.data) || element.closest("svg, .interspan-visually-hidden, .interspan-prose") || !element.checkVisibility({ visibilityProperty: true })) continue;
      const letters = document.createRange();
      letters.selectNodeContents(node);
      const [first, ...more] = [...letters.getClientRects()].filter((r) => r.width > 1);
      if (first && !more.length) lines.push({ text: node.data.trim().slice(0, 20), size: getComputedStyle(element).fontSize, base: first.top + ascentOf(element), top: first.top, bottom: first.bottom });
    }
    for (const [i, a] of lines.entries()) for (const b of lines.slice(i + 1)) {
      if (a.size !== b.size || Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) < (a.bottom - a.top) / 2) continue;
      compared++;
      if (Math.abs(a.base - b.base) > 0.2) off.push(`"${a.text}" and "${b.text}" ${(b.base - a.base).toFixed(2)}`);
    }
  }
  return { off: [...new Set(off)], compared };
};

/** Every row on the pages above, on a desktop and on a phone. */
export async function measureLines(browser, base, eq) {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    let compared = 0;
    for (const path of paths) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const lines = await page.evaluate(offLines);
      compared += lines.compared;
      eq(`${width} ${path} words off their row's line (${lines.off.slice(0, 4).join(", ")})`, lines.off.length, 0);
    }
    await page.goto(base + "/pages/message-run/");
    eq(`${width} a speaker's initials and time on the name's line`, await page.evaluate(offSpeaker), 0, 0.2);
    eq(`${width} rows compared`, Number(compared > 20), 1);
    await page.close();
  }
}
