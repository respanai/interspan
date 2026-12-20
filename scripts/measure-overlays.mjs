// A page-level overflow check misses text clipped by a scroll port and off-screen top-layer controls.
// Stress the actual components with user-entered names and a short window while their overlays are open.
export async function measureOverlays(browser, base, eq) {
  const p = await browser.newPage({ viewport: { width: 320, height: 320 }, reducedMotion: "reduce" });
  try {
    const visit = async (path) => {
      await p.goto(base + path);
      await p.evaluate(() => document.fonts.ready);
    };
    const inside = async (locator, name) => {
      const ok = await locator.evaluate(el => {
        const box = el.getBoundingClientRect(), view = window.visualViewport;
        return box.left >= view.offsetLeft && box.top >= view.offsetTop &&
          box.right <= view.offsetLeft + view.width + 1 && box.bottom <= view.offsetTop + view.height + 1;
      });
      eq(name + " stays in the visible viewport", Number(ok), 1);
    };
    const forcedMark = async (locator, name, pseudo = null) => {
      await p.emulateMedia({ forcedColors: "active" });
      eq(name + " stays visible in forced colors", await locator.evaluate((el, pseudo) => {
        const style = getComputedStyle(el, pseudo);
        return Number(style.backgroundColor !== getComputedStyle(el.closest(".interspan")).backgroundColor && style.backgroundColor !== "rgba(0, 0, 0, 0)");
      }, pseudo), 1);
      await p.emulateMedia({ forcedColors: "none" });
    };
    const reachable = async (locator, name) => {
      await locator.scrollIntoViewIfNeeded();
      eq(name + " receives clicks", await locator.evaluate(el => {
        const r = el.getBoundingClientRect();
        return Number(r.height > 0 && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)));
      }), 1);
    };

    await visit("/pages/dialog/");
    await p.locator(".example-stage").getByRole("button", { name: "Create key", exact: true }).click();
    const dialog = p.locator("dialog[open]");
    await dialog.locator("h2").evaluate(el => { el.textContent = "Edit " + "screenshot_".repeat(14) + ".png"; });
    await inside(dialog, "Long file dialog");
    const body = dialog.locator(".interspan-dialog-body");
    eq("Dialog title wraps before the close button", await body.evaluate(el => el.scrollWidth - el.clientWidth), 0, 1);
    eq("Dialog close aligns with the title's first line", await dialog.evaluate(el => {
      const title = el.querySelector("h2"), close = el.querySelector(".interspan-dialog-close").getBoundingClientRect();
      const offset = close.top + close.height / 2 - title.getBoundingClientRect().top;
      return Number(offset > 0 && offset < parseFloat(getComputedStyle(title).lineHeight));
    }), 1);
    eq("Dialog preserves room to scroll the form", await dialog.locator(".interspan-scroll-frame").evaluate(el => Number(el.clientHeight >= 44)), 1);
    await reachable(dialog.locator("input").first(), "Dialog form");
    await reachable(dialog.getByRole("button", { name: "Create", exact: true }), "Dialog submit");
    await reachable(dialog.locator(".interspan-dialog-close"), "Dialog close");
    await forcedMark(dialog.locator(".interspan-dialog-close"), "Dialog close", "::after");
    await p.keyboard.press("Escape");

    await visit("/pages/tooltip/");
    await p.locator(".example-stage").getByRole("button", { name: "Save", exact: true }).focus();
    const tip = p.getByRole("tooltip");
    await tip.evaluate(el => { el.textContent = "Marks conversations read here and clears your unread reminders."; });
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await inside(tip, "Long tooltip");
    eq("Tooltip wraps its label", await tip.evaluate(el => el.scrollWidth - el.clientWidth), 0, 1);
    await p.keyboard.press("Escape");

    await visit("/pages/picker/");
    const trigger = p.locator(".example-stage .interspan-picker").filter({ hasText: "providers" }).first();
    await trigger.click();
    const list = p.getByRole("listbox");
    const row = list.locator('.interspan-picker-option[aria-selected="true"]').first();
    await row.locator(".interspan-picker-option-label").evaluate(el => { el.textContent = "project_".repeat(10); });
    eq("Picker wraps an unbroken label", await list.evaluate(el => el.scrollWidth - el.clientWidth), 0, 1);
    await inside(p.locator(".interspan-picker-panel:popover-open"), "Picker");
    await reachable(row.locator(".interspan-picker-tick"), "Checked option");
    await forcedMark(row.locator(".interspan-picker-tick"), "Picker checkmark");
    const session = await p.context().newCDPSession(p);
    await session.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await inside(p.locator(".interspan-picker-panel:popover-open"), "Picker under 200% pinch zoom");
    await p.keyboard.press("Escape");
    eq("Picker restores keyboard focus", await trigger.evaluate(el => Number(el === document.activeElement)), 1);

    // A panel can fit the viewport even when its calendar leaves no room for presets.
    await p.locator(".example-stage").getByRole("combobox", { name: "Range", exact: true }).last().press("Enter");
    await reachable(list.getByRole("option", { name: "Last 24 hours" }), "Range preset at 200% zoom");
    await reachable(p.locator(".interspan-picker-custom").getByRole("button", { name: "Apply" }), "Range Apply at 200% zoom");
    await p.keyboard.press("Escape");
    await session.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    await session.detach();

    await p.setViewportSize({ width: 768, height: 480 });
    await p.evaluate(() => { document.documentElement.dir = "rtl"; });
    await trigger.click();
    await list.locator(".interspan-picker-option-label").first().evaluate(el => { el.textContent = "project_".repeat(4); });
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const anchor = await trigger.boundingBox(), popup = await p.locator(".interspan-picker-panel:popover-open").boundingBox();
    eq("RTL picker aligns with the trigger's leading edge", popup.x + popup.width, anchor.x + anchor.width, 1);

    await p.setViewportSize({ width: 320, height: 320 });
    await visit("/demos/chat/");
    await p.getByRole("button", { name: "Details", exact: true }).press("Enter");
    const panel = p.locator(".interspan-inspector");
    const close = panel.locator(".interspan-inspector-close");
    await close.waitFor();
    eq("Inspector close has an unmasked keyboard ring", await close.evaluate(el => {
      const style = getComputedStyle(el);
      return Number(el.matches(":focus-visible") && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2);
    }), 1);
    await panel.locator("h2").evaluate(el => { el.textContent = "project_".repeat(38); });
    await reachable(close, "Inspector close");
    await forcedMark(close, "Inspector close", "::after");
    eq("Tall inspector heading leaves usable scroll space", await panel.locator(":scope > .interspan-scroll-frame").evaluate(el => Number(el.clientHeight >= 44)), 1);

    // A workspace used for lists has the same frame, but no composer.
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 480, height: 320 });
    await p.locator(".interspan-agent-workspace").evaluate(el => {
      el.dataset.fit = "screen";
      el.querySelector(".interspan-app-frame-status")?.remove();
      el.querySelector(".interspan-app-frame-bar").innerHTML =
        '<div class="interspan-stack" data-gap="8"><button class="interspan-button" data-size="small">Inbox</button>' +
        '<button class="interspan-button" data-size="large">Search</button>' +
        '<button class="interspan-button" data-size="small">All</button></div>';
    });
    eq("Landscape list shows all three toolbar rows", await p.locator(".interspan-app-frame-bar").evaluate(el => el.scrollHeight - el.clientHeight), 0, 1);
    eq("Landscape list still has room for the canvas", await p.locator("[data-interspan-canvas]").evaluate(el => Number(el.clientHeight >= 44)), 1);
  } finally {
    await p.close();
  }
}
