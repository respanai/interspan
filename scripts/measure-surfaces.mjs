// The whole screens, where parts meet: what a look at one component misses. Every block and demo at a desktop, a phone and
// the narrowest phone, with the phone's menu open too, and the states only long words or a submit bring out.
const BLOCKS = ["admin", "api-keys", "article", "assistant", "changelog", "dashboard", "plans", "pricing", "project", "reference", "review", "runs", "settings", "sign-in", "verify"];
const SCREENS = [...BLOCKS.map((name) => `/blocks/${name}/view/`), "/demos/chat/", "/demos/agent-workspace/", "/demos/lab/", "/demos/release/", "/demos/docs/"];
const REFERENCE = ["/pages/changelog/", "/pages/components/", "/pages/page/", "/pages/table/", "/pages/layout/", "/pages/field/", "/pages/heading/", "/pages/select/", "/pages/stepper/", "/pages/one-time-code/"];

export async function measureSurfaces(b, base, eq) {
  for (const width of [1440, 390, 320]) {
    const p = await b.newPage({ viewport: { width, height: 844 }, hasTouch: width < 640 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const path of [...SCREENS, ...REFERENCE]) {
      errors.length = 0;
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
      const at = `${width} ${path}`;
      const page = await p.evaluate(() => ({
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        titles: [...document.querySelectorAll("h1")].filter((e) => !e.closest(".example-stage, .gallery")).length,
        nameless: [...document.querySelectorAll("th")].filter((e) => !e.textContent.trim()).length,
        // On a phone a button in a row reads at the row's size.
        small: [...document.querySelectorAll(".interspan-table tbody .interspan-button")].filter((e) => getComputedStyle(e).fontSize !== getComputedStyle(e.closest("tr")).fontSize).length,
        // iOS zooms the page into a field whose words are under 16.
        zooms: [...document.querySelectorAll("input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=hidden]), select, textarea")].filter((e) => e.getClientRects().length && !e.closest("[inert]") && parseFloat(getComputedStyle(e).fontSize) < 16).length,
        // A title's button hangs past its letters, never over the words under them.
        covered: [...document.querySelectorAll(".interspan-heading")].filter((h) => {
          const words = h.querySelector(":scope > .interspan-heading-description");
          if (!words) return false;
          const range = document.createRange();
          range.selectNodeContents(words);
          const lines = [...range.getClientRects()];
          return [...h.querySelectorAll(":scope > .interspan-heading-actions .interspan-button")].some((e) => {
            const b = e.getBoundingClientRect();
            return lines.some((l) => l.left < b.right && l.right > b.left && l.top < b.bottom - 1 && l.bottom > b.top + 1);
          });
        }).length,
      }));
      eq(`${at} titles whose button covers the words under them`, page.covered, 0);
      eq(`${at} scrolls sideways by`, page.sideways, 0);
      eq(`${at} page titles (h1)`, page.titles, 1);
      eq(`${at} columns with no name`, page.nameless, 0);
      eq(`${at} page errors ${errors.join(" ")}`, errors.length, 0);
      if (width < 640) eq(`${at} table buttons off their row's size`, page.small, 0);
      if (width < 640) eq(`${at} fields a phone zooms into`, page.zooms, 0);
    }
    if (width < 640) {
      // An open menu: a group's name stands closer to its own links than to the group before it.
      for (const path of ["/blocks/api-keys/view/", "/blocks/settings/view/", "/pages/table/"]) {
        await p.goto(base + path);
        const opener = p.locator(".interspan-header button[aria-expanded]:visible, .interspan-header summary:visible").last();
        await opener.click();
        await p.waitForTimeout(300);
        const off = await p.evaluate(() => {
          const top = (e) => e.getBoundingClientRect().top;
          return [...document.querySelectorAll(".interspan-menu .interspan-nav > div")].filter((g) => g.getClientRects().length).flatMap((g, i, all) => {
            if (!i) return [];
            const name = g.querySelector(".interspan-nav-name");
            const [first] = g.querySelectorAll("a");
            const last = [...all[i - 1].querySelectorAll("a")].at(-1);
            if (!name || !first || !last) return [];
            return top(name) - last.getBoundingClientRect().bottom > top(first) - name.getBoundingClientRect().bottom ? [] : [name.textContent];
          }).length;
        });
        eq(`${width} ${path} menu groups found`, Number((await p.locator(".interspan-menu:visible .interspan-nav > div").count()) > 1), 1);
        eq(`${width} ${path} menu groups closer to the group before than to their own links`, off, 0);
      }
    }
    await p.close();
  }

  // Options whose words wrap: the next option stands further off than the words' own lines.
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(base + "/pages/radio-group/");
  const wrapped = await p.evaluate(() => {
    const options = [...document.querySelectorAll(".example-stage fieldset")][0].querySelectorAll(".interspan-choice-option");
    const words = options[0].querySelector("span");
    words.textContent = "Everyone in this workspace and in every project it is shared with";
    const text = document.createRange();
    text.selectNodeContents(words);
    const lines = [...text.getClientRects()];
    const next = document.createRange();
    next.selectNodeContents(options[1].querySelector("span"));
    return { lines: lines.length, inside: lines[1].top - lines[0].top, between: next.getClientRects()[0].top - lines.at(-1).top };
  });
  eq("390 a long option wraps", Number(wrapped.lines > 1), 1);
  eq(`390 a wrapped option (${wrapped.inside} between its lines, ${wrapped.between} to the next) stands apart from the next`, Number(wrapped.between >= wrapped.inside + 4), 1);

  // A submit with a required field empty: the field says so in our words and takes the focus.
  await p.goto(base + "/pages/field/");
  const form = p.locator(".example-stage form").first();
  await form.locator("button[type=submit]").click();
  eq("a required field left empty says so", Number(await form.locator(".interspan-field-error").first().innerText() === "Required"), 1);
  eq("a required field left empty takes the focus", Number(await form.locator("input:focus[aria-invalid=true]").count()), 1);

  // A specimen that opens on load never takes the reader's focus, and never holds the page.
  await p.goto(base + "/pages/inspector/");
  await p.waitForTimeout(300);
  eq("an inspector open at load leaves the focus", Number(await p.evaluate(() => document.activeElement === document.body)), 1);
  eq("an inspector in a frame leaves the page live", await p.evaluate(() => document.querySelectorAll("header[inert], main[inert]").length), 0);

  // A table that fills its room with a column pinned: scrolled both ways, its name and total still cover the rows and names under them.
  await p.goto(base + "/pages/table/");
  await p.setViewportSize({ width: 1280, height: 900 });
  const fill = p.locator(".example-stage .interspan-table-frame[data-fill]").first();
  await fill.scrollIntoViewIfNeeded();
  for (const pin of ["first", "last"]) {
    const covered = await fill.evaluate(async (frame, pin) => {
      frame.dataset.pin = pin;
      const wrap = frame.querySelector(".interspan-table-wrap");
      wrap.querySelector("table").style.minWidth = "1600px";
      wrap.scrollTo({ left: 200, top: 90, behavior: "instant" });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      return ["thead", "tfoot"].filter((part) => {
        const cell = wrap.querySelector(`${part} tr > :${pin}-child`);
        const r = cell.getBoundingClientRect();
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !cell.contains(at);
      });
    }, pin);
    eq(`a filled table's ${pin} column pinned: names or totals under the rows (${covered.join(", ")})`, covered.length, 0);
  }
  // A table too wide for its room fades on each side that holds more, and on none once it fits. A pinned side has its own.
  const sides = (min, at, pin) => fill.evaluate(async (frame, [min, at, pin]) => {
    if (pin) frame.dataset.pin = pin;
    else delete frame.dataset.pin;
    const wrap = frame.querySelector(".interspan-table-wrap");
    wrap.style.transition = "none";
    wrap.querySelector("table").style.minWidth = min;
    wrap.scrollTo({ left: at, behavior: "instant" });
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
    const style = getComputedStyle(wrap);
    return ["before", "after"].map((side) => (parseFloat(style.getPropertyValue(`--interspan-table-${side}`)) > 0 ? 1 : 0)).join("");
  }, [min, at, pin]);
  for (const [what, min, at, pin, want] of [
    ["at its start", "1600px", 0, "", "01"],
    ["midway", "1600px", 200, "", "11"],
    ["at its end", "1600px", 9999, "", "10"],
    ["midway, its first column pinned", "1600px", 200, "first", "01"],
    ["midway, its last column pinned", "1600px", 200, "last", "10"],
    ["that fits", "", 0, "", "00"],
  ]) {
    const got = await sides(min, at, pin);
    eq(`a wide table ${what} fades before and after: ${got}, not ${want}`, Number(got === want), 1);
  }
  // A collapsed table's lines are covered in part by a pinned cell's ground, where a line falls between two of the screen's pixels.
  eq("tables whose cells don't draw their own lines", await p.evaluate(() => [...document.querySelectorAll(".interspan-table")].filter((e) => getComputedStyle(e).borderCollapse !== "separate").length), 0);
  await p.close();
}
