/** Every button and field some box around it cuts, whatever way that box is scrolled. Runs in the page.
 * A box that scrolls only cuts what lies before its start or past its end; one that hides cuts all that leaves it. */
export function cutControls() {
  const controls = "button, a.interspan-button, [role=button], summary, input:not([type=hidden]), select, textarea";
  const cuts = [];
  const scrolls = (overflow) => overflow === "auto" || overflow === "scroll";
  for (const control of document.querySelectorAll(controls)) {
    // The home page's wall is a picture of the parts that fades out at its foot.
    if (!control.checkVisibility({ visibilityProperty: true }) || control.closest(".interspan-visually-hidden, .wall-cut")) continue;
    const r = control.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    let { position } = getComputedStyle(control);
    let scrollsX = false;
    let scrollsY = false;
    for (let box = control.parentElement; box && box !== document.body && position !== "fixed"; box = box.parentElement) {
      const cs = getComputedStyle(box);
      if (position === "absolute" && cs.position === "static" && cs.transform === "none") continue;
      position = cs.position;
      if (cs.display === "contents") continue;
      const b = box.getBoundingClientRect();
      const left = b.left + box.clientLeft;
      const top = b.top + box.clientTop;
      const past = (overflow, before, after, scrolled, range) => {
        if (overflow === "visible") return 0;
        if (scrolls(overflow)) return Math.max(before - scrolled, after - (range - scrolled));
        return Math.max(before, after) - (overflow === "clip" ? parseFloat(cs.overflowClipMargin) || 0 : 0);
      };
      const cut = Math.max(
        scrollsY ? 0 : past(cs.overflowY, top - r.top, r.bottom - top - box.clientHeight, box.scrollTop, box.scrollHeight - box.clientHeight),
        scrollsX ? 0 : past(cs.overflowX, left - r.left, r.right - left - box.clientWidth, box.scrollLeft, box.scrollWidth - box.clientWidth),
      );
      if (cut > 0.6) {
        const name = (control.getAttribute("aria-label") || control.textContent || "").trim().slice(0, 24);
        cuts.push(`cut by ${cut.toFixed(1)}: "${name}" in ${box.tagName.toLowerCase()}${box.classList[0] ? "." + box.classList[0] : ""}`);
        break;
      }
      // Where this box scrolls, the control can be brought inside every box around it.
      if (scrolls(cs.overflowY) && box.scrollHeight > box.clientHeight) scrollsY = true;
      if (scrolls(cs.overflowX) && box.scrollWidth > box.clientWidth) scrollsX = true;
    }
  }
  return [...new Set(cuts)];
}

// A Heading's actions overhang its title, so at the top of a box that scrolls they are the first thing its edge would cut.
export async function measureCuts(browser, base, eq) {
  const page = await browser.newPage();
  try {
    // Once React runs: before that it would clear away what is put into the page here.
    await page.goto(base + "/blocks/dashboard/view/", { waitUntil: "networkidle" });
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const size of ["display", "title", "heading"]) {
        for (const nested of [false, true]) {
          await page.evaluate(([size, nested]) => {
            const heading = `<div class="interspan-heading" data-size="${size}"><h2 class="interspan-heading-title">Hiring</h2><div class="interspan-heading-actions"><button class="interspan-button" data-size="small" data-variant="secondary"><span class="interspan-button-label">Screening criteria</span></button></div></div>`;
            const host = document.createElement("div");
            host.id = "cuts";
            host.innerHTML = `<div class="interspan-scroll-frame"><div class="interspan-scroll" data-axis="y">${nested ? `<div>${heading}</div>` : heading}</div></div>`;
            document.querySelector(".interspan-page-main").prepend(host);
          }, [size, nested]);
          const cuts = await page.evaluate(cutControls);
          eq(`${width} ${size} heading's action${nested ? " in a stack" : ""} at a ScrollArea's top${cuts.length ? ` (${cuts.join(", ")})` : ""}`, cuts.length, 0);
          await page.evaluate(() => document.querySelector("#cuts").remove());
        }
      }
    }
  } finally {
    await page.close();
  }
}
