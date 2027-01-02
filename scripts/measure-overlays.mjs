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

    // A Popover: fields in it, focus in and back, a Picker inside it, all inside a dialog, one Escape at a time.
    const stage = p.locator(".example-stage"), panel0 = p.locator(".interspan-popover");
    const has = async (name, locator, want) => eq(name, await locator.count(), want);
    const focused = async (name, locator) => eq(name, await locator.evaluate(el => Number(el.contains(document.activeElement))), 1);
    await visit("/pages/popover/");
    const members = stage.getByRole("button", { name: "Members" });
    await members.press("Enter");
    await inside(panel0, "Popover");
    await focused("Popover focuses its first field", panel0.locator('[name="min"]'));
    await reachable(panel0.getByRole("button", { name: "Apply" }), "Popover action in a short window");
    await panel0.getByRole("button", { name: "Clear" }).press("Tab");
    await has("Tab past the end closes a popover", panel0, 0);
    await members.press("Enter");
    await panel0.locator('[name="min"]').press("Enter");
    await has("Applying closes a popover", panel0, 0);
    await focused("Popover gives focus back", members);
    await stage.getByRole("button", { name: "New alert" }).press("Enter");
    await p.locator("dialog[open]").getByRole("button", { name: "Threshold" }).press("Enter");
    await panel0.getByRole("combobox", { name: "Every" }).click();
    await p.getByRole("option", { name: "Month" }).click();
    await has("Picking inside a popover keeps it open", panel0, 1);
    await panel0.getByRole("combobox", { name: "Every" }).click();
    await p.keyboard.press("Escape");
    await has("The first Escape closes the list only", panel0, 1);
    await p.keyboard.press("Escape");
    await has("The next Escape closes the popover", panel0, 0);
    await has("and leaves the dialog", p.locator("dialog[open]"), 1);

    // Filters: a set field has a cross, a typed one opens on its value, the rest wait in a list, and focus never leaves the row.
    await visit("/pages/filters/");
    const filters = p.getByRole("group", { name: "Filters" }), few = filters.nth(0), many = filters.nth(1);
    const says = async (name, locator, words) => eq(name, Number((await locator.textContent()).trim() === words), 1);
    const providers = few.getByRole("combobox", { name: "Provider" });
    await says("A filter not set says what it lets through", providers, "All providers");
    await providers.click();
    await p.getByRole("option", { name: "OpenAI" }).click();
    await p.getByRole("option", { name: "Google" }).click();
    await p.keyboard.press("Escape");
    await says("A set filter names itself", providers, "Provider 2");
    await few.getByRole("button", { name: "Clear Provider" }).press("Enter");
    await focused("Clearing a filter leaves focus on it", providers);
    await few.getByRole("button", { name: "Cost" }).press("Enter");
    await focused("A typed filter opens on its value", panel0.locator('[name="cost"]'));
    await p.keyboard.type("0.05");
    await p.keyboard.press("Enter");
    await says("A comparison reads as words", few.getByRole("button", { name: "Cost", exact: false }).first(), "Cost over $0.05");
    await few.getByRole("button", { name: "Clear all" }).press("Enter");
    await has("Clear all clears them together", few.getByRole("button", { name: /^Clear/ }), 0);
    await focused("and focus stays in the row", few);
    const rest = many.getByRole("combobox", { name: "More filters" });
    await rest.click();
    await inside(p.locator(".interspan-picker-panel:popover-open"), "More filters");
    await p.keyboard.type("source");
    await has("More filters finds a field by its name", p.getByRole("option"), 4);
    await p.keyboard.press("Enter");
    await says("and picks its value", many.getByRole("combobox", { name: "Source" }), "Source Referral");
    await many.getByRole("button", { name: "Clear Source" }).press("Enter");
    await has("Cleared, it waits again", many.getByRole("combobox", { name: "Source" }), 0);
    await focused("and focus goes to More filters", rest);
    await rest.click();
    await p.keyboard.type("ip");
    await p.keyboard.press("Enter");
    await focused("A field to type in opens from the list", panel0.locator('[name="ip"]'));
    await p.keyboard.type("10");
    await p.keyboard.press("Enter");
    await has("What is wrong holds Apply", panel0.getByRole("alert"), 1);
    await p.keyboard.press("Escape");
    await has("Left without a value, it waits again", many.getByRole("button", { name: "IP address" }), 0);

    // Toolbar: every control stands on the columns the figures over it do, and the title's ControlColumn on its end.
    const window0 = p.viewportSize();
    for (const width of [1440, 900, 390]) {
      await p.setViewportSize({ width, height: 900 });
      await visit("/pages/toolbar/");
      const off = await p.evaluate(() => {
        const edges = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.right]; };
        const row = document.querySelector(".interspan-toolbar-row"), [start] = edges(row), style = getComputedStyle(row);
        const tracks = style.gridTemplateColumns.split(" ").map(parseFloat), gap = parseFloat(style.columnGap);
        const lefts = tracks.map((_, i) => start + tracks.slice(0, i).reduce((sum, w) => sum + w + gap, 0));
        const rights = lefts.map((left, i) => left + tracks[i]);
        const near = (lines, at) => lines.some((line) => Math.abs(line - at) < 0.6);
        const wrong = [...row.querySelectorAll(":scope > .interspan-field, .interspan-clearable, .interspan-filters > .interspan-picker, :scope > .interspan-control-column")]
          .filter((el) => { const [l, r] = edges(el); return !near(lefts, l) || !near(rights, r); }).length;
        const figures = [...document.querySelectorAll(".example-stage .interspan-cell")].filter((el) => !near(lefts, edges(el)[0])).length;
        const ends = [row.querySelector(".interspan-control-column"), document.querySelector(".interspan-heading .interspan-control-column")].map(edges);
        return { wrong, figures, title: Math.abs(ends[0][1] - ends[1][1]) + Math.abs(ends[0][0] - ends[1][0]) };
      });
      eq(`Toolbar at ${width}: controls off its columns`, off.wrong, 0);
      eq(`Toolbar at ${width}: figures off its columns`, off.figures, 0);
      if (width === 1440) eq("The title's ControlColumn stands over the toolbar's end", off.title, 0, 1);
    }
    await p.setViewportSize(window0);

    // One line: a row's figures and menu stand with the name's first line beside its logo, and a button's words stand on the
    // line of the words beside it, whether a mark comes before them, after them or not at all.
    const lines = () => p.evaluate(() => {
      const probe = (el, css) => { const s = document.createElement("span"); s.style.cssText = `display:inline-block;width:0;${css}`; el.prepend(s); const r = s.getBoundingClientRect(); s.remove(); return r; };
      const base = (el) => probe(el, "height:0").bottom, middle = (el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
      const table = [...document.querySelectorAll(".interspan-table")].find((el) => el.querySelector("td .interspan-provider-logo"));
      const rows = table ? [...table.querySelectorAll("tbody tr")].map((row) => {
        const words = row.querySelector(".interspan-provider-logo + span"), at = base(words), caps = at - probe(words, "height:1cap").height / 2;
        return Math.max(Math.abs(base(row.children[1]) - at), Math.abs(middle(row.querySelector(".interspan-provider-logo")) - caps), Math.abs(middle(row.querySelector("td:last-child svg")) - caps));
      }) : [];
      const buttons = [...document.querySelectorAll(".example-stage .interspan-button:not([data-icon-only]):has(> .interspan-button-icon)")].map((button) => {
        const line = document.createElement("div"), words = document.createElement("span");
        button.replaceWith(line); words.textContent = "Words"; line.append(words, button);
        line.style.cssText = "display:flex;align-items:baseline";
        const off = Math.abs(base(words) - base(button.querySelector(".interspan-button-label")));
        line.replaceWith(button);
        return off;
      });
      return { rows: rows.length, row: Math.max(0, ...rows), buttons: buttons.length, button: Math.max(0, ...buttons) };
    });
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 900 });
      await visit("/pages/table/");
      const table = await lines();
      eq(`Rows with logos at ${width}`, table.rows, 3);
      eq(`A row with a logo at ${width} reads from its first line`, table.row, 0, 0.6);
      // The page is drawn before its script runs; the script tells the width.
      await p.locator(".interspan-table-edge[aria-valuenow]").first().waitFor();
      eq(`Column edges at ${width} tell their width`, await p.locator(".interspan-table-edge:not([aria-valuenow])").count(), 0);
      await visit("/pages/button/");
      const button = await lines();
      eq(`Buttons with a mark at ${width}`, Number(button.buttons > 1), 1);
      eq(`A button with a mark at ${width} stands on its words' line`, button.button, 0, 0.6);
    }
    await p.setViewportSize(window0);

    // On a phone: a toolbar in an Inspector fills its column, and a header button in an element of the page's own is a
    // peer of the one beside it.
    await p.setViewportSize({ width: 390, height: 900 });
    await visit("/pages/toolbar/");
    await p.locator(".example-stage").getByRole("button", { name: "Filters", exact: true }).click();
    const drawer = await p.evaluate(() => {
      const row = document.querySelector("dialog[open] .interspan-toolbar-row"), line = row.getBoundingClientRect();
      const controls = [...row.querySelectorAll(".interspan-clearable, .interspan-segmented, .interspan-filters > .interspan-picker")];
      return { controls: controls.length, off: Math.max(...controls.map((el) => Math.abs(el.getBoundingClientRect().left - line.left) + Math.abs(el.getBoundingClientRect().right - line.right))) };
    });
    eq("Controls in the Inspector's toolbar", drawer.controls, 3);
    eq("The Inspector's toolbar controls fill its column", drawer.off, 0, 0.6);
    await visit("/blocks/admin/view/");
    const peers = await p.evaluate(() => {
      const heading = document.querySelector('.interspan-page[data-layout="app"] .interspan-page-main .interspan-heading');
      const actions = document.createElement("div"), span = document.createElement("span"), button = document.createElement("button");
      actions.className = "interspan-heading-actions";
      Object.assign(button.dataset, { size: "small", sizeDefault: "", variant: "secondary" });
      button.className = "interspan-button"; button.innerHTML = '<span class="interspan-button-label">Export</span>';
      span.append(button.cloneNode(true)); actions.append(button, span);
      heading.querySelector(":scope > .interspan-heading-actions")?.remove();
      heading.append(actions);
      const [a, b] = [button, span.firstChild].map((el) => el.getBoundingClientRect());
      return { height: b.height, tall: a.height - b.height, wide: a.width - b.width, top: a.top - b.top };
    });
    eq("A wrapped header button is a finger high", peers.height, 44);
    eq("A wrapped header button matches the one beside it", Math.abs(peers.tall) + Math.abs(peers.wide) + Math.abs(peers.top), 0, 0.6);
    await p.setViewportSize(window0);

    // Toasts: three at most, pressable over a modal dialog, reached with F6.
    await visit("/pages/toast/");
    const toasts = p.locator(".interspan-toast:not([data-leaving])");
    for (const name of ["Note", "Success", "Warning", "Error"]) await stage.getByRole("button", { name, exact: true }).press("Enter");
    await has("Three toasts show at once", toasts, 3);
    await inside(toasts.last(), "Toast");
    await p.keyboard.press("F6");
    await focused("F6 reaches the toasts", p.locator(".interspan-toaster-list"));
    await p.keyboard.press("F6");
    await focused("F6 goes back", stage.getByRole("button", { name: "Error", exact: true }));
    await stage.getByRole("button", { name: "Webhook" }).press("Enter");
    await has("Toasts move into the dialog", p.locator("dialog[open] .interspan-toast:not([data-leaving])"), 3);
    await toasts.last().getByRole("button", { name: "Close" }).click();
    await has("Closing a toast leaves the dialog", p.locator("dialog[open]"), 1);

    // On a phone a toast stands above what the screen keeps at the window's foot.
    await visit("/pages/toast/");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => {
      const foot = document.createElement("div");
      foot.className = "interspan-app-frame-status";
      foot.style.cssText = "position:fixed;inset:auto 0 0;block-size:60px";
      document.body.append(foot);
    });
    await stage.getByRole("button", { name: "Note", exact: true }).press("Enter");
    eq("A toast clears the foot on a phone", await toasts.last().evaluate(el => Number(el.getBoundingClientRect().bottom <= innerHeight - 60)), 1);
    await p.setViewportSize(window0);

    // Menu: a tick stays open, a right click opens at the pointer, Shift F10 under what has focus.
    await visit("/pages/menu/");
    await stage.getByRole("button", { name: "View" }).press("Enter");
    const tick = p.getByRole("menuitemcheckbox", { name: "Latency" });
    await tick.click();
    eq("A ticked item stays open and on", Number((await tick.getAttribute("aria-checked")) === "true"), 1);
    await inside(p.locator(".interspan-picker-panel:popover-open"), "Menu with a choice");
    await visit("/pages/context-menu/");
    const card = stage.locator("a").first();
    await card.click({ button: "right", position: { x: 40, y: 20 } });
    const at = await card.boundingBox(), opened = await p.locator(".interspan-picker-panel:popover-open").boundingBox();
    eq("A right click opens at the pointer", opened.x - at.x, 40, 2);
    await p.keyboard.press("Escape");
    await card.press("Shift+F10");
    await has("Shift F10 opens it", p.getByRole("menu"), 1);
    await p.keyboard.press("Escape");
    await focused("and focus goes back", card);

    // A Picker searched elsewhere: groups before typing, a line while it looks, a failure that can be tried again.
    await visit("/pages/picker/");
    const project = p.locator(".example-stage").getByRole("combobox", { name: "Project", exact: true });
    await project.click();
    const projects = p.getByRole("listbox", { name: "Project" });
    eq("Picker groups its options", await projects.getByRole("group", { name: "Starred" }).count(), 1);
    await inside(p.locator(".interspan-picker-panel:popover-open"), "Searched Picker");
    await p.keyboard.type("down");
    await projects.getByText("Try again").waitFor();
    eq("Picker holds its step at the foot", await projects.getByRole("option").count(), 1);
    await p.keyboard.press("Enter");
    eq("Enter tries a failed search again", Number(await projects.getAttribute("aria-busy") === "true"), 1);
    await p.locator(".interspan-picker-search").fill("wayne");
    await projects.locator('[aria-selected="false"]', { hasText: "ops@wayne.com" }).waitFor();
    await p.keyboard.press("Enter");
    eq("Picker keeps a found choice's name", Number((await project.textContent()).includes("Wayne")), 1);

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
