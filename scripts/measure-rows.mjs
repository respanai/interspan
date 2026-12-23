// A screen can clip the overhang of a list within a Stack. Compare both
// edges to its column, including the target, while keyboard focus is visible.
export async function measureRows(browser, base, eq) {
  const p = await browser.newPage({ viewport: { width: 320, height: 760 } });
  try {
    await p.goto(base + "/pages/rows/");
    await p.evaluate(() => document.fonts.ready);
    const rows = p.locator(".interspan-rows[data-open], .interspan-rows[data-choose]");
    await rows.first().waitFor();
    eq("a short trail is never cut", await rows.locator(".interspan-rows-trail").evaluateAll(all =>
      all.length ? all.filter(el => el.scrollWidth > el.clientWidth + 1).length : -1), 0);
    const listMarkup = await p.locator(".interspan-rows[data-open]").first().evaluate(el => el.outerHTML);
    await rows.evaluateAll(lists => {
      for (const list of lists) {
        const column = document.createElement("div");
        column.className = "interspan-stack";
        list.before(column);
        column.appendChild(list);
        column.style.inlineSize = "240px";
        if (list.hasAttribute("data-open")) {
          column.parentElement.classList.add("interspan-page");
          column.parentElement.dataset.layout = "screen";
        } else {
          column.parentElement.classList.add("interspan-app-frame-work");
        }
        // Exercise a long, unbroken status beside its trail.
        const badge = list.querySelector('.interspan-badge:not([data-tone="unread"])');
        if (badge) badge.textContent = "InReview".repeat(10);
      }
    });
    await p.keyboard.press("Tab");
    for (const dir of ["ltr", "rtl"]) {
      await p.evaluate(dir => { document.documentElement.dir = dir; }, dir);
      for (const kind of ["choose", "open"]) {
        const row = p.locator(".interspan-rows[data-" + kind + "]").locator('li[role="option"], button').first();
        const height = await row.evaluate(el => el.getBoundingClientRect().height);
        await row.focus();
        const aligned = await row.evaluate(el => {
          const list = el.closest("ul");
          const col = list.parentElement.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          const start = el.firstElementChild.getBoundingClientRect();
          const edge = getComputedStyle(el).direction === "rtl" ? "right" : "left";
          return Math.abs(r.left - col.left) < 1 && Math.abs(r.right - col.right) < 1 &&
            Math.abs(start[edge] - col[edge]) < 1 && list.scrollWidth <= list.clientWidth + 1 &&
            el.matches(":focus-visible") && parseFloat(getComputedStyle(el).borderBlockEndWidth) >= 2;
        });
        eq(kind + " rows align and show keyboard focus " + dir, Number(aligned), 1);
        eq(kind + " rows keep height on focus " + dir, await row.evaluate(el => el.getBoundingClientRect().height), height);
      }
    }
    await p.goto(base + "/pages/checkbox/");
    const box = p.locator(".interspan-choice-option input:enabled").first();
    await box.evaluate(el => el.closest(".interspan-choice").parentElement.classList.add("interspan-scroll"));
    await p.keyboard.press("Tab");
    await box.focus();
    eq("Checkbox inside a scroll port keeps its whole focus mark", await box.evaluate(el => {
      const css = getComputedStyle(el);
      const width = parseFloat(css.outlineWidth);
      return Number(el.matches(":focus-visible") && width >= 2 && width + parseFloat(css.outlineOffset) <= 0);
    }), 1);

    // Put real Open rows under an app title with two lines of filters. Native
    // forward and reverse tabbing must clear both the title and the header.
    await p.goto(base + "/blocks/settings/view/");
    await p.locator("html[data-interspan-page]").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.locator('.interspan-page-main > .interspan-heading[data-size="display"]').evaluate((heading, markup) => {
      const tools = document.createElement("div");
      tools.className = "interspan-heading-tools";
      tools.style.blockSize = "76px";
      heading.append(tools);
      heading.insertAdjacentHTML("afterend", markup);
      const list = heading.nextElementSibling;
      list.dataset.compact = "";
      const item = list.firstElementChild;
      list.replaceChildren(...Array.from({ length: 12 }, () => item.cloneNode(true)));
    }, listMarkup);
    const first = p.locator(".interspan-heading + .interspan-rows button").first();
    for (const [width, height, sticky] of [[800, 512, true], [800, 320, false], [800, 600, true], [390, 568, false]]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
      const at = width + "x" + height;
      eq(at + " app title sticks when there is room", Number(await p.locator(".interspan-page-main > .interspan-heading").evaluate(el => getComputedStyle(el).position === "sticky")), Number(sticky));
      await first.focus();
      for (const key of ["Tab", "Shift+Tab"]) {
        let visible = 0;
        for (let i = 0; i < 11; i++) {
          await p.keyboard.press(key);
          visible += await p.evaluate(() => {
            const row = document.activeElement;
            const rect = row.getBoundingClientRect();
            const bottom = selector => document.querySelector(selector).getBoundingClientRect().bottom;
            const top = Math.max(bottom(".interspan-header"), bottom(".interspan-page-main > .interspan-heading"));
            return Number(row.matches(".interspan-rows button:focus-visible") && rect.top >= top - 0.5 && rect.bottom <= innerHeight + 0.5);
          });
        }
        eq(at + " " + key + " keeps every focused row clear of app filters", visible, 11);
      }
    }
  } finally {
    await p.close();
  }
}
