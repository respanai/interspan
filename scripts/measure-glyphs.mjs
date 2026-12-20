// Some of these marks only render inside an open control. Exercise the masks
// together on the shipped stylesheet, without relying on an open popup.
export async function measureGlyphs(browser, base, eq) {
  const page = await browser.newPage({ forcedColors: "active", reducedMotion: "reduce" });
  try {
    await page.goto(base + "/pages/checkbox/");
    await page.evaluate(() => {
      const host = document.createElement("div");
      host.className = "interspan";
      host.id = "glyph-check";
      host.innerHTML = `
        <div class="interspan-accordion"><details><summary>More</summary></details></div>
        <button class="interspan-calendar-step"></button>
        <label class="interspan-choice-option"><input type="checkbox" checked>Selected</label>
        <div class="interspan-compare"><figure data-verdict="do"><figcaption>Example</figcaption></figure></div>
        <button class="interspan-field-date">Today</button>
        <kbd class="interspan-kbd"><span class="interspan-kbd-glyph" data-key="command"></span></kbd>
        <button class="interspan-mode-switch" data-mode="light"><span class="interspan-mode-switch-glyph"></span></button>
        <span class="interspan-nav-folder-arrow"></span>
        <div class="interspan-select-control"><select><option>Choose</option></select></div>
        <div class="interspan-stepper-track"><button data-step="up"></button></div>
        <button class="interspan-table-sort" data-direction="ascending">Sort</button>
        <details open><summary class="interspan-toolchain-summary">2 activities</summary>
          <details><summary class="interspan-toolchain-head">Read</summary></details>
        </details>
        <button class="interspan-video-control"><span class="interspan-video-glyph" data-glyph="play"></span></button>`;
      document.body.append(host);
    });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ forcedColors: "active", colorScheme });
      const { glyphs, preserved } = await page.locator("#glyph-check").evaluate(async host => {
        // Switching a forced palette can itself animate a button's fill.
        await Promise.all(host.getAnimations({ subtree: true }).map(animation => animation.finished));
        const canvas = getComputedStyle(host).backgroundColor;
        const marks = [];
        for (const el of host.querySelectorAll("*")) {
          for (const pseudo of [null, "::before", "::after"]) {
            const style = getComputedStyle(el, pseudo);
            if (style.maskImage === "none") continue;
            const name = (el.className || el.closest("[class]").className) + (pseudo ?? "");
            const visible = style.backgroundColor !== canvas && style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
              style.visibility === "visible" && parseFloat(style.width) > 0 && parseFloat(style.height) > 0;
            marks.push({ name, visible });
          }
        }
        const preserved = [...host.querySelectorAll("input, button, select, summary")].every(
          el => getComputedStyle(el).forcedColorAdjust === "auto",
        );
        return { glyphs: marks, preserved };
      });
      eq(`Forced ${colorScheme} controls still use the system palette`, Number(preserved), 1);
      eq(`Forced ${colorScheme} glyphs present`, glyphs.length, 14);
      for (const { name, visible } of glyphs) eq(`Forced ${colorScheme} ${name} has visible ink`, Number(visible), 1);
    }
  } finally {
    await page.close();
  }
}
