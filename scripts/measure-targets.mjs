// A matching layout box alone cannot prove that an edge click reaches the
// intended control. Exercise the real target, including its pseudo-element.
export async function measureTargets(browser, base, eq) {
  for (const hasTouch of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 700 }, hasTouch });
    try {
      await page.goto(base + "/pages/button/");
      await page.evaluate(() => document.fonts.ready);
      for (const width of [390, 768]) {
        await page.setViewportSize({ width, height: 700 });
        const result = await page.evaluate(() => {
          const host = document.createElement("div");
          document.querySelector(".interspan").prepend(host);
          const icon = '<button class="interspan-button" data-size="small" data-icon-only></button>';
          const save = '<button class="interspan-button" data-size="small">Save</button>';
          const field = '<div class="interspan-field" data-size="small"><input></div>';
          host.innerHTML = [
            [4, field + save], [4, '<form method="get">' + save + '</form>' + icon],
            [8, icon + icon], [4, save + '<span class="interspan-floating-anchor">' + icon + '</span>'],
          ].map(([gap, html]) => '<div class="interspan-row" data-gap="' + gap + '" data-align="center">' + html + '</div>').join("");
          host.scrollIntoView({ block: "center" });
          const fits = [...host.children].map(row => {
            const [first, second] = row.querySelectorAll("button,input");
            const a = first.getBoundingClientRect(), b = second.getBoundingClientRect();
            const right = parseFloat(getComputedStyle(first, "::after").right) || 0;
            const left = parseFloat(getComputedStyle(second, "::after").left) || 0;
            // A field's press area above and below it is a clear border: what is seen starts inside it.
            const edge = (e) => (getComputedStyle(e).backgroundClip === "padding-box" ? e.clientTop : 0);
            const tall = (e, r) => r.height - edge(e) * 2, top = (e, r) => r.top + edge(e);
            return Number(tall(first, a) === tall(second, b) && top(first, a) === top(second, b) &&
              a.right - right <= b.left + left + 0.1 &&
              first.contains(document.elementFromPoint(a.right - 1, a.top + a.height / 2)) &&
              second.contains(document.elementFromPoint(b.left + 1, b.top + b.height / 2)));
          });
          host.remove();
          return fits;
        });
        for (const [i, ok] of result.entries()) eq("peer targets " + i + " at " + width + (hasTouch ? " touch" : " pointer"), ok, 1);
      }
      if (hasTouch) continue;
      await page.goto(base + "/pages/message-run/");
      const row = page.locator(".interspan-message-run-item[data-floating-actions]").first();
      await row.evaluate(el => {
        el.style.inlineSize = "220px";
        const actions = el.querySelector(".interspan-message-run-actions");
        const foot = document.createElement("div");
        foot.className = "interspan-message-run-foot";
        foot.innerHTML = '<span class="interspan-message-run-thread"><button class="interspan-button" data-size="small"><span class="interspan-button-label">6 replies</span></button></span>';
        el.querySelector(".interspan-message-run-foot")?.remove();
        actions.before(foot);
        actions.innerHTML = '<button class="interspan-button" data-size="small" data-icon-only></button>'.repeat(8);
      });
      await row.locator(":scope > .interspan-message-run-body").hover();
      const fits = await row.evaluate(el => {
        const label = el.querySelector(".interspan-message-run-foot .interspan-button-label"), range = document.createRange();
        range.selectNodeContents(el.querySelector(".interspan-message-run-body"));
        const bar = el.querySelector(":scope > .interspan-message-run-actions").getBoundingClientRect(), own = (el.closest(".interspan-message-run") ?? el).getBoundingClientRect();
        // A line's leading may lie under it, its letters may not.
        const over = r => r.right > bar.left && r.left < bar.right && r.bottom - 4 > bar.top && r.top + 4 < bar.bottom;
        return Number(label.clientWidth > 0 && label.scrollWidth <= label.clientWidth + 1 && ![...range.getClientRects(), label.getBoundingClientRect()].some(over) &&
          bar.left >= 0 && bar.right <= innerWidth && bar.top >= own.top - 8 && bar.bottom <= own.bottom + 8);
      });
      // A sent message is a received one mirrored: each part stands as far from its own edge.
      const sides = await page.evaluate(() => {
        const [received, sent] = ["plain", "bubble"].map(variant => {
          const run = document.querySelector(`.interspan-message-run[data-variant="${variant}"]:has(.interspan-message-run-avatar)`);
          run.querySelector(".interspan-message-run-thread").innerHTML = '<button class="interspan-button" data-size="small" data-variant="plain"><span class="interspan-button-label">6 replies</span></button>';
          const edge = run.getBoundingClientRect();
          const far = selector => { const r = run.querySelector(selector).getBoundingClientRect(); return Math.round(variant === "plain" ? r.left - edge.left : edge.right - r.right); };
          return ["avatar", "author", "head .interspan-message-run-meta", "body", "thread .interspan-button-label"].map(part => far(`.interspan-message-run-${part}`));
        });
        // The time stands past the name, whose width differs.
        const past = side => side[2] > side[1];
        return { same: [0, 1, 3, 4].every(i => Math.abs(received[i] - sent[i]) <= 1), past: past(received) && past(sent), edge: Math.abs(sent[4] - sent[3]) <= 1 };
      });
      eq("sent message mirrors a received one", Number(sides.same && sides.past && sides.edge), 1);
      eq("the action strip covers neither the message nor its reply count", fits, 1);
    } finally {
      await page.close();
    }
  }
}
