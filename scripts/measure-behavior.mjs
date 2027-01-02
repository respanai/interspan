// Uses components as a reader does, in React and in Solid, in the places they have gone wrong before: see
// scripts/behavior/scenes.jsx. Every expectation holds in both.
import { transformAsync } from "@babel/core";
import presetSolid from "babel-preset-solid";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const at = (path) => new URL(path, import.meta.url).pathname;

async function bundle(framework) {
  const solid = {
    name: "solid",
    setup(b) {
      b.onLoad({ filter: /\/scripts\/behavior\/.*\.jsx$/ }, async ({ path }) => {
        const { code } = await transformAsync(await readFile(path, "utf8"), { presets: [presetSolid], filename: path, babelrc: false, configFile: false });
        return { contents: code, loader: "js" };
      });
    },
  };
  const { outputFiles } = await build({
    entryPoints: [at("behavior/scenes.jsx")],
    bundle: true,
    write: false,
    format: "iife",
    jsx: "automatic",
    conditions: ["browser"],
    define: { "process.env.NODE_ENV": '"production"' },
    alias: {
      "interspan-under-test/charts": at(`../packages/${framework}/dist/charts.js`),
      "interspan-under-test": at(`../packages/${framework}/dist/index.js`),
      framework: at(`behavior/${framework}.jsx`),
    },
    plugins: framework === "solid" ? [solid] : [],
    logLevel: "error",
  });
  return outputFiles[0].text;
}

/** What is done in each scene, and what it comes to. */
const uses = {
  async phoneHeader(p, is) {
    await p.setViewportSize({ width: 390, height: 800 });
    const middle = (selector) => p.locator(selector).evaluate((e) => { const b = e.getBoundingClientRect(); return Math.round(b.top + b.height / 2); });
    const row = 23;
    for (const [name, selector] of [["title", ".interspan-heading-title"], ["menu", ".interspan-header-menu"]]) {
      const at = await middle(selector);
      await is(`The ${name} stands on the row's middle`, ([at, row]) => Math.abs(at - row) <= 1, true, [at, row]);
    }
    await is("The menu stands right before the title", () => Math.round(document.querySelector(".interspan-heading-title").getBoundingClientRect().left - document.querySelector(".interspan-page-main").getBoundingClientRect().left), 24);
    const arrow = () => { const box = document.querySelector(".interspan-heading-back").getBoundingClientRect(); return box.width > 10; };
    await is("No arrow goes back on a phone", arrow, false);
    await is("It is still read out", (n) => n, 1, await p.getByRole("link", { name: "Plans" }).count());
    await p.keyboard.press("Tab");
    await p.locator(".interspan-heading-back").first().focus();
    await is("and a keyboard shows it", arrow, true);
    await p.evaluate(() => document.activeElement.blur());
    await is("The title is one line, and ends on the margin at the latest", () => {
      const title = document.querySelector(".interspan-heading-title").getBoundingClientRect(), menu = document.querySelector(".interspan-page-main").getBoundingClientRect();
      return title.right <= menu.right && title.height < 40;
    }, true);
    await is("Actions with words stand under the words of the title", () => document.querySelector(".interspan-heading-actions").getBoundingClientRect().top >= document.querySelector(".interspan-heading-description").getBoundingClientRect().bottom, true);
    await is("Over the work there is no main action", (n) => n, 0, await p.getByRole("button", { name: "New chat", exact: true }).count());
    const logo = () => [...document.querySelectorAll(":is(.interspan-header, .interspan-menu-brand) > .interspan-header-home")].some((e) => e.checkVisibility());
    await is("There is no logo over the work", logo, false);
    const shown = () => getComputedStyle(document.querySelector(".interspan-header"), "::before").visibility;
    await is("At the top the title is the page's own", shown, "hidden");
    await is("and no paper lies over it", () => getComputedStyle(document.querySelector(".interspan-header")).borderImageSource, "none");
    await p.evaluate(() => window.scrollTo(0, 600));
    await p.waitForFunction(() => document.querySelector(".interspan-header").hasAttribute("data-scrolled"));
    await is("Scrolled, the row holds the title", () => [getComputedStyle(document.querySelector(".interspan-header"), "::before").visibility, document.querySelector(".interspan-header").dataset.title].join(), "visible,Recall on the very longest calls");
    await is("Its paper and its fade reach the window's edges, over what hangs out of the column", () => {
      const header = document.querySelector(".interspan-header"), box = header.getBoundingClientRect(), reaches = (part) => { const s = getComputedStyle(header, part); return parseFloat(s.left) === -box.left && parseFloat(s.right) === -box.left; };
      return [box.left > 0, reaches("::before"), reaches("::after"), document.documentElement.scrollWidth <= window.innerWidth].join();
    }, "true,true,true,true");
    await p.getByRole("button", { name: "Menu" }).click();
    await is("The open menu has the logo at its head", logo, true);
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 800, height: 800 });
    await is("From a tablet up the header is the bar", () => [document.querySelector(".interspan-header > .interspan-header-home").checkVisibility(), document.querySelector(".interspan-heading-title").getBoundingClientRect().height > 0].join(), "true,true");
  },
  async phoneBar(p, is) {
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("phoneBar"));
    await phone.getByLabel("Message", { exact: true }).tap();
    const same = (it) => it;
    /** The bar's foot, its title's middle and size, its last mark's middle and end, and the words' two edges. */
    const bar = (title, last, body) => phone.evaluate(([title, last, body]) => {
      const box = (s) => [...document.querySelectorAll(s)].at(-1).getBoundingClientRect(), middle = (r) => Math.round(r.top + r.height / 2);
      const mark = box(last), at = box(title), b = box(body);
      return `title ${middle(at)} ${getComputedStyle(document.querySelector(title)).fontSize}, mark ${middle(mark)}, edges ${Math.round(b.left)} ${Math.round(b.right)}`;
    }, [title, last, body]);
    const page = await bar(".interspan-heading-title", ".interspan-heading-actions .interspan-button", ".interspan-agent-workspace-prompt .interspan-promptbox");
    await is("A page's edges on a phone", same, "title 23 18px, mark 23, edges 16 374", page);
    await phone.evaluate(() => window.openThread());
    await phone.locator(".interspan-inspector").waitFor();
    const thread = await bar(".interspan-inspector-head h2", ".interspan-inspector-close", ".interspan-inspector .interspan-promptbox");
    await is("The thread's are the same", same, page.replace(/23/g, "22"), thread.replace(/23/g, "22"));
    await is("and its bar is as high", same, 45, await phone.evaluate(() => Math.round(document.querySelector(".interspan-inspector-head").getBoundingClientRect().height)));
    await phone.getByLabel("Reply", { exact: true }).tap();
    await phone.locator(".interspan-inspector-close").tap();
    await phone.locator(".interspan-inspector").waitFor({ state: "detached" });
    await is("Leaving it leaves the chat's field alone, or a keyboard would come up", same, false, await phone.evaluate(() => document.activeElement.matches("textarea")));
    await is("and its bar where it was", same, page, await bar(".interspan-heading-title", ".interspan-heading-actions .interspan-button", ".interspan-agent-workspace-prompt .interspan-promptbox"));
    await phone.close();
  },
  async profileHeader(p, is) {
    const width = (selector) => p.locator(selector).first().evaluate((e) => e.getBoundingClientRect().width), face = ".interspan-profile-header .interspan-avatar-mark";
    await p.setViewportSize({ width: 1440, height: 800 });
    await is("The picture is four pixels to a cell", (w) => w, 128, await width(face));
    await is("The words stand beside the picture, under the scene", () => { const at = (s) => document.querySelector(`.interspan-profile-header ${s}`).getBoundingClientRect(); return at("h1").left > at(".interspan-avatar-mark").right && at("h1").top > at(".interspan-profile-banner").bottom; }, true);
    await is("Only whole squares count", () => document.querySelectorAll(".interspan-profile-header-part > [data-on]").length, 7);
    await p.setViewportSize({ width: 390, height: 800 });
    await is("On a phone it is three", (w) => w, 96, await width(face));
    await is("and the words go under it", () => { const at = (s) => document.querySelector(`.interspan-profile-header ${s}`).getBoundingClientRect(); return at("h1").top > at(".interspan-avatar-mark").bottom && at(".interspan-button").bottom <= at(".interspan-avatar-mark").bottom + 1; }, true);
    const title = () => document.querySelector(".interspan-header").dataset.title;
    await is("The name is not said twice at the top", title, "");
    await p.evaluate(() => window.scrollTo(0, 100));
    await p.waitForTimeout(100);
    await is("nor while it is still in view", title, "");
    await p.evaluate(() => window.scrollTo(0, 600));
    await p.waitForFunction(() => document.querySelector(".interspan-header").dataset.title);
    await is("Past it, the row holds the name", title, "Maya Patel");
  },
  // What a finger fills is what a pointer fills: the same box in the same color, from the first touch until the menu closes.
  async rowFills(p, is) {
    const same = (it) => it, kinds = [
      ["a link", true, 'a[href="#Inbox"]'], ["a group's name", true, ".interspan-nav-name .interspan-text"], ["a place", true, 'a[href="#general"]'], ["a place with a count", true, 'a[href="#random"]'],
      ["a page under it", true, 'a[href="#thread"]'], ["one under that", true, 'a[href="#subthread"]'],
      ["a row", false, ".interspan-rows li > button"], ["a table's row", false, "tbody td"], ["a card with a right click", false, "#card"], ["a tile", false, ".interspan-tiles a"],
      ["the first message", false, ".interspan-message-run-item"], ["the next message", false, ".interspan-message-run-item + .interspan-message-run-item"],
    ];
    const open = async (hasTouch) => {
      const page = await p.context().browser().newPage({ viewport: { width: 390, height: 1000 }, hasTouch, isMobile: hasTouch });
      await page.goto(p.url());
      await page.evaluate(() => window.show("rowFills"));
      // The veil and the sheet stand over the row: out of the way, so that what is left is the row.
      await page.addStyleTag({ content: "*, ::before, ::after { transition: none !important; animation: none !important } [data-sheet], [data-sheet]::backdrop, .interspan-message-run-actions { opacity: 0 !important }" });
      return page;
    };
    /** Where two pictures differ, from the top of what was filled, and the color in the first spot of it, which no word reaches. */
    const filled = (page, from, before, after) => page.evaluate(async ([from, ...shots]) => {
      const [a, b] = await Promise.all(shots.map(async (shot) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob()), canvas = new OffscreenCanvas(image.width, image.height).getContext("2d");
        canvas.drawImage(image, 0, 0);
        return canvas.getImageData(0, 0, image.width, image.height);
      }));
      let [left, top, right, bottom] = [Infinity, Infinity, -1, -1];
      for (let i = 0; i < a.data.length; i += 4) {
        if (a.data[i] === b.data[i] && a.data[i + 1] === b.data[i + 1] && a.data[i + 2] === b.data[i + 2]) continue;
        const x = (i / 4) % a.width, y = Math.floor(i / 4 / a.width);
        [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
      }
      if (right < 0) return "nothing";
      const at = ((top + 1) * a.width + left + 1) * 4;
      return `${left},${top - from} ${right - left + 1}x${bottom - top + 1} rgb ${[...b.data.slice(at, at + 3)].join(" ")}`;
    }, [from, before.toString("base64"), after.toString("base64")]);
    const laptop = await open(false), phone = await open(true), cdp = await phone.context().newCDPSession(phone);
    const touch = (type, ...touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    for (const page of [laptop, phone]) await page.getByRole("button", { name: "Menu", exact: true }).click();
    for (const [name, isInMenu, selector] of kinds) {
      if (!isInMenu && await phone.locator(".interspan-menu[data-open]").count()) for (const page of [laptop, phone]) {
        await page.keyboard.press("Escape");
        await page.evaluate(() => document.activeElement.blur());
      }
      const over = (page) => page.locator(`${isInMenu ? ".interspan-menu" : ".interspan-page-main"} ${selector}`).first();
      const middle = async (page) => { const box = await over(page).boundingBox(); return { x: box.x + 40, y: box.y + box.height / 2, top: Math.round(box.y) }; };
      await laptop.mouse.move(389, 999);
      let rest = await laptop.screenshot();
      const pointer = await middle(laptop);
      await laptop.mouse.move(pointer.x, pointer.y);
      await laptop.waitForTimeout(50);
      let hovered = await filled(laptop, pointer.top, rest, await laptop.screenshot());
      // A card fills under a pointer only where it says so itself.
      const isPlain = selector === "#card";
      await is(`A pointer fills ${name}`, same, isPlain, hovered === "nothing");
      rest = await phone.screenshot();
      const finger = await middle(phone);
      await touch("touchStart", { x: finger.x, y: finger.y });
      await phone.waitForTimeout(200);
      const touched = await filled(phone, finger.top, rest, await phone.screenshot());
      if (isPlain) hovered = touched;
      await is(`A finger fills ${name}`, same, true, touched !== "nothing");
      await is(`as a pointer does ${name}`, same, hovered, touched);
      await phone.locator("[data-sheet]").waitFor();
      await touch("touchEnd");
      await phone.waitForTimeout(100);
      await is(`and ${name} stays so while its menu is open`, same, hovered, await filled(phone, finger.top, rest, await phone.screenshot()));
      await phone.touchscreen.tap(195, 4);
      await phone.locator("[data-sheet]").waitFor({ state: "detached" });
      await phone.evaluate(() => document.activeElement.blur());
      await is(`and not after that, ${name}`, same, "nothing", await filled(phone, finger.top, rest, await phone.screenshot()));
    }
    // The sidebar has a ground of its own, and the fill shows on that too, from edge to edge.
    await laptop.setViewportSize({ width: 1280, height: 1000 });
    await laptop.mouse.move(900, 999);
    const rest = await laptop.screenshot(), edges = [];
    for (const name of ["general", "thread", "subthread"]) {
      await laptop.locator(`.interspan-sidebar a[href="#${name}"]`).hover();
      await laptop.waitForTimeout(50);
      const box = await filled(laptop, 0, rest, await laptop.screenshot());
      edges.push(box.replace(/,-?\d+ /, " "));
    }
    await is("In a sidebar too, and every row's fill has the same edges", same, [edges[0], edges[0], edges[0], false].join(), [...edges, edges[0] === "nothing"].join());
    await laptop.close();
    await phone.close();
  },
  async menuSwipe(p, is) {
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("menuSwipe"));
    await phone.waitForSelector(".interspan-rows li");
    const cdp = await phone.context().newCDPSession(phone);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
    /** Draws a finger from a place by so much, slow enough that the distance decides, and leaves it there. */
    const draw = async (x, y, across, down = 0) => {
      await touch("touchStart", x, y);
      for (let i = 1; i <= 8; i++) {
        await touch("touchMove", x + (across * i) / 8, y + (down * i) / 8);
        await phone.waitForTimeout(16);
      }
      await phone.waitForTimeout(120);
    };
    const swipe = async (...drawn) => {
      await draw(...drawn);
      await touch("touchEnd");
      await phone.waitForTimeout(400);
    };
    const same = (it) => it;
    // A drag the page holds is not the browser's: no swipe back or forward, and nothing bounces.
    await phone.evaluate(() => { document.addEventListener("touchstart", () => { window.held = false; }); window.addEventListener("touchmove", (e) => { window.held = e.defaultPrevented; }); });
    const isHeld = () => phone.evaluate(() => window.held);
    const isOpen = () => phone.evaluate(() => `${document.querySelector(".interspan-menu").hasAttribute("data-open")} ${document.querySelector(".interspan-menu").checkVisibility()}`);
    const edge = () => phone.evaluate(() => Math.round(document.querySelector(".interspan-menu").getBoundingClientRect().right));
    await draw(150, 700, 120);
    await is("The menu follows the finger", same, 120, await edge());
    await touch("touchEnd");
    await phone.waitForTimeout(400);
    await is("A short swipe lets it go back", same, "false false", await isOpen());
    await swipe(100, 700, 200);
    await is("A swipe toward the end opens it", same, "true true", await isOpen());
    await is("It fills the window", same, 390, await edge());
    await swipe(200, 400, 150);
    await is("Open, the same way does nothing", same, "true true 390 true", `${await isOpen()} ${await edge()} ${await isHeld()}`);
    await draw(2, 400, 200);
    await is("nor from the window's edge, with the finger still down", same, "390 true", `${await edge()} ${await isHeld()}`);
    await touch("touchEnd");
    await swipe(200, 300, 5, 150);
    await is("It still scrolls up and down", same, "true true false", `${await isOpen()} ${await isHeld()}`);
    await swipe(300, 400, -200);
    await is("A swipe back closes it", same, "false false", await isOpen());
    await swipe(100, 300, 60, 200);
    await is("A drag down the page scrolls", same, "false false", await isOpen());
    await swipe(300, 700, -200);
    await is("A swipe toward the start does nothing on the page", same, "false false true", `${await isOpen()} ${await isHeld()}`);
    const row = await phone.locator(".interspan-rows li").first().boundingBox();
    await swipe(300, row.y + row.height / 2, -90);
    await is("It still shows a row's actions", same, "1 false false", `${await phone.locator("li[data-swiped]").count()} ${await isOpen()}`);
    await swipe(150, row.y + row.height / 2, 200);
    await is("A swipe on an open row closes the row alone", same, "0 false false", `${await phone.locator("li[data-swiped]").count()} ${await isOpen()}`);
    await swipe(100, row.y + row.height / 2, 200);
    await is("On a closed row it opens the menu, not the row", same, "true true ", `${await isOpen()} ${await phone.evaluate(() => window.told.join())}`);
    await swipe(300, 400, -200);
    const wide = await phone.locator("#wide").boundingBox();
    await phone.evaluate(() => { document.querySelector("#wide").scrollLeft = 300; });
    await swipe(100, wide.y + 10, 200);
    await is("What can scroll back scrolls", same, "false false", await isOpen());
    await phone.evaluate(() => { document.querySelector("#wide").scrollLeft = 0; });
    await phone.evaluate(() => document.querySelector("#wide").setAttribute("data-swipes", "both"));
    await swipe(100, wide.y + 10, 200);
    await is("What swipes both ways keeps its swipe", same, "false false", await isOpen());
    await phone.evaluate(() => document.querySelector("#wide").removeAttribute("data-swipes"));
    await phone.evaluate(() => document.querySelector("#wide").setAttribute("role", "dialog"));
    await swipe(100, wide.y + 10, 200);
    await is("Under what lies over the page it stays away", same, "false false true", `${await isOpen()} ${await isHeld()}`);
    await swipe(300, wide.y + 10, -100);
    await is("and a part of that still scrolls", same, true, await phone.evaluate(() => document.querySelector("#wide").scrollLeft > 50));
    await phone.evaluate(() => { const wide = document.querySelector("#wide"); wide.removeAttribute("role"); wide.scrollLeft = 0; });
    await swipe(100, wide.y + 10, 200);
    await is("At its start it lets the swipe through", same, "true true", await isOpen());
    await phone.close();
  },
  async swipeBack(p, is) {
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("swipeBack"));
    await phone.waitForSelector(".interspan-rows li");
    const cdp = await phone.context().newCDPSession(phone);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
    const draw = async (x, y, across) => {
      await touch("touchStart", x, y);
      for (let i = 1; i <= 8; i++) {
        await touch("touchMove", x + (across * i) / 8, y);
        await phone.waitForTimeout(16);
      }
      await phone.waitForTimeout(120);
    };
    const letGo = async () => { await touch("touchEnd"); await phone.waitForTimeout(700); };
    const same = (it) => it;
    const now = () => phone.evaluate(() => [document.querySelector(".interspan-page-main:not([data-under]) .interspan-heading-title").textContent, document.querySelector(".interspan-inspector-head h2")?.textContent ?? "", document.querySelector(".interspan-menu").hasAttribute("data-open"), document.querySelectorAll("[data-under], [data-going-back], [data-drawn]").length].join());
    const left = (selector) => phone.evaluate((selector) => Math.round(document.querySelector(selector).getBoundingClientRect().left), selector);
    await phone.evaluate(() => { history.replaceState({}, "", "?at=list"); window.scrollTo(0, 500); });
    const stood = await phone.evaluate(() => Math.round([...document.querySelectorAll(".interspan-rows li")][20].getBoundingClientRect().top));
    await phone.getByText("Row 21", { exact: true }).click();
    await is("A row opens its detail", same, "One,,false,0", await now());
    await phone.evaluate(() => window.scrollTo(0, 0));
    const edge = await left(".interspan-page-main");
    await draw(100, 500, 200);
    await is("The detail follows the finger", same, edge + 200, await left(".interspan-page-main:not([data-under])"));
    await is("The menu's button holds", same, true, (await left(".interspan-header-menu")) < 20);
    await is("Under it stands the list, where it was left", same, `${stood}`, await phone.evaluate(() => `${Math.round([...document.querySelectorAll("[data-under] .interspan-rows li")][20]?.getBoundingClientRect().top)}`));
    await is("and nothing is wider than the phone", same, 390, await phone.evaluate(() => document.documentElement.scrollWidth));
    await letGo();
    await is("Let go, the list is there and the menu stays shut", same, "Work,,false,0", await now());
    await draw(100, 500, 200);
    await letGo();
    await is("On the list the same swipe opens the menu", same, "Work,,true,0", await now());
    await draw(300, 500, -250);
    await letGo();
    await phone.getByText("Row 2", { exact: true }).click();
    await draw(100, 500, 60);
    await letGo();
    await is("A short swipe leaves the detail", same, `One,,false,0,${edge}`, `${await now()},${await left(".interspan-page-main")}`);
    await phone.getByRole("button", { name: "Details" }).click();
    await phone.getByRole("button", { name: "Open thread" }).click();
    await is("A panel shows no arrow either", same, true, await phone.evaluate(() => document.querySelector(".interspan-inspector-head > [data-mark=back]").getBoundingClientRect().width < 2));
    await draw(100, 500, 200);
    await letGo();
    await is("In a panel a swipe goes to what the panel showed before", same, "One,Threads,false,0", await now());
    await draw(100, 500, 200);
    await is("then takes the panel away", same, 200, await left(".interspan-dock-panel"));
    await letGo();
    await is("and the detail is there", same, "One,,false,0", await now());
    await draw(100, 500, 200);
    await letGo();
    await is("The next goes back to the list", same, "Work,,false,0", await now());
    await phone.close();
  },
  async pageActions(p, is) {
    await p.setViewportSize({ width: 1300, height: 800 });
    const line = () => { const t = document.querySelector(".interspan-heading-title").getBoundingClientRect(), middle = (t.top + t.bottom) / 2; return [...document.querySelectorAll(".interspan-page-actions .interspan-button, .interspan-page-actions .interspan-segmented, .interspan-page-actions .interspan-field")].every((e) => { const b = e.getBoundingClientRect(); return b.left > t.left && Math.abs((b.top + b.bottom) / 2 - middle) < 2; }); };
    await is("On a desktop everything stands on the title's line", line, true);
    await p.setViewportSize({ width: 390, height: 800 });
    await p.waitForSelector(".interspan-page-actions-icons");
    await is("On a phone its icons do", () => { const t = document.querySelector(".interspan-heading-title").getBoundingClientRect(), icons = [...document.querySelectorAll(".interspan-page-actions-icons .interspan-button")].map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left); return [icons.length, icons.every((b, i) => b.left >= (i ? icons[i - 1].right : t.right) - 1 && Math.abs((b.top + b.bottom - t.top - t.bottom) / 2) < 2)].join(); }, "3,true");
    await is("the last of them ending on the page's edge", () => { const icon = [...document.querySelectorAll(".interspan-page-actions-icons svg")].at(-1).getBoundingClientRect(), line = document.querySelector(".interspan-page-actions-line").getBoundingClientRect(); return Math.abs(icon.right - line.right) < 1; }, true);
    await is("its target 8 past it, as far as a workspace's bar holds", () => Math.round(document.querySelector(".interspan-page-actions-icons").getBoundingClientRect().right - document.querySelector(".interspan-heading").getBoundingClientRect().right), 8);
    await is("and nothing is wider than the phone", () => document.documentElement.scrollWidth, 390);
    await is("A filter that is set marks its icon", () => document.querySelector(".interspan-page-actions-filter").dataset.set, "");
    await p.getByRole("button", { name: "Filters" }).click();
    await p.getByRole("menuitemradio", { name: "Everyone" }).first().click();
    await is("and is chosen from its menu", () => window.told.join(), "owner all");
    await p.getByRole("button", { name: "Search work" }).click();
    await p.keyboard.type("a");
    await is("The search opens under the title, ready to type in", () => window.told.at(-1), "query a");
    await p.getByRole("button", { name: "Close search" }).click();
    await is("and closes", () => document.querySelectorAll(".interspan-page-actions .interspan-field").length, 0);
    await p.getByRole("button", { name: "More" }).click();
    await p.getByRole("menuitem", { name: "New plan" }).click();
    await is("Buttons without an icon are in one menu", () => window.told.at(-1), "new");
  },
  async menuMark(p, is) {
    for (const width of [390, 800]) {
      await p.setViewportSize({ width, height: 800 });
      await is(`At ${width} the mark of what waits is inside the row, where no browser cuts it`, () => {
        const mark = document.querySelector(".interspan-header-attention").getBoundingClientRect(), row = document.querySelector(".interspan-header").getBoundingClientRect();
        return mark.width > 0 && mark.left >= row.left && mark.right <= row.right && mark.top >= row.top && mark.bottom <= row.bottom;
      }, true);
    }
  },
  async phoneHeaderIcons(p, is) {
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("phoneHeaderIcons"));
    await phone.waitForTimeout(250);
    const at = await phone.evaluate(() => [...document.querySelectorAll(".interspan-heading-actions .interspan-button svg")].map((e) => { const b = e.getBoundingClientRect(); return b.left + b.width / 2; }).sort((a, b) => a - b));
    await phone.close();
    await is("The page's icons stand one target apart, with no room left for an action", (at) => at.map((x, i) => Math.round(x - (at[i - 1] ?? 0))).slice(1).join(), "44", at);
  },
  async sidebarHandle(p, is) {
    await p.setViewportSize({ width: 1300, height: 800 });
    const at = () => { const b = document.querySelector(".interspan-sidebar-handle").getBoundingClientRect(), side = document.querySelector(".interspan-sidebar").getBoundingClientRect(), main = document.querySelector(".interspan-page-main").getBoundingClientRect(); return [b.left === side.right, b.right <= main.left, b.top + b.height / 2].join(); };
    await is("The handle stands against the sidebar, clear of the work, halfway down", at, "true,true,400");
    await is("It is its bar alone, with nothing of a browser's button", () => { const s = getComputedStyle(document.querySelector(".interspan-sidebar-handle")); return [s.backgroundColor, s.borderTopWidth].join(" "); }, "rgba(0, 0, 0, 0) 0px");
    const close = p.getByRole("button", { name: "Close sidebar", exact: true }), open = p.getByRole("button", { name: "Open sidebar", exact: true });
    const main = () => document.querySelector(".interspan-page-main").getBoundingClientRect().left;
    const before = await p.evaluate(main);
    await close.hover();
    await is("Under a pointer nothing on the page moves", ([now, before]) => now === before, true, [await p.evaluate(main), before]);
    await close.click();
    await is("A press closes the sidebar, and the handle stands at the window's edge", () => [window.told.join(), document.querySelector(".interspan-sidebar").checkVisibility(), document.querySelector(".interspan-sidebar-handle").getBoundingClientRect().left].join(), "close,false,0");
    await is("The work takes the room", ([now, before]) => now < before, true, [await p.evaluate(main), before]);
    await p.keyboard.press("Enter");
    await is("It keeps the keyboard, which opens it again", () => [window.told.join(), document.querySelector(".interspan-sidebar").checkVisibility()].join(), "close,open,true");
    await p.locator(".interspan-sidebar").getByRole("link", { name: "Logs", exact: true }).focus();
    await p.evaluate(() => window.setOpen(false));
    await is("Closed from within, the keyboard goes to the handle", () => document.activeElement.className, "interspan-sidebar-handle");
    await p.setViewportSize({ width: 390, height: 800 });
    await is("There is none on a phone", (n) => n, 0, await open.count());
  },
  async updateButton(p, is) {
    const button = p.getByRole("button", { name: "Reload to update", exact: true });
    await p.setViewportSize({ width: 1300, height: 800 });
    await is("There is one on a desk", (n) => n, 1, await button.count());
    await is("It is as wide as a row, over the account", () => {
      const box = (selector) => document.querySelector(`.interspan-sidebar ${selector}`).getBoundingClientRect();
      const b = box(".interspan-update"), row = box(".interspan-nav a");
      return [b.left - row.left, b.right - row.right, b.bottom < box(".interspan-sidebar-foot").top].join();
    }, "0,0,true");
    await button.click();
    await is("A press brings the version", () => window.told.join(), "update");
    await p.setViewportSize({ width: 390, height: 800 });
    await is("There is one on a phone", (n) => n, 1, await button.count());
    await is("It says its word, and stands after the title, at the row's end", () => {
      const box = (selector) => document.querySelector(selector).getBoundingClientRect();
      const b = box(".interspan-header .interspan-update"), title = box(".interspan-heading-title"), row = box(".interspan-page-main");
      return [document.querySelector(".interspan-header .interspan-update-name").checkVisibility(), title.right <= b.left, Math.abs(b.right - row.right) <= 1, Math.abs(b.top + b.height / 2 - 23) <= 1].join();
    }, "true,true,true,true");
    await is("The page's icons end before it, targets and all", () => getComputedStyle(document.querySelector(".interspan-page")).getPropertyValue("--interspan-page-hang").trim(), "0%");
    await p.getByRole("button", { name: "Menu" }).click();
    await is("The open menu has one too", (n) => n, 1, await button.count());
  },
  async updateButtonTight(p, is) {
    await p.setViewportSize({ width: 390, height: 800 });
    await is("Beside a long title it is the picture alone", () => {
      const b = document.querySelector(".interspan-header .interspan-update"), title = document.querySelector(".interspan-heading-title").getBoundingClientRect();
      return [b.querySelector("span").checkVisibility(), b.offsetWidth === b.offsetHeight, title.right <= b.getBoundingClientRect().left].join();
    }, "false,true,true");
  },
  async primaryAction(p, is) {
    await p.setViewportSize({ width: 1300, height: 800 });
    await is("A primary action is as wide as a row, its icon and words over theirs", () => {
      const box = (selector) => document.querySelector(`.interspan-sidebar ${selector}`).getBoundingClientRect();
      const button = box(".interspan-sidebar-actions > .interspan-button"), row = box(".interspan-nav a");
      const icon = box(".interspan-sidebar-actions svg"), place = box(".interspan-nav a svg");
      return [button.left - row.left, button.right - row.right, icon.left - place.left].map(Math.round).join();
    }, "0,0,0");
    await p.setViewportSize({ width: 390, height: 800 });
    await p.getByRole("button", { name: "Menu" }).click();
    const action = p.getByRole("button", { name: "New chat", exact: true });
    await is("On a phone the open menu has one", (n) => n, 1, await action.count());
    await p.waitForFunction(() => document.querySelector(".interspan-menu").getAnimations().length === 0);
    const foot = () => { const b = document.querySelector(".interspan-menu-main > .interspan-button").getBoundingClientRect(); return [b.left, b.height, innerHeight - b.bottom].map(Math.round).join(); };
    await is("at its foot, on the margin, a target high", foot, "16,44,16");
    await p.evaluate(() => { const list = document.querySelector(".interspan-menu .interspan-nav ul:last-of-type"); for (let i = 0; i < 40; i++) list.append(list.lastElementChild.cloneNode(true)); });
    await is("where it holds while the places scroll", foot, "16,44,16");
    await p.evaluate(() => { const menu = document.querySelector(".interspan-menu"); menu.scrollTop = menu.scrollHeight; });
    await is("and the last place scrolls clear of it", () => [...document.querySelectorAll(".interspan-menu .interspan-nav a")].pop().getBoundingClientRect().bottom < document.querySelector(".interspan-menu-main > .interspan-button").getBoundingClientRect().top, true);
    await action.click();
    await is("It closes the menu as it works", () => document.querySelector(".interspan-menu").hasAttribute("data-open"), false);
  },
  async phoneSearch(p, is) {
    await p.setViewportSize({ width: 390, height: 800 });
    const search = p.getByRole("button", { name: "Search" });
    await is("Over the work there is no search", (n) => n, 0, await search.count());
    await p.getByRole("button", { name: "Menu" }).click();
    await is("The open menu has one search", (n) => n, 1, await search.count());
    await p.waitForFunction(() => document.querySelector(".interspan-menu").getAnimations().length === 0);
    await is("It stands at the menu's foot, across from the main action and as high", () => {
      const box = (selector) => document.querySelector(`.interspan-menu-foot ${selector}`).getBoundingClientRect();
      const search = box(".interspan-command-trigger"), action = box(".interspan-button");
      return [search.width, search.height, innerWidth - box(".interspan-menu-self").right - action.left, search.top - action.top].map(Math.round).join();
    }, "44,44,0,0");
    await is("with the account's picture, the one way to their page", (n) => n, 1, await p.getByRole("link", { name: "ada", exact: true }).count());
    await is("The first place has the keyboard", () => document.activeElement.textContent, "Inbox");
    await search.click();
    await p.getByRole("option", { name: "Logs" }).click();
    await is("A choice closes the menu", () => document.querySelector(".interspan-menu").hasAttribute("data-open"), false);
  },
  async scrollFade(p, is) {
    await p.setViewportSize({ width: 1300, height: 800 });
    const fades = () => getComputedStyle(document.querySelector(".interspan-sidebar .interspan-nav")).maskImage !== "none";
    await p.evaluate(() => { document.querySelector(".interspan-sidebar .interspan-nav").scrollTop = 200; });
    await is("A list with more past its edge fades there", fades, true);
    await p.evaluate(() => window.few());
    await is("Scrolled, then short enough to fit, it does not", fades, false);
  },
  async unreadAway(p, is) {
    const said = () => [...document.querySelectorAll(".interspan-nav-unseen")].filter((e) => e.checkVisibility()).map((e) => `${e.dataset.where}: ${e.textContent || "none"}`).join();
    const tops = () => [...document.querySelectorAll(".interspan-nav li > a")].filter((e) => e.checkVisibility()).map((e) => Math.round(e.getBoundingClientRect().top + (e.closest(".interspan-menu") ?? e.closest(".interspan-nav")).scrollTop)).join();
    for (const [what, width, side] of [["sidebar", 1300, ".interspan-sidebar .interspan-nav"], ["phone's menu", 390, ".interspan-menu"]]) {
      await p.setViewportSize({ width, height: 800 });
      if (width === 390) await p.locator(".interspan-header-menu").click();
      const seen = (i) => `(() => { const box = document.querySelector("${side}"), row = box.querySelector('a[href="#${i}"]').getBoundingClientRect(), style = getComputedStyle(box), room = box.getBoundingClientRect(); return row.top >= room.top + (parseFloat(style.scrollPaddingTop) || 0) && row.bottom <= room.bottom - (parseFloat(style.scrollPaddingBottom) || 0); })()`;
      await p.locator(side).evaluate((e) => { e.scrollTop = 0; });
      await is(`In the ${what}, unread rows under what shows are counted`, said, "above: none,below: 3 new");
      const before = await p.evaluate(tops);
      await p.locator(`${side} .interspan-nav-unseen button`).click();
      await p.waitForTimeout(600);
      await is("A press brings the nearest one into view", seen(30), true);
      await is("and the rest stay counted, on both sides, without the site's own places", said, "above: 1 new,below: 2 new");
      await is("The buttons move no row", tops, before);
      await is("They stand inside the list, clear of its ends", (side) => {
        const room = document.querySelector(side).getBoundingClientRect();
        const [above, below] = [...document.querySelectorAll(`${side} .interspan-nav-unseen button`)].map((e) => e.getBoundingClientRect());
        const foot = document.querySelector(`${side} .interspan-menu-foot .interspan-button`)?.getBoundingClientRect().top ?? room.bottom;
        const head = document.querySelector(`${side} .interspan-menu-brand`)?.getBoundingClientRect().bottom ?? room.top;
        return [above.top - head, foot - below.bottom].map(Math.round).join();
      }, width === 390 ? "16,24" : "24,24", side);
      await p.locator(`${side} .interspan-nav-unseen[data-where="above"] button`).focus();
      await p.keyboard.press("Enter");
      await p.waitForTimeout(600);
      await is("From the keyboard, focus goes to the row", () => document.activeElement.getAttribute("href"), "#1");
    }
    await is("A strong name is as bold as an unread one, with no mark", () => ["#1", "#2", "#3"].map((href) => { const e = document.querySelector(`.interspan-menu a[href="${href}"]`); return `${getComputedStyle(e).fontWeight} ${!!e.querySelector(".interspan-badge")}`; }).join(), "600 true,600 false,400 false");
    await p.evaluate(() => window.read(() => true));
    await is("Once all is read there is no button", said, "above: none,below: none");
    await p.evaluate(() => window.read(() => false));
    await is("and it is back the moment something new comes", said, "above: none,below: 3 new");
    await p.mouse.move(0, 0);
    await is("The button has the unread mark's blue", () => getComputedStyle(document.querySelector(".interspan-menu .interspan-nav-unseen button")).backgroundColor === getComputedStyle(document.querySelector(".interspan-separator")).color, true);
    await is("An unread separator has the unread mark's color, line and word", () => {
      const e = document.querySelector(".interspan-separator");
      const blue = getComputedStyle(e).color;
      return blue === getComputedStyle(e, "::before").borderTopColor && blue !== getComputedStyle(document.body).color;
    }, true);
  },
  async foldingGroups(p, is) {
    await p.setViewportSize({ width: 1300, height: 800 });
    const places = p.locator(".interspan-sidebar");
    const channels = places.getByRole("button", { name: "Channels", exact: true });
    const rows = () => [...document.querySelectorAll(":is(.interspan-sidebar, .interspan-menu[data-open]) :is(li > a, .interspan-nav-folder > button)")].filter((e) => e.checkVisibility()).map((e) => e.textContent).join();
    await is("A group starts as the page says", rows, "general,design3,random,betaBeta,Archive,Logs");
    await places.getByRole("button", { name: "Archive" }).click();
    const add = () => Math.round(document.querySelector('.interspan-sidebar [aria-label="New channel"]').getBoundingClientRect().top);
    const top = await p.evaluate(add);
    await channels.click();
    await is("Closed, it keeps the page you are on and what is unread", rows, "general,design3,Logs");
    await is("Its name says it is closed", () => document.querySelector(".interspan-sidebar .interspan-nav-fold").getAttribute("aria-expanded"), "false");
    await is("The add button holds still", add, top);
    await places.getByRole("button", { name: "New channel" }).click();
    await is("and adds without opening it", () => window.told.join(), "Channels false,add");
    await p.evaluate(() => window.go("/random"));
    await is("The page you go to is the one kept", rows, "design3,random,Logs");
    await p.evaluate(() => window.go("/2025"));
    await is("A folder that holds the page you are on is kept", rows, "design3,Archive,2025,Logs");
    await p.evaluate(() => window.go("/general"));
    await channels.press("Enter");
    await is("Opened by key, a folder in it is as it was left", rows, "general,design3,random,betaBeta,Archive,2025,Logs");
    await is("Names closed with nothing kept stand as far apart as groups do", () => {
      const [, dms, boxes] = [...document.querySelectorAll(".interspan-sidebar .interspan-nav-name")].map((e) => e.getBoundingClientRect());
      return Math.round(boxes.top - dms.bottom);
    }, 16);
    await is("A name's words start where the rows' words do", () => {
      const left = (e) => { const range = document.createRange(); range.selectNodeContents(e); return Math.round(range.getBoundingClientRect().left); };
      return left(document.querySelector(".interspan-sidebar .interspan-nav-fold > span")) - left(document.querySelector(".interspan-sidebar li > a"));
    }, 0);
    await p.setViewportSize({ width: 390, height: 800 });
    await p.getByRole("button", { name: "Menu" }).click();
    const menu = p.locator(".interspan-menu");
    await menu.getByRole("button", { name: "Channels", exact: true }).click();
    await is("In the menu it closes the same way and the menu stays", rows, "general,design3,Logs");
    await menu.getByRole("button", { name: "DMs" }).click();
    await is("and opens", rows, "general,design3,Maya,Logs");
    await is("Each name is a finger high", () => Math.min(...[...document.querySelectorAll(".interspan-menu .interspan-nav-fold")].map((e) => Math.round(parseFloat(getComputedStyle(e, "::after").height)))), 44);
  },
  async rowEnds(p, is) {
    /** Where each mark, menu, add button and tag ends from the column's middle, when it is not on it, in all three windows. */
    const off = (side) => {
      const middle = (e) => { const { left, right } = e.getBoundingClientRect(); return (left + right) / 2; };
      const shown = (selector) => [...document.querySelectorAll(selector)].filter((e) => e.closest(side) && e.checkVisibility());
      const column = middle(shown(".interspan-nav-name .interspan-button:not(.interspan-nav-actions *) svg")[0]);
      const named = (e) => e.closest("a, button").getAttribute("aria-label") ?? e.closest("a, button").textContent;
      const button = matchMedia("(hover: hover)").matches ? shown(".interspan-nav-actions:last-child svg, li > .interspan-nav-actions svg") : [];
      const middles = [...shown('.interspan-nav-badge > [data-tone="unread"]'), ...button].filter((e) => Math.abs(middle(e) - column) > 0.5);
      const ends = shown('.interspan-nav-badge > :not([data-tone="unread"], .interspan-nav-count)').filter((e) => Math.abs(e.getBoundingClientRect().right - column - 8) > 0.5);
      return [shown(".interspan-nav-badge").length, ...[...middles, ...ends].map(named)].join();
    };
    const browser = p.context().browser();
    for (const [what, side, options] of [
      ["with a mouse", ".interspan-sidebar", { viewport: { width: 1300, height: 900 } }],
      ["on a tablet", ".interspan-sidebar", { viewport: { width: 1180, height: 900 }, hasTouch: true, isMobile: true }],
      ["in a phone's menu", ".interspan-menu", { viewport: { width: 390, height: 900 }, hasTouch: true, isMobile: true }],
      ["in a narrow window's menu", ".interspan-menu", { viewport: { width: 390, height: 900 } }],
    ]) {
      const page = await browser.newPage(options);
      await page.goto(p.url());
      await page.evaluate(() => window.show("rowEnds"));
      if (side === ".interspan-menu") await page.getByRole("button", { name: "Menu", exact: true }).click();
      for (const folder of await page.locator(`${side} .interspan-nav-folder > button`).all()) await folder.click();
      await is(`All rows end in one column ${what}`, (it) => it, "15", await page.evaluate(off, side));
      if (what === "with a mouse") {
        const row = (name) => page.locator(side).getByRole("link", { name }).first();
        const turns = () => page.evaluate(() => [...document.querySelectorAll(".interspan-sidebar li[data-actions]")].slice(0, 2).map((li) => [li.querySelector(":scope > a > .interspan-nav-badge"), li.querySelector(":scope > .interspan-nav-actions")].map((e) => getComputedStyle(e).opacity).join("")).join());
        await row("channel thread unread, menu").hover();
        await page.waitForTimeout(300);
        await is("A row's mark and its menu take turns, and a row inside does not turn the one over it", (it) => it, "10,01", await turns());
      }
      await page.close();
    }
  },
  async openItems(p, is) {
    const rows = () => [...document.querySelectorAll(":is(.interspan-sidebar, .interspan-menu[data-open]) li > a")].filter((e) => e.checkVisibility()).map((e) => e.textContent).join();
    const sides = () => {
      const list = [...document.querySelectorAll(":is(.interspan-sidebar, .interspan-menu[data-open]) .interspan-nav-sub > ul")].find((e) => e.checkVisibility());
      const page = list.closest("li").querySelector("a"), box = list.getBoundingClientRect(), line = getComputedStyle(list, "::before"), icon = page.querySelector(".interspan-nav-icon").getBoundingClientRect();
      const words = (e) => { const range = document.createRange(); range.selectNodeContents(e); return Math.round(range.getBoundingClientRect().left); };
      return [words(list.querySelector("li:not([hidden]) > a")) - words(page.querySelector("span:not(.interspan-nav-icon)")), Math.round(box.left + parseFloat(line.left) + parseFloat(line.width) / 2 - icon.left - icon.width / 2)].join();
    };
    await p.setViewportSize({ width: 1300, height: 800 });
    await is("Open pages show from everywhere, others while you are on theirs", rows, "general,Same name,Same nameUnread,design,Read,random,other,Inside");
    await is("They start on their page's name, the line on its icon's middle", sides, "0,0");
    await is("A page whose pages are open is not marked as holding you", () => document.querySelectorAll(".interspan-sidebar [data-holds]").length, 0);
    await p.evaluate(() => window.go("/general/1"));
    await is("until you are on one of them", () => [...document.querySelectorAll(".interspan-sidebar [data-holds]")].map((e) => e.textContent).join(), "general");
    await p.locator(".interspan-sidebar").getByRole("button", { name: "Channels" }).click();
    await is("Closed, the group keeps the one you are on and the unread one", rows, "general,Same name,Same nameUnread");
    await p.evaluate(() => window.go("/random"));
    await is("and only the unread one from elsewhere", rows, "general,Same nameUnread,random");
    await p.setViewportSize({ width: 390, height: 800 });
    await p.getByRole("button", { name: "Menu" }).click();
    await is("The menu keeps the same", rows, "general,Same nameUnread,random");
    await is("on the same edges", sides, "0,0");
  },
  async sidebarActions(p, is) {
    await p.setViewportSize({ width: 1300, height: 800 });
    const inSidebar = p.locator(".interspan-sidebar");
    await inSidebar.getByRole("button", { name: "Retry connection" }).click();
    await inSidebar.getByRole("button", { name: "Reload" }).press("Enter");
    await is("A sidebar row with onSelect is a button that runs it once", () => window.told.join(), "retry after,reload");
    await p.mouse.move(600, 10);
    await is("It lines up with the links beside it", () => {
      const looks = [...document.querySelectorAll(".interspan-sidebar .interspan-sidebar-links :is(a, button)")].map((e) => {
        const { left, width, height } = e.getBoundingClientRect();
        const { font, color, letterSpacing } = getComputedStyle(e);
        return [left, width, height, font, color, letterSpacing].join(" ");
      });
      return `${looks.length} rows, ${new Set(looks).size} look`;
    }, "3 rows, 1 look");
    await p.setViewportSize({ width: 390, height: 800 });
    await p.getByRole("button", { name: "Menu" }).click();
    await p.locator(".interspan-menu").getByRole("button", { name: "Retry connection" }).click();
    await is("In the menu it closes the menu and gives focus back", () => `${!!document.querySelector(".interspan-menu[data-open]")} ${document.activeElement.className}`, "false interspan-header-menu");
    await is("and runs", () => window.told.length, 3);
  },
  async phoneMenu(p, is) {
    await p.setViewportSize({ width: 390, height: 900 });
    await p.locator(".interspan-header-menu").click();
    await is("Every row in an app's menu is one line, cut short inside the menu", () => {
      const line = parseFloat(getComputedStyle(document.querySelector(".interspan-menu")).lineHeight);
      const rows = [...document.querySelectorAll(".interspan-menu .interspan-nav :is(a, li > button), .interspan-menu .interspan-nav-name")].filter((e) => e.getClientRects().length);
      return `${rows.length} rows, ${rows.filter((e) => e.getBoundingClientRect().height > line || e.getBoundingClientRect().right > innerWidth).length} off`;
    }, "13 rows, 0 off");
    await is("No name is clipped through its letters: each box holds the whole line", () => {
      const clipped = [...document.querySelectorAll(".interspan-menu .interspan-nav *")].filter((e) => e.checkVisibility() && getComputedStyle(e).overflowX === "clip" && [...e.childNodes].some((n) => n.nodeType === 3) && !e.matches(".interspan-badge"));
      const cut = clipped.filter((e) => {
        const words = document.createRange(), box = e.getBoundingClientRect();
        words.selectNodeContents(e);
        const ink = words.getBoundingClientRect();
        return ink.top < box.top - 0.5 || ink.bottom > box.bottom + 0.5;
      });
      return [clipped.length > 10, ...cut.map((e) => e.textContent)].join();
    }, "true");
    await is("Rows stand 44 apart, a group's name with them, and 16 more stands between groups", () => {
      const middle = (e) => { const { top, bottom } = e.getBoundingClientRect(); return (top + bottom) / 2; };
      const all = [...document.querySelectorAll(".interspan-menu .interspan-nav :is(a, li > button), .interspan-menu .interspan-nav-name")].filter((e) => e.getClientRects().length).map(middle);
      return all.slice(1).map((y, i) => Math.round(y - all[i])).join();
    }, "44,60,44,44,60,44,44,44,60,60,44,60");
    await is("An unread name is bold, a read one is not", () => [...document.querySelectorAll('.interspan-menu a:is([href="/a"], [href="/b"])')].map((e) => getComputedStyle(e).fontWeight).join(), "600,400");
    await is("A main place says how much is new, with its mark in the rows' column, and none at 0", () => {
      const [inbox, people, chat] = ["/inbox", "/people", "/a"].map((href) => document.querySelector(`.interspan-menu a[href="${href}"]`));
      const mark = (e) => Math.round(e.querySelector(".interspan-badge").getBoundingClientRect().right);
      return [inbox.textContent, getComputedStyle(inbox).fontWeight, mark(inbox) === mark(chat), people.textContent, getComputedStyle(people).fontWeight].join();
    }, "Inbox99+Unread,600,true,People,400");
  },
  async decorations(p, is) {
    const held = () => document.querySelector(".interspan-decorations input:checked").value;
    const crown = p.getByRole("radio", { name: /Crown/ });
    const honors = () => [...document.querySelectorAll('.interspan-award[data-tier="honor"]')].map((e) => `${e.textContent} ${e.dataset.level ?? "earned"}`).join();
    await is("An honor always says its name, and is an outline until it is earned", honors, "GOATEver earned,Top eng×2 earned,10x engineer earned,MonthFirst 0");
    await is("Its name leads to who holds it", () => document.querySelector(".interspan-award-plate a").getAttribute("href"), "#maya");
    await is("A tier says no level, and a badge without one does", () => [...document.querySelectorAll('.interspan-award:not([data-tier="honor"])')].map((e) => [e.dataset.tier, e.querySelectorAll(".interspan-award-steps").length].join(" ")).join(), "common 0, 1");
    const toEarn = () => [...document.querySelectorAll(".interspan-decorations .interspan-decorations :is(legend, .interspan-decoration-name)")].map((e) => e.textContent).join() || "none";
    await is("What is not earned stands in a group of its own", toEarn, "To earn,Crown");
    await crown.click({ force: true });
    await is("A decoration not earned cannot be picked", () => window.told.length, 0);
    await p.getByRole("radio", { name: "Leaves" }).click();
    await is("The picker shows what the page holds, not what it refused", held, "bolts");
    await p.getByRole("radio", { name: "None" }).first().click();
    await is("None takes it off", () => `${window.told.join()} ${document.querySelector(".interspan-decorations input:checked").value}`, "wear leaves,wear null ");
    const parts = (id) => `${["input:checked", ".interspan-profile-banner", ".interspan-avatar-decoration"].map((part) => document.querySelectorAll(`#${id} ${part}`).length).join()} ${document.querySelector(`#${id} legend`).className}`;
    await is("A picker of the face has no banner, and no tile is picked for a mix", `(${parts})("face")`, "0,0,1 interspan-visually-hidden");
    await is("A picker of the banner leaves the face bare", `(${parts})("banner")`, "1,1,0 interspan-visually-hidden");
    await is("With the other part, every face stands on the background they have", `(${parts})("face-on")`, "1,2,1 interspan-visually-hidden");
    await is("And every background is behind the frame they have", `(${parts})("banner-behind")`, "1,1,2 interspan-visually-hidden");
    await p.evaluate(() => window.poll());
    await crown.click();
    await is("Once earned it can be picked", held, "crown");
    await is("And stands with the others, with no group left empty", toEarn, "none");
    await is("Once earned an honor has its colors", honors, "GOATEver earned,Top eng×2 earned,10x engineer earned,MonthFirst earned");
  },
  async moving(p, is) {
    // Which pictures changed in a moment, by their place on the page.
    const moved = async () => {
      const read = () => p.evaluate(() => [...document.querySelectorAll("canvas")].map((el) => el.toDataURL()));
      const before = await read();
      await p.waitForTimeout(400);
      const after = await read();
      return after.flatMap((one, i) => (one === before[i] ? [] : [i])).join();
    };
    const say = async (what, want) => { const got = await moved(); await is(what, `"${got}"`, want); };
    await say("A banner and its picture move, and in a picker the one picked; what is past the window does not", "0,1,2,3");
    await p.waitForTimeout(5000);
    await say("After five seconds all rest", "");
    await p.evaluate(() => document.querySelector("#far").scrollIntoView());
    await p.waitForTimeout(100);
    await say("The last one plays once it is scrolled to", "8");
    await p.evaluate(() => scrollTo(0, 0));
    await p.locator(".interspan-avatar-name").first().hover();
    await say("Words under a banner do not play it", "");
    await p.locator(".interspan-profile-banner-scene").first().hover();
    await say("Its scene plays it and its picture", "0,1");
    await p.getByRole("radio", { name: "Leaves" }).hover({ force: true });
    await say("A choice pointed at moves, and what was left rests", "4,5");
    await p.getByRole("radio", { name: "Stars" }).hover({ force: true });
    await say("One not earned does not", "");
    await is("A small one stands still", () => getComputedStyle(document.querySelector("svg.interspan-avatar-decoration")).animationName, "none");
    await p.locator(".interspan-avatar[data-size=large]").hover();
    await is("And hops while it is pointed at", () => getComputedStyle(document.querySelector("svg.interspan-avatar-decoration")).animationName, "interspan-decoration-hop");
    await p.locator(".interspan-profile-banner-scene").first().hover();
    const crown = await p.evaluate(() => document.querySelector("canvas").toDataURL());
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForTimeout(100);
    await say("Asked for less motion, all stand still", "");
    await is("A small one too", () => getComputedStyle(document.querySelector("svg.interspan-avatar-decoration")).animationName, "none");
    await p.getByRole("button", { name: "Wear" }).click();
    await p.waitForTimeout(100);
    await is("Another is drawn as soon as it is worn", (was) => document.querySelector("canvas").toDataURL() !== was, true, crown);
  },
  async stillMouse(p, is) {
    // Newer versions of Chrome say 0 for how far a page's first move went.
    await p.evaluate(() => { for (const by of ["movementX", "movementY"]) Object.defineProperty(MouseEvent.prototype, by, { get: () => 0 }); });
    const open = () => [...document.querySelectorAll(":is(.interspan-tooltip, .interspan-hover-card):popover-open")].map((e) => e.textContent).join(" + ") || "none";
    for (const [what, target, words] of [["Tooltip", "#tip button", "Words"], ["HoverCard", "#card a", "CardA line"], ["A row's card", "#part .interspan-rows-title", "About Maya"]]) {
      await p.evaluate(() => window.cover());
      const box = await p.locator(target).boundingBox();
      const [x, y] = [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)];
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.up();
      await p.waitForTimeout(700);
      await is(`${what}: what covered it is gone`, ([x, y, target]) => document.querySelector(target).contains(document.elementFromPoint(x, y)), true, [x, y, target]);
      await is(`${what} stays closed under a mouse that stands still`, open, "none");
      // Safari sends a move to where the mouse was. There is no Safari to run here.
      await p.evaluate(([x, y]) => document.elementFromPoint(x, y).dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX: x, clientY: y })), [x, y]);
      await p.waitForTimeout(500);
      await is(`${what} stays closed as the browser says it moved by nothing`, open, "none");
      if (what === "HoverCard") await is("A page is not told to load what a still mouse is over", () => window.told.length, 0);
      await p.mouse.move(x + 2, y);
      await p.waitForTimeout(500);
      await is(`${what} opens once the mouse moves`, open, words);
      await p.mouse.down();
      await p.mouse.up();
      await p.mouse.move(x, y);
      await p.waitForTimeout(500);
      await is(`${what} stays closed after a press, as the mouse moves on`, open, "none");
      await p.mouse.move(0, 0);
      await p.waitForTimeout(500);
    }
    // From the last thing on the page, Tab goes to the browser first.
    await p.keyboard.press("Tab");
    for (const words of ["Words", "CardA line", "About Maya"]) {
      await p.keyboard.press("Tab");
      await p.waitForTimeout(500);
      await is(`The keyboard opens ${words}`, open, words);
    }
  },
  async people(p, is) {
    const open = () => [...document.querySelectorAll(".interspan-hover-card:popover-open")].map((e) => e.textContent).join(" + ") || "none";
    const over = async (selector, nth = 0) => { await p.locator(selector).nth(nth).hover(); await p.waitForTimeout(500); };
    const away = async () => { await p.mouse.move(0, 0); await p.waitForTimeout(500); };
    const left = () => document.querySelector(".interspan-hover-card").getBoundingClientRect().left;
    // The name reaches over the picture and the gaps, so these are pointed at by where they are.
    const at = async (selector, side = 0) => {
      const box = await p.locator(selector).first().boundingBox();
      await p.mouse.move(side ? box.x + box.width + side : box.x + box.width / 2, box.y + box.height / 2);
      await p.waitForTimeout(500);
    };
    // A speaker's card, and a PressCard, open on a press and on nothing else.
    const press = async (selector, options) => { await p.locator(selector).first().click(options); await p.waitForTimeout(100); };
    await over(".interspan-message-run-name");
    await is("A pointer on a speaker opens nothing", open, "none");
    const spot = await p.locator(".interspan-message-run-avatar").boundingBox();
    await p.mouse.click(spot.x + 5, spot.y + 5);
    await p.waitForTimeout(100);
    await is("A press on the picture opens the card", open, "About ada");
    await is("The link under the press is not followed", () => location.hash, "");
    await is("The name says that it is open", () => document.querySelector(".interspan-message-run-author").getAttribute("aria-expanded"), "true");
    const start = await p.evaluate(left);
    await press(".interspan-message-run-name");
    await is("A second press closes it", open, "none");
    await press(".interspan-message-run-author .interspan-award");
    await is("What is worn after the name opens it", open, "About ada");
    await is("At the same place", left, start);
    await press(".interspan-message-run-body");
    await is("A press on the message puts it away and opens none", open, "none");
    await p.locator(".interspan-message-run-author").focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    await is("The keyboard opens a speaker's card", open, "About ada");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await is("Escape puts it away", open, "none");
    await is("And the name has the focus again", () => document.activeElement.className, "interspan-message-run-author");
    await over("#press .interspan-avatar-name");
    await is("A pointer on a PressCard opens nothing", open, "none");
    await is("What opens it is a button", () => { const e = document.querySelector("#press .interspan-avatar"); return [e.getAttribute("role"), e.tabIndex, e.getAttribute("aria-expanded"), getComputedStyle(e).cursor].join(); }, "button,0,false,pointer");
    await p.locator("#press .interspan-avatar").focus();
    await p.keyboard.press("Space");
    await p.waitForTimeout(100);
    await is("The space bar opens it", () => document.querySelector(".interspan-profile-card-name").textContent, "Bo");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await is("And Escape leaves the keyboard on it", () => document.activeElement.className, "interspan-avatar");
    await p.keyboard.press("Space");
    await p.waitForTimeout(100);
    await is("It is one width, and its mark stands on the name's line", () => { const x = (s) => document.querySelector(`.interspan-profile-card ${s}`).getBoundingClientRect().left; return [document.querySelector(".interspan-profile-card").offsetWidth, Math.round(x(".interspan-button[data-icon-only] svg") - x("strong"))].join(); }, "288,0");
    await p.evaluate(() => document.addEventListener("click", (e) => { document.body.dataset.heard = e.target.closest("a")?.hash; }, { once: true }));
    await press(".interspan-profile-card-actions a");
    await is("A link in the card leads on, heard by the page, and closes it", () => `${location.hash} ${document.body.dataset.heard} ${document.querySelectorAll(".interspan-profile-card").length}`, "#bo #bo 0");
    await press("#taken .interspan-avatar-name");
    await is("In a link the link has the press", () => `${location.hash} ${document.querySelectorAll(".interspan-hover-card").length}`, "#row 0");
    await at("#worn .interspan-avatar-mark", 4);
    await is("The gap between a picture and its name opens the card of both", open, "About kim");
    await over("#worn .interspan-award");
    await is("So does what is worn after the name", open, "About kim");
    await away();
    await p.keyboard.press("Tab");
    await p.locator("#worn a").focus();
    await p.waitForTimeout(200);
    await is("A link with a card in it opens the card by keyboard", open, "About kim");
    await p.locator("#worn a").blur();
    await is("In a narrow column what is worn stays on the name's line", () => {
      const [name, ...worn] = [...document.querySelectorAll("#table .interspan-avatar-name, #table .interspan-award")].map((e) => e.getBoundingClientRect());
      return worn.length === 3 && worn.every((box) => box.left >= name.right && Math.abs(box.top + box.bottom - name.top - name.bottom) < 4);
    }, true);
    await over("#choose .interspan-rows-title");
    await is("A row's title opens the card", open, "About maya");
    await over("#choose .interspan-rows-brand", 1);
    await is("The next row's opens in its place", open, "About alex");
    await p.locator(".interspan-hover-card a").click();
    await is("A press in the card does not choose the row", () => window.told.join(), "");
    await away();
    const row = await p.locator("#choose li").first().boundingBox();
    await p.mouse.move(row.x + row.width - 20, row.y + row.height / 2);
    await p.waitForTimeout(500);
    await is("The room beside a title opens nothing", open, "none");
    await over("#open .interspan-rows-title");
    await is("A row that opens something has its card too", open, "About noor");
    await p.locator("#open button").click();
    await p.waitForTimeout(100);
    await is("A press opens the row and puts the card away", open, "none");
    await is("The row tells the page", () => window.told.join(), "open noor");
    await away();
    for (const [i, name] of ["Zoe", "Ian"].entries()) {
      await over("#across .interspan-avatar", i);
      await is(`On one line, ${i ? "with" : "without"} actions, a picture opens it`, open, `About ${name}`);
      await away();
    }
    await is("On one line the picture and unread stand clear of the title", () => [...document.querySelectorAll("#across .interspan-rows-line")].every((line) => {
      const [face, dot, title] = [".interspan-avatar", ".interspan-badge", ".interspan-rows-title"].map((part) => line.querySelector(part).getBoundingClientRect());
      return face.right <= dot.left && dot.right <= title.left;
    }), true);
    await p.keyboard.press("Tab");
    await p.locator("#choose li").first().focus();
    await p.keyboard.press("ArrowDown");
    await p.waitForTimeout(200);
    await is("The arrows bring each row's card", open, "About alex");
    await p.keyboard.press("ArrowDown");
    await p.waitForTimeout(400);
    await is("A row without one shows none", open, "none");
  },
  async stackedLists(p, is) {
    const starts = (selector) => new Set([...document.querySelectorAll(selector)].map((e) => Math.round(e.getBoundingClientRect().left))).size;
    await is("Titles of stacked lists start on one line, whatever marks they have", starts, 1, ".interspan-rows-title");
    await is("Their marks share a middle, a status too", () => { const at = [...document.querySelectorAll(":is(.interspan-rows-brand, .interspan-rows-status) > *")].map((e) => { const box = e.getBoundingClientRect(); return box.left + box.width / 2; }); return Math.max(...at) - Math.min(...at) < 0.5; }, true);
    await is("The last list puts its ends under its words", () => document.querySelectorAll(".interspan-rows[data-stacked]").length, 1);
    await is("Every mark is centered on its words", () => [...document.querySelectorAll(".interspan-rows li:has(.interspan-rows-brand)")].every((li) => {
      const middle = (part) => { const r = li.querySelector(part).getBoundingClientRect(); return (r.top + r.bottom) / 2; };
      return Math.abs(middle(".interspan-rows-brand > *") - middle(".interspan-rows-text")) <= 1;
    }), true);
  },
  async stackedLimits(p, is) {
    await is("Limits without room go under the titles", () => document.querySelectorAll(".interspan-rows[data-stacked]").length, 1);
    await is("Their bars start on the titles' edge", () => [...document.querySelectorAll(".interspan-rows-meter-bar")].map((bar) => Math.round(bar.getBoundingClientRect().left - bar.closest("li").querySelector(".interspan-rows-title").getBoundingClientRect().left)).join(), "0,0,0");
    await is("A row without a limit is as high as the others", () => new Set([...document.querySelectorAll(".interspan-rows li")].map((li) => Math.round(li.getBoundingClientRect().height))).size, 1);
    await p.evaluate(() => { document.querySelector(".interspan-rows").parentElement.style.width = "900px"; });
    await p.waitForFunction(() => !document.querySelector(".interspan-rows[data-stacked]"));
    await is("With room they stand at the rows' end again", () => [...document.querySelectorAll(".interspan-rows-meter")].every((meter) => Math.abs(meter.getBoundingClientRect().right - meter.closest(".interspan-rows-body").getBoundingClientRect().right) < 0.5), true);
  },
  async tabLinks(p, is) {
    const isWhole = () => {
      const row = document.querySelector(".interspan-tabs-list").getBoundingClientRect();
      const open = document.querySelector('[aria-current="page"]').getBoundingClientRect();
      return open.left >= row.left && open.right <= row.right;
    };
    await p.evaluate(() => { document.querySelector("#late").style.display = "block"; });
    await is("The open tab shows whole once its row does", isWhole, true);
    await p.evaluate(() => { document.querySelector("#late").style.width = "240px"; });
    await is("The open tab stays whole when its row narrows", isWhole, true);
    await p.evaluate(() => { document.querySelector(".interspan-tabs-list").scrollLeft = 0; document.querySelector("#late").style.width = "230px"; });
    await is("A row the reader scrolled stays where they left it", () => document.querySelector(".interspan-tabs-list").scrollLeft, 0);
  },
  async accordion(p, is) {
    const line = (name) => p.locator("summary", { hasText: name });
    const opened = () => [...document.querySelectorAll("details[open] > summary")].map((e) => e.textContent.split(" ")[0]).join();
    await is("Items start as they were given, and tell nobody", () => [window.told.length, ...[...document.querySelectorAll("details[open] > summary")].map((e) => e.textContent)].join(), "0,Spend,Notes");
    await line("Errors").click();
    await is("An item keeps its own state and tells the page", () => window.told.join(), "errors true");
    await p.getByRole("button", { name: "Clear" }).click();
    await is("A button at the end does its own work", () => window.told.join(), "errors true,clear");
    await is("An item with an id stays open when its name changes", () => document.querySelector("details[open] > summary").textContent, "Errors (0)");
    await line("Kept").click();
    await line("Alerts").click({ force: true });
    await line("Spend").focus();
    await p.keyboard.press("Enter");
    await is("The page decides what it holds, and a disabled item stays", opened, "Errors,Notes");
    await p.getByText("$1.2K").click({ force: true });
    await is("A press on a figure opens its item", opened, "Errors,Spend,Notes");
    await p.evaluate(() => { document.querySelectorAll("details")[1].open = false; });
    await is("What the browser closes, the page hears", () => window.told.slice(2).join(), "kept true,spend false,spend true,spend false");
    await p.evaluate(() => window.openSpend());
    await is("The page opens an item", opened, "Errors,Spend,Notes");
    await is("No button stands in an item's own button", () => document.querySelectorAll("summary :is(button, a, input)").length, 0);
  },
  async stepper(p, is) {
    const number = p.getByRole("spinbutton");
    await number.focus();
    await p.keyboard.press("Tab");
    await is("Tab through a number changes nothing", () => window.told.join(), "");
    await number.fill("13");
    await p.keyboard.press("Enter");
    await is("Typing lands on the nearest step", () => window.told.join(), "seats 11");
  },
  async refusedDialog(p, is) {
    await p.getByRole("button", { name: "Open" }).click();
    await p.keyboard.press("Escape");
    await is("A refused close leaves the dialog open", () => [window.told.join(), document.querySelectorAll("dialog[open]").length].join(), "asked,1");
  },
  async times(p, is) {
    await is("The page writes dates as Safari does", () => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(0).replace(/\s/g, " "), "Jan 1 at 12:00 AM");
    const said = () => [...document.querySelectorAll(".interspan-time")].map((e) => e.textContent).join("; ");
    const tip = () => [...document.querySelectorAll(".interspan-tooltip:popover-open > *")].map((e) => e.textContent.replace(/\d+ years/, "N years")).join("; ");
    await is("Times say when", said, "Nov 3, 2020, 6:56 PM; Nov 3, 2020; 1 minute ago; Never");
    await p.locator("time").first().hover();
    await p.waitForTimeout(400);
    await is("The exact time, its end, its zone and its age are under the pointer", tip, "Nov 3, 2020, 6:56 PM to 7:12 PM UTC; N years ago");
    await p.evaluate(() => window.setZone("Asia/Tokyo"));
    await is("The zone around them changes a time and leaves a day", () => [...document.querySelectorAll("time")].slice(0, 2).map((e) => e.textContent).join("; "), "Nov 4, 2020, 3:56 AM; Nov 3, 2020");
    // Dublin says its offset in summer: IST is India's.
    for (const [zone, name] of [["Asia/Kolkata", "IST"], ["Europe/Berlin", "CET"], ["Asia/Tokyo", "GMT+9"], ["Europe/Dublin", "GMT"]]) {
      await p.mouse.move(0, 0);
      await p.evaluate((next) => window.setZone(next), zone);
      await p.waitForTimeout(300);
      await p.locator("time").first().hover();
      await p.waitForTimeout(400);
      await is(`${zone} is called ${name}`, () => document.querySelector(".interspan-tooltip:popover-open > *").textContent.split(/[AP]M /).at(-1), name);
    }
    await p.waitForTimeout(11_000);
    await is("A time keeps up with the clock", () => document.querySelectorAll("time")[2].textContent, "2 minutes ago");
  },
  async amounts(p, is) {
    const tip = () => document.querySelector(".interspan-tooltip:popover-open")?.textContent ?? "none";
    await is("Amounts are short", () => [...document.querySelectorAll(".interspan-amount")].map((e) => e.firstChild.textContent).join("; "), "$4.2K; $4.00; $932.71; 4.0K; 12.0%; 48.2K; 840; 3.2T; <0.1%; >−$0.01; €18.3K; —");
    await is("The exact amount is read out", () => [...document.querySelectorAll(".interspan-amount > .interspan-visually-hidden")].map((e) => e.textContent).join("; "), "$4,204.50; 4,000; 48,213 requests; 3,200,000,000,000; 0.042%; −$0.0031; €18,330.00");
    await p.locator(".interspan-amount").nth(5).hover();
    await p.waitForTimeout(500);
    await is("The exact amount is under the pointer", tip, "48,213 requests");
    await p.locator(".interspan-amount").nth(6).hover();
    await p.waitForTimeout(500);
    await is("An amount that is exact has no tooltip", tip, "none");
  },
  async names(p, is) {
    const open = () => [...document.querySelectorAll(":is(.interspan-tooltip, .interspan-hover-card):popover-open")].map((e) => [...e.children].map((c) => c.textContent).join("; ")).join(" + ") || "none";
    const over = async (nth) => {
      await p.mouse.move(0, 0);
      await p.waitForTimeout(500);
      await p.locator(".interspan-name").nth(nth).hover();
      await p.waitForTimeout(600);
    };
    await is("A name makes its line no taller", () => { const [a, b, c] = [...document.querySelectorAll("p")].map((e) => e.getBoundingClientRect().height); return a === b && b === c; }, true);
    await is("A long name in a cell gives way", () => document.querySelector("table").getBoundingClientRect().width <= 200, true);
    await over(0);
    await is("A name that is whole has no tooltip", open, "none");
    await over(1);
    await is("A cut name is whole in its tooltip", open, "Customer support assistant for the European region");
    await over(2);
    await is("The code and what is wrong are in the tooltip", open, "Claude Opus 5.5; claude-opus-5-5, Blocked");
    await is("What a search finds in the code alone shows it, marked", () => { const e = document.querySelectorAll(".interspan-name")[3]; return `${e.textContent}: ${[...e.querySelectorAll("mark")].map((m) => m.textContent).join()}`; }, "Claude Opus 5.5 claude-opus-5-5: opus-5");
    await over(4);
    await is("Over a name with a card only the card opens, and says what is wrong", open, "Customer support assistant for the European region, Blocked");
    await is("The name that opens it keeps to one line", () => document.querySelectorAll("p > * > .interspan-name-told, a[href='#in-card'] .interspan-name-told").length, 0);
    await is("The card tells the page as the pointer arrives", () => window.told.join(), "arrived");
    await p.locator(".interspan-hover-card a").hover();
    await p.waitForTimeout(600);
    await is("The card stays while the pointer is on it", () => document.querySelectorAll(".interspan-hover-card:popover-open").length, 1);
  },
  async wrapped(p, is) {
    await p.setViewportSize({ width: 1000, height: 1600 });
    // Each thing answers over its whole box, and a short one 4 more.
    const taken = () => [...document.querySelectorAll("a, button, [role=button], [role=radio]")].flatMap((e) => {
      const more = e.closest(".interspan-link-row, .interspan-summary-links") ? 4 : 0;
      return [...e.getClientRects()].flatMap((box) => [box.top - more + 1, (box.top + box.bottom) / 2, box.bottom + more - 1].map((y) => document.elementFromPoint((box.left + box.right) / 2, y)?.closest("a, button, [role=button], [role=radio]"))).some((hit) => hit !== e) ? [e.textContent] : [];
    }).join();
    const rows = () => ["nav ul", "nav ol", ".interspan-segmented", ".interspan-summary-links"].filter((row) => new Set([...document.querySelectorAll(`${row} :is(a, button)`)].map((e) => Math.round(e.getBoundingClientRect().top))).size < 2).join();
    await is("Every row here is more than one", rows, "");
    await is("On two rows each link keeps its own press", taken, "");
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 1600 }, hasTouch: true, isMobile: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("wrapped"));
    await phone.waitForTimeout(100);
    const found = await phone.evaluate(taken);
    const near = await phone.evaluate(() => [...document.querySelectorAll(".interspan-link-row a, .interspan-breadcrumb a, .interspan-summary-links a")].filter((e) => parseFloat(getComputedStyle(e, "::after").height) < 43.9).length);
    await phone.close();
    await is("Under a finger too", (it) => it, "", found);
    await is("A finger has 44 pixels on each row", (it) => it, 0, near);
  },
  async wideSections(p, is) {
    // How far the name's middle is from its toolbar's, and whether they overlap.
    const lines = () => [...document.querySelectorAll(".interspan-wide-section")].slice(0, 2).map((part) => {
      const name = part.querySelector(".interspan-heading-name").getBoundingClientRect(), field = part.querySelector(".interspan-toolbar .interspan-field").getBoundingClientRect();
      return Math.abs((name.top + name.bottom) / 2 - (field.top + field.bottom) / 2) < 1.5 ? `one line ${name.right <= field.left}` : name.bottom < field.top ? "over" : "through";
    }).join();
    await p.setViewportSize({ width: 1300, height: 900 });
    await is("A toolbar shares the name's line, and stands under it with an action", lines, "one line true,over");
    await is("The search starts on the page's second column", () => {
      const [part, field] = [".interspan-wide-section", ".interspan-toolbar .interspan-field"].map((e) => document.querySelector(e).getBoundingClientRect());
      const gutter = parseFloat(getComputedStyle(document.querySelector(".interspan-toolbar-row")).columnGap);
      return Math.abs(field.left - part.left - (part.width + gutter) / 4) < 1;
    }, true);
    await is("The content takes the whole width", () => { const part = document.querySelector(".interspan-wide-section"); return part.querySelector("table").getBoundingClientRect().width >= part.getBoundingClientRect().width - 1; }, true);
    await p.setViewportSize({ width: 390, height: 900 });
    await is("A phone has the name over the toolbar", lines, "over,over");
    await is("Headings step down by themselves", () => [...document.querySelectorAll("h1,h2,h3,h4,h5")].map((e) => `${e.tagName} ${e.textContent}`).join(), "H1 Usage,H2 Routes,H2 Keys,H3 By owner,H3 By team,H3 Old keys,H4 Unused");
    await is("The count has its separators", () => document.querySelector(".interspan-wide-section-count").textContent, "1,204");
  },
  async figures(p, is) {
    const tops = (part) => new Set([...document.querySelectorAll(part)].map((e) => Math.round(e.getBoundingClientRect().top))).size;
    await is("Labels start on one line", tops, 1, ".interspan-stat-label");
    await is("Numbers share a line beside a label of two", tops, 1, ".interspan-stat-value");
    await is("A label that explains itself grows down", () => document.querySelector(".interspan-stat-help").getClientRects()[0].top >= document.querySelector(".interspan-summary-line").getBoundingClientRect().bottom, true);
    await is("In a card what is wrong is in words", () => { const e = document.querySelector(".interspan-name-told"); return `${e.innerText.replace(/\s+/g, " ").trim()} ${e.getBoundingClientRect().height > 5}`; }, ", Payment failed true");
    await is("Its name is whole", () => { const e = document.querySelector(".interspan-name-words"); return e.scrollWidth <= e.clientWidth; }, true);
    await p.keyboard.press("Tab");
    await is("The label says what it means in focus", () => document.querySelector(".interspan-tooltip:popover-open")?.textContent, "Before fees.");
  },
  async summaries(p, is) {
    const height = () => Math.round(document.querySelector(".interspan-summary").getBoundingClientRect().height);
    const loading = await p.evaluate(height);
    await is("A summary that loads is busy and blank", () => [document.querySelector(".interspan-summary").ariaBusy, document.querySelector(".interspan-summary").innerText.replace(/\s+/g, " ").trim()].join(": "), "true: Atlas Balance Spend Owner Top models Usage");
    await p.evaluate(() => window.setState("read"));
    await is("What it read takes the same room", height, loading);
    await p.evaluate(() => window.setState("failed"));
    await is("After a failure it says why, and the name still links", () => [document.querySelector(".interspan-summary").innerText.replace(/\s+/g, " ").trim(), document.querySelector(".interspan-name").hash].join(), "Atlas Team plan Timed out. Usage,#atlas");
  },
  async refresh(p, is) {
    // Where each button stands, against where it stood first.
    const hasStayed = () => {
      const places = [...document.querySelectorAll("button")].map((e) => { const { x, y, width, height } = e.getBoundingClientRect(); return [x, y, width, height].join(); }).join(" ");
      return (window.stood ??= places) === places;
    };
    const icon = p.locator("button").first();
    await p.evaluate(hasStayed);
    for (const state of ["stale", "running", "failed"]) {
      await p.evaluate((next) => window.setState(next), state);
      await is(`A refresh keeps its size when ${state}`, hasStayed, true);
      if (state === "running") await icon.click({ force: true });
      if (state === "running") await is("A press while it runs reads nothing", () => window.told.join(), "");
    }
    await is("After a failure it offers another try", () => [...document.querySelectorAll("button")].map((e) => e.getAttribute("aria-label") ?? e.innerText.trim()).join(), "Retry Stripe,Retry");
    await icon.click();
    await is("Another try reads again", () => window.told.join(), "read");
    await p.keyboard.press("Tab");
    await is("In focus it says the source and the age", () => [...document.querySelectorAll(".interspan-tooltip:popover-open > *")].map((e) => e.textContent).join("; "), "Stripe; Failed. Last updated 3 hours ago");
  },
  async pendingButton(p, is) {
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    await p.keyboard.press("Enter");
    await is("A pending button keeps focus and acts once", () => [document.activeElement.textContent.trim(), window.told.join()].join(), "Save,saved");
  },
  async openedByKeys(p, is) {
    const open = () => document.querySelectorAll(".interspan-picker-panel:popover-open").length;
    const day = p.getByRole("combobox", { name: "Starts" });
    await day.focus();
    await p.keyboard.press("Enter");
    await is("The day field opens its month", open, 1);
    await p.keyboard.press("Tab");
    await is("Tab leaves the month, closes it and goes on", () => [document.querySelectorAll(".interspan-picker-panel:popover-open").length, document.activeElement.textContent].join(), "0,Export");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    await p.keyboard.press("Tab");
    await is("Tab leaves a menu, closes it and goes on", () => [document.querySelectorAll(".interspan-picker-panel:popover-open").length, document.activeElement.textContent.includes("Period")].join(), "0,true");
    await p.keyboard.press("Enter");
    await p.keyboard.press("End");
    await p.keyboard.press("Enter");
    await is("Custom takes the keys into its month", () => document.activeElement.hasAttribute("data-day"), true);
  },
  async rowNumbers(p, is) {
    await is("A row's number is never cut", () => [...document.querySelectorAll(".interspan-rows-trail")].filter((el) => el.scrollWidth > el.clientWidth).length, 0);
  },
  async describedConfirm(p, is) {
    await is("A confirm says what it does", () => document.getElementById(document.querySelector("dialog").getAttribute("aria-describedby"))?.textContent, "Requests with it stop.");
    await is("Outside a page its words keep no browser margin", () => [...document.querySelectorAll("dialog .interspan-text")].map((e) => getComputedStyle(e).margin).join(), "0px,0px");
  },
  async dialogInForm(p, is) {
    await p.getByRole("button", { name: "Open" }).click();
    await p.getByRole("button", { name: "Add", exact: true }).click();
    await is("A form dialog inside a form sends itself alone", () => window.told.join(), "dialog form");
  },
  async dialogError(p, is) {
    await p.getByRole("button", { name: "Open" }).click();
    await p.getByRole("button", { name: "Create" }).click();
    await is("A refused choice takes focus and says why", () => [document.activeElement.getAttribute("role"), document.querySelector("[role=alert]")?.textContent].join(), "combobox,This team is full.");
    await p.getByRole("combobox").click();
    await p.getByRole("option", { name: "Two" }).click();
    await is("A new choice clears the error", () => document.querySelectorAll("[role=alert]").length, 0);
  },
  async dialogInRow(p, is) {
    await p.getByRole("button", { name: "Open" }).click();
    await p.getByText("Requests with it stop.").click();
    await is("A press in a dialog is no press on its row", () => window.told.join(), "");
  },
  async refusedControls(p, is) {
    await p.getByRole("switch").click();
    await p.getByRole("checkbox").click();
    await p.getByRole("radio", { name: "Three" }).click();
    await p.locator("select").selectOption("three");
    await p.getByRole("slider").press("ArrowRight");
    await is("Controls show what the page holds, not what it refused", () => [...document.querySelectorAll("input:not([type=radio]), select")].map((e) => (e.type === "checkbox" ? e.checked : e.value)).join() + document.querySelector("[type=radio]:checked").value, "false,false,two,2two");
  },
  async pictureCrop(p, is) {
    await p.waitForFunction(() => window.square);
    await is("A picture starts with its middle", () => window.square, "100,0,200");
    const frame = p.getByRole("application");
    const box = await frame.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + box.width / 4, y + 40, { steps: 5 });
    await is("A drag takes the picture along, and never off its edge", () => window.square, "50,0,200");
    await p.mouse.move(x + box.width * 2, y, { steps: 5 });
    await is("A drag goes on outside the frame", () => window.square, "0,0,200");
    await p.mouse.up();
    await p.mouse.move(x, y);
    await is("It stays once let go", () => window.square, "0,0,200");
    await p.getByRole("slider").press("End");
    await is("Zoom keeps the middle", () => window.square, "80,80,40");
    await frame.press("ArrowLeft");
    await frame.press("Shift+ArrowUp");
    await is("Arrow keys move the picture", () => window.square, "81,88,40");
    await p.mouse.wheel(0, 2000);
    await is("A wheel zooms", () => window.square.split(",")[2], "200");
    await is("The slider follows", () => document.querySelector("[type=range]").value, "1");
  },
  async ownControls(p, is) {
    await p.getByRole("switch").click();
    await p.getByRole("slider").press("ArrowRight");
    await p.getByRole("radio", { name: "Two" }).click();
    await p.locator("[data-step=up]").click();
    await is("Controls keep their own value when the page does not", () => [document.querySelector("[role=switch]").checked, document.querySelector("[type=range]").value, document.querySelector("[aria-checked=true]").textContent, document.querySelector("[role=spinbutton]").value].join(), "true,3,Two,4");
  },
  async unlistedSelect(_, is) {
    await is("A value outside the list shows and is sent", () => document.querySelector("select").selectedOptions[0].textContent + new FormData(document.querySelector("form")).get("model"), "retiredretired");
  },
  async resetForm(p, is) {
    await p.locator(".interspan-field-date").click();
    await p.locator(".interspan-date-panel [role=grid] button").nth(12).click();
    await p.locator("[name=code]").fill("123456");
    await p.getByRole("button", { name: "Reset" }).click();
    await is("A reset clears a date and a code", () => [...new FormData(document.querySelector("form")).values()].join("|"), "|");
  },
  async popoverInPopover(p, is) {
    await p.getByRole("button", { name: "Outer" }).click();
    await p.getByRole("button", { name: "Inner" }).click();
    await p.keyboard.press("Escape");
    await is("Escape closes one popover at a time", () => document.querySelectorAll(".interspan-popover").length, 1);
  },
  async pickerInDialog(p, is) {
    await p.getByRole("combobox").click();
    await p.mouse.click(5, 5);
    await is("A press outside closes the list, not the dialog", () => [window.told.join(), document.querySelectorAll(".interspan-picker-panel").length].join(), ",0");
  },
  async reactions(p, is) {
    const opener = p.getByRole("button", { name: "Actions" });
    const active = () => document.querySelector("[role=menu] [data-active]")?.getAttribute("aria-label") ?? document.querySelector("[role=menu] [data-active]")?.textContent;
    await opener.press("Enter");
    await is("A menu with reactions opens on the first", active, "Ant");
    await is("Yours are ticked", () => [...document.querySelectorAll("[role=menuitemcheckbox]")].map((e) => e.ariaChecked).join(), "false,true");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowRight");
    await is("Right goes along the row", active, "More reactions");
    await p.keyboard.press("ArrowDown");
    await is("Down goes past it", active, "Reply");
    await p.keyboard.press("ArrowUp");
    await p.keyboard.press("Enter");
    await is("One is given and the menu closes", () => [window.told.join(), document.querySelectorAll("[role=menu]").length, document.activeElement.textContent].join(), "a true,0,Actions");
    await opener.click();
    await p.getByRole("menuitemcheckbox", { name: "Bee" }).click();
    await is("Yours is taken back", () => window.told.join(), "a true,b false");
    await opener.click();
    await p.getByRole("menuitem", { name: "More reactions" }).click();
    await p.getByRole("button", { name: "Cat" }).click();
    await is("All the others open from its end", () => [window.told.at(-1), document.activeElement.textContent].join(), "c true,Actions");
  },
  async whoReacted(p, is) {
    const seen = () => { const sheet = document.querySelector(".interspan-inspector-sheet"); return [window.told.join(), sheet.open ? sheet.querySelector('[aria-selected="true"]').textContent : "closed", document.querySelectorAll("[role=menu]").length].join(); };
    await p.getByRole("button", { name: /^Ant/ }).click();
    await is("A press on a reaction gives your own, and opens nothing", seen, "ant true,closed,0");
    await p.getByRole("button", { name: /^Ant/ }).click({ button: "right" });
    await is("A right click opens who reacted", seen, "ant true,show Ant,aAnt4,0");
    await p.keyboard.press("Escape");
    await p.getByRole("button", { name: /^Bee/ }).click();
    await is("Where you can't react, a press opens it", seen, "ant true,show Ant,show Bee,bBee1,0");

    const phone = await (await p.context().browser().newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true })).newPage();
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("whoReacted"));
    const cdp = await phone.context().newCDPSession(phone);
    const rest = async (on, ms) => {
      const box = await on.boundingBox();
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
      await phone.waitForTimeout(ms);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await phone.waitForTimeout(450);
    };
    await rest(phone.getByRole("button", { name: /^Ant/ }), 700);
    await is("A finger that rests on a reaction opens who reacted, not the message's menu, and gives nothing", (it) => it, "show Ant,aAnt4,0", await phone.evaluate(seen));
    await is("and selects no words", (it) => it, "", await phone.evaluate(() => getSelection().toString()));
    const top = () => phone.evaluate(() => { const sheet = document.querySelector(".interspan-inspector-sheet").getBoundingClientRect(); return [Math.round(sheet.top), Math.round(innerHeight - sheet.bottom), sheet.top > 400].join(); });
    const before = await top();
    await is("It stands on the window's foot, as tall as it needs", (it) => it, "0,true", before.split(",").slice(1).join());
    await phone.getByRole("tab", { name: /^Bee/ }).tap();
    await is("A view with fewer people leaves the sheet as tall", (it) => it, before, await top());
    await phone.touchscreen.tap(200, 100);
    await phone.waitForTimeout(450);
    await is("A tap beside it closes it", (it) => it, "show Ant,closed,0", await phone.evaluate(seen));
    await rest(phone.getByRole("button", { name: /^Ant/ }), 60);
    await is("A short tap still gives your own", (it) => it, "show Ant,ant true,closed,0", await phone.evaluate(seen));
    await rest(phone.locator(".interspan-message-run-body"), 700);
    await is("The message's own menu opens beside the reactions", (it) => it, "show Ant,ant true,closed,1", await phone.evaluate(seen));
    await phone.context().close();
  },
  async emptyMenu(p, is) {
    const button = p.getByRole("button", { name: "Actions" });
    await button.press("Enter").catch(() => {});
    await is("A menu with nothing in it does not open", () => document.querySelectorAll("[role=menu]").length, 0);
  },
  async composing(p, is) {
    await p.getByRole("combobox").click();
    await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true })));
    await is("Enter that ends a composed word picks nothing", () => window.told.join(), "");
  },
  async polledTabs(p, is) {
    await p.locator("[name=note]").fill("typed");
    await p.evaluate(() => window.poll());
    await is("New data keeps what was typed in a tab", () => document.querySelector("[name=note]").value + document.activeElement.name, "typednote");
  },
  async wrappedNames(p, is) {
    // Each row's height inside its lines, how far its words stand past it, and how far its figure is from their first line.
    const measure = () => [...document.querySelectorAll("tbody tr")].map((row) => {
      const linesOf = (node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()];
      };
      const box = row.getBoundingClientRect(), words = linesOf(row.querySelector(".interspan-avatar-name") ?? row.querySelector(".interspan-table-open"));
      return { height: row.cells[0].clientHeight, over: Math.round(Math.max(0, box.top - words[0].top, words.at(-1).bottom - box.bottom)), drop: Math.round(linesOf(row.cells[1])[0].top - words[0].top), lines: words.length };
    });
    await p.evaluate((text) => (window.measure = new Function(`return (${text})()`)), String(measure));
    await is("A wrapped name stays in its row, opened by a link or a press", () => window.measure().map((row) => row.lines > 1 && row.over === 0).join(), "true,true,true,true");
    await is("A row opened by a press is as high as one opened by a link", () => [0, 2].map((i) => window.measure()[i].height - window.measure()[i + 1].height).join(), "0,0");
    await is("A figure stands on the first line of a wrapped name", () => window.measure().slice(0, 2).map((row) => row.drop).join(), "0,0");
    const name = p.locator("[role=button]").first();
    await name.focus();
    await p.keyboard.press("Enter");
    await p.keyboard.press("Space");
    await name.click();
    await is("Enter, Space and a click each open the row once", () => window.told.join(), "opened,opened,opened");
  },
  async sizedTable(p, is) {
    const count = async (role, names) => {
      const found = await Promise.all(names.map((name) => p.getByRole(role, { name, exact: true }).count()));
      await p.evaluate((all) => { window.found = all; }, found.join());
    };
    await count("columnheader", ["Name", "Team", "Actions"]);
    await is("A column is named by its name alone, with a box or an edge to drag", () => window.found, "1,1,1");
    await count("separator", ["Width of Team", "Width of Actions"]);
    await is("An edge to drag says which column it sizes", () => window.found, "1,1");
    await is("An edge says its width in words", () => [...document.querySelectorAll("[role=separator]")].every((edge) => /^\d+ pixels$/.test(edge.getAttribute("aria-valuetext"))), true);
  },
  async nestedTable(p, is) {
    await is("A table in a row's detail draws no line over its names, shown or hidden", () => [...document.querySelectorAll("tbody thead th")].map((name) => getComputedStyle(name).borderTopWidth).join(), "0px,0px");
  },
  async polledTable(p, is) {
    await p.getByRole("button", { name: "Row 0" }).click();
    await p.locator("[name=n0]").fill("typed");
    await p.evaluate(() => window.poll());
    await is("New rows keep the open one and what was typed in it", () => document.querySelector("[name=n0]")?.value + document.querySelector("tbody td:nth-child(2)").textContent, "typed1");
  },
  async polledForm(p, is) {
    await p.getByRole("radio").nth(1).click();
    await p.locator("select").selectOption("three");
    await p.evaluate(() => window.poll());
    await is("New options keep the choice", () => [...new FormData(document.querySelector("form")).values()].join(), "two,three");
  },
  async polledRows(p, is) {
    await p.getByRole("button").nth(1).focus();
    await p.evaluate(() => window.poll());
    await is("New rows keep focus", () => document.activeElement.textContent.includes("Row 1"), true);
  },
  async movedNav(p, is) {
    await p.evaluate(() => window.go("/deep/one"));
    await p.waitForTimeout(100);
    await is("The folder of the page moved to opens", () => document.querySelector('a[aria-current="page"]')?.checkVisibility(), true);
  },
  async twiceNamed(p, is) {
    await p.keyboard.type("usage");
    await p.waitForTimeout(500);
    await p.keyboard.press("ArrowDown");
    await is("A page found twice is listed once, and the arrows pass it", () => [document.querySelectorAll("[role=option]").length, document.querySelector('[role=option][aria-selected="true"]').textContent.includes("by key")].join(), "2,true");
  },
  async anchors(_, is) {
    await is("Every heading has an address of its own", () => [...document.querySelectorAll("h3")].map((h) => h.id).join(), "安装,install,install-2");
  },
  async numbers(p, is) {
    await p.waitForTimeout(100);
    await is("Numbers carry into the next unit", () => [...document.querySelectorAll(".interspan-stat-value .interspan-amount")].map((e) => e.firstChild.textContent).join(), "1.0M,2m,1.0 s");
    await is("A count's axis has whole steps", () => [...document.querySelectorAll(".interspan-chart-values > span:not([aria-hidden])")].map((e) => e.textContent).filter((t) => t.includes(".")).length, 0);
  },
  async gaps(_, is) {
    await is("A point with a gap on both sides is drawn", () => [...document.querySelectorAll("path")].some((line) => line.getAttribute("d").includes("h0")), true);
  },
  async long(p, is) {
    await p.waitForTimeout(100);
    await is("A chart of 150,000 points draws", () => document.querySelector(".interspan-chart-svg path")?.getAttribute("d").length > 1000 && document.querySelectorAll("tbody tr").length < 1100, true);
  },
  async nothing(_, is) {
    await is("Empty lists leave nothing on the page", () => document.querySelector("#root > div").offsetHeight, 0);
  },
  async told(p, is) {
    await p.setViewportSize({ width: 1100, height: 800 });
    await is("Pickers beside a title with no actions end at the page's edge", () => {
      const main = document.querySelector(".interspan-page-main");
      return Math.round(main.getBoundingClientRect().right - parseFloat(getComputedStyle(main).paddingRight) - document.querySelector(".interspan-heading-tools").getBoundingClientRect().right);
    }, 0);
    await is("Seven columns fold where they have no room", () => [...document.querySelectorAll("th")].filter((e) => getComputedStyle(e).display !== "none").length, 4);
    await is("What folds stands under the first column's words", () => document.querySelector("tbody td").innerText.replace(/\s+/g, " "), "a e f g");
    await is("What a folder with an icon holds starts on its name's edge", () => {
      const folder = document.querySelector(".interspan-nav-folder");
      const wordsOf = (e) => { const range = document.createRange(); range.selectNodeContents(e); return Math.round(range.getBoundingClientRect().left); };
      return wordsOf(folder.querySelector("a")) - wordsOf(folder.querySelector("button > span:not(.interspan-nav-icon)"));
    }, 0);
    await is("A folder holding this page is in ink", () => getComputedStyle(document.querySelector(".interspan-nav-folder > button")).color === getComputedStyle(document.querySelector(".interspan-heading-title")).color, true);
  },
  async heldRows(p, is) {
    // Top of each row from the app's own bar down, "line" on the one that ends in it, "plain" where a row is not held.
    const rows = () => {
      const under = document.querySelector("#bar").getBoundingClientRect().bottom;
      return [...document.querySelectorAll(".interspan-sticky-row")].map((row) => {
        const top = Math.round(row.getBoundingClientRect().top - under);
        return !row.hasAttribute("data-held") ? "plain" : top < 0 || top > 200 ? "away" : `${top}${row.hasAttribute("data-stuck") ? " line" : ""}`;
      }).join();
    };
    const to = (top) => p.evaluate((y) => window.scrollTo(0, y), top);
    for (const width of [1200, 1000]) {
      await p.setViewportSize({ width, height: 700 });
      await to(500);
      await is(`Rows stack under the app's bar at ${width}`, rows, "0,45 line,away,plain");
      await is(`The bar holds its place at ${width}`, () => document.querySelector("#bar").getBoundingClientRect().top - document.querySelector(".interspan-page > .interspan-header").getBoundingClientRect().height, 0);
      await to(1800);
      await is(`The next section's row takes the place at ${width}`, rows, "0,away,45 line,plain");
    }
    await p.evaluate(() => window.grow(true));
    await is("A row past a third of the window lets go", rows, "0 line,away,plain,plain");
    await p.evaluate(() => window.grow(false));
    await is("And holds again", rows, "0,away,45 line,plain");
    await p.setViewportSize({ width: 390, height: 700 });
    await to(1000);
    await is("A phone keeps one short row", rows, "0 line,plain,plain,plain");
    await to(0);
    await is("At the top nothing is stuck", () => document.querySelectorAll("[data-stuck], [data-rows=stuck]").length, 0);
    await p.evaluate(() => window.show("anchors"));
    await is("Nothing stays behind", () => document.documentElement.style.length, 0);
  },
  async heldTitle(p, is) {
    for (const width of [1200, 700]) {
      await p.setViewportSize({ width, height: 700 });
      await p.evaluate(() => {
        const middle = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; };
        window.scrollBy(0, middle(document.querySelector(".interspan-wide-section-head button")) - middle(document.querySelector("h1")));
      });
      await is(`A section's name and action pass under the held title at ${width}`, () => {
        const title = document.querySelector(".interspan-heading[data-page-title]");
        return [".interspan-wide-section-head button", ".interspan-wide-section:last-child .interspan-heading-title"].map((what) => {
          const b = document.querySelector(what).getBoundingClientRect();
          return title.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
        }).join();
      }, "true,true");
    }
  },
  async chartPanel(p, is) {
    const more = p.getByRole("button", { name: "Actions for Cost by route" });
    const seen = () => getComputedStyle(document.querySelector(".interspan-chart-panel-menu")).opacity;
    const pick = async (name) => (await more.click(), await p.getByRole("menuitem", { name }).click());
    const first = () => [...document.querySelectorAll("dialog[open] .interspan-table-wrap tbody tr:first-child td, dialog[open] .interspan-table-wrap tbody tr:first-child th")].map((e) => e.textContent).join();
    await p.mouse.move(990, 790);
    await is("Its name is a heading under the section's", () => document.querySelector(".interspan-chart-panel-name").tagName, "H3");
    await is("The menu waits unseen", seen, "0");
    await p.hover("#cost .interspan-chart");
    await is("Under the pointer it shows", seen, "1");
    await p.mouse.move(990, 790);
    await more.focus();
    await is("In focus it shows", seen, "1");
    await p.keyboard.press("ArrowDown");
    await is("It lists what can be done, and stays while open", () => `${getComputedStyle(document.querySelector(".interspan-chart-panel-menu")).opacity} ${[...document.querySelectorAll("[role=menuitem]")].map((e) => e.textContent).join()}`, "1 Expand,Download CSV,Copy link,Open in PostHog");
    await p.keyboard.press("Enter");
    await is("Expand opens the chart and the first of its rows", () => `${document.querySelectorAll("dialog[open] .interspan-chart").length} ${document.querySelectorAll("dialog[open] .interspan-table-wrap tbody tr").length} ${document.querySelector("dialog[open] .interspan-table-paging").textContent.includes("1–50 of 120")}`, "1 50 true");
    await is("Rows start as given", first, "=SUM(A1),$0,$0.25");
    await p.locator("dialog[open] thead").getByRole("button", { name: "Cost" }).click();
    await is("A number sorts from the most", first, "route-108,$119,$107.25");
    await p.locator("dialog[open] input[type=search]").fill("route-119");
    await is("A search finds a row", () => document.querySelectorAll("dialog[open] .interspan-table-wrap tbody tr").length, 1);
    await p.locator("dialog[open] input[type=search]").fill("nothing");
    await is("Or says there is none", () => document.querySelector("dialog[open] .interspan-table-state").textContent, "No matches");
    await p.locator("dialog[open] .interspan-chart-key", { hasText: "Calls" }).click();
    await is("A series hidden on the chart leaves the table too", () => document.querySelectorAll("dialog[open] .interspan-table-wrap thead th").length, 2);
    await p.keyboard.press("Escape");
    await is("Closed, focus is back on the menu", () => document.activeElement.getAttribute("aria-label"), "Actions for Cost by route");
    const shown = () => [...document.querySelectorAll("#cost button.interspan-chart-key")].map((e) => `${e.textContent} ${e.getAttribute("aria-pressed")}`).sort().join();
    await is("And it is hidden on the panel as well", shown, "Calls false,Cost true");
    await p.locator("#cost > .interspan-chart button.interspan-chart-key", { hasText: "Calls" }).click();
    await is("A press on its name there shows it again", shown, "Calls true,Cost true");
    const [file] = await Promise.all([p.waitForEvent("download"), pick("Download CSV")]);
    const text = await readFile(await file.path(), "utf8");
    await is("The file has a name, every row, and runs no formula", (x) => x, "cost-by-route.csv|121|Route,Cost,Calls|'=SUM(A1),0,0.25|route-4,111,", `${file.suggestedFilename()}|${text.split("\r\n").length}|${text.split("\r\n").slice(0, 2).join("|").slice(1)}|${text.split("\r\n")[4]}`);
    await p.evaluate(() => (navigator.clipboard.writeText = async (words) => void window.told.push(words)));
    await pick("Copy link");
    await is("Copy link gives the page and the place, and says so", () => `${window.told.at(-1).endsWith("-page#cost")} ${document.querySelector("#cost [role=status]").textContent}`, "true Copied");
    await p.getByRole("button", { name: "Reset zoom" }).click();
    await is("Reset zoom tells the page", () => window.told.at(-1), "reset");
    const tall = () => Math.round(document.querySelector("#cost").getBoundingClientRect().height);
    const before = await p.evaluate(tall);
    await p.evaluate(() => window.fail());
    await is("Failed, it keeps its height", tall, before);
    await p.getByRole("button", { name: "Retry" }).click();
    await is("And can be tried again", () => window.told.at(-1), "retry");
    await more.click();
    await is("With no rows there is nothing to expand", () => [...document.querySelectorAll("[role=menuitem]")].map((e) => e.textContent).join(), "Copy link,Open in PostHog");
  },
  async sidePanel(p, is) {
    const opener = p.getByRole("button", { name: "Assistant", exact: true });
    const wide = () => Math.round(document.querySelector(".interspan-side-panel").getBoundingClientRect().width);
    const focus = () => document.activeElement.getAttribute("aria-label") || document.activeElement.textContent || document.activeElement.tagName;
    const fromEnd = () => { const s = document.querySelector(".interspan-side-panel .interspan-scroll"); return Math.round(s.scrollHeight - s.clientHeight - s.scrollTop); };
    await p.setViewportSize({ width: 1440, height: 800 });
    await p.evaluate(() => document.activeElement.blur());
    await is("Not made until it opens", () => document.querySelectorAll("#lines").length, 0);
    const before = await p.evaluate(() => document.querySelector("main").getBoundingClientRect().right);
    await opener.click();
    await is("Opened, typing starts at its foot", focus, "Message");
    await is("The page makes room, and none of it is under the panel", (was) => { const right = document.querySelector("main").getBoundingClientRect().right; return right < was && right <= document.querySelector(".interspan-side-panel").getBoundingClientRect().left; }, true, before);
    await is("It starts at the newest", fromEnd, 0);
    await p.evaluate(() => window.write());
    await is("And follows what is new", fromEnd, 0);
    await p.locator(".interspan-side-panel .interspan-scroll").evaluate((el) => (el.scrollTop = 0));
    await is("Scrolled up, it says there is more", () => document.querySelectorAll(".interspan-side-panel-latest").length, 1);
    await p.evaluate(() => window.write());
    await is("And leaves the reader where they are", () => document.querySelector(".interspan-side-panel .interspan-scroll").scrollTop, 0);
    await p.getByRole("button", { name: "Jump to latest" }).click();
    await is("A press goes to the newest", fromEnd, 0);
    await is("And the button goes, with focus at the foot", focus, "Message");
    await p.locator(".interspan-side-panel .interspan-scroll").evaluate((el) => (el.scrollTop = 0));
    await p.getByLabel("Message", { exact: true }).focus();
    await p.keyboard.press("Enter");
    await is("What the reader sends brings them back", fromEnd, 0);
    await p.locator(".interspan-side-panel .interspan-scroll").evaluate((el) => (el.scrollTop = 0));
    await p.getByRole("switch", { name: "Kept" }).click();
    await p.getByRole("button", { name: "Recent" }).click();
    await p.keyboard.press("Escape");
    await is("Escape in a menu closes the menu alone", () => window.told.join(), "");
    await p.getByLabel("Message", { exact: true }).focus();
    await p.keyboard.press("Escape");
    await is("Escape closes it, and focus goes back", focus, "Assistant");
    await is("It takes no room when closed", (was) => document.querySelector("main").getBoundingClientRect().right === was && getComputedStyle(document.querySelector(".interspan-side-panel")).display === "none", true, before);
    await opener.click();
    await is("What it held was kept", () => document.querySelector(".interspan-side-panel [role=switch]").matches(":checked, [aria-checked=true]"), true);
    const own = await p.evaluate(wide);
    const edge = p.getByRole("separator", { name: "Width of Assistant" });
    const box = await edge.boundingBox();
    await p.mouse.move(box.x + box.width / 2, 400);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width / 2 - 60, 400, { steps: 4 });
    await p.mouse.up();
    await is("Its edge drags, and the app hears once", () => `${window.told.filter((t) => t.startsWith("width")).length} ${Math.round(document.querySelector(".interspan-side-panel").getBoundingClientRect().width)}`, `1 ${own + 60}`);
    await edge.focus();
    await p.keyboard.press("ArrowRight");
    await is("The arrows move it", wide, own + 44);
    await p.keyboard.press("Home");
    await is("Home is its least", wide, 360);
    await p.keyboard.press("Enter");
    await is("Enter gives it its own width back", wide, own);
    await is("A screen reader hears the width", () => Number(document.querySelector(".interspan-side-panel-edge").getAttribute("aria-valuenow")), own);
    await p.getByRole("button", { name: "Close" }).click();
    await p.getByRole("button", { name: "Budget" }).click();
    await p.getByRole("button", { name: "Ask" }).click();
    await is("Over a dialog it is on top and typing starts in it", () => { const r = document.querySelector(".interspan-side-panel").getBoundingClientRect(); return `${document.querySelector(".interspan-side-panel").contains(document.elementFromPoint(r.left + 40, 400))} ${document.activeElement.getAttribute("aria-label")}`; }, "true Message");
    await p.keyboard.press("Escape");
    await is("Escape closes it, not the dialog, and focus goes back", () => `${document.activeElement.textContent} ${document.querySelectorAll("dialog:modal").length}`, "Ask 1");
    await p.keyboard.press("Escape");
    await p.evaluate(() => document.activeElement.blur());
    await opener.click();
    await p.setViewportSize({ width: 390, height: 800 });
    await is("On a phone it covers the page and holds it back", () => `${Math.round(document.querySelector(".interspan-side-panel").getBoundingClientRect().width)} ${document.querySelector(".interspan-side-panel").matches(":modal")}`, "390 true");
    await p.setViewportSize({ width: 1440, height: 800 });
    await is("Wider again, the page is back in use", () => document.querySelector(".interspan-side-panel").matches(":modal"), false);
  },
  // No browser here has a phone's keyboard, so the window says what one tells it: less room, moved down by the browser.
  async keyboard(p, is) {
    await p.setViewportSize({ width: 390, height: 800 });
    const keyboard = (height, top, scale = 1) => p.evaluate(([height, top, scale]) => {
      const view = window.visualViewport;
      for (const [name, value] of Object.entries({ height, offsetTop: top, pageTop: top, scale })) Object.defineProperty(view, name, { configurable: true, value });
      view.dispatchEvent(new Event("resize"));
    }, [height, top, scale]).then(() => p.waitForTimeout(100));
    const box = (label) => { const at = (e) => Math.round(e.getBoundingClientRect().bottom); return at(document.querySelector(`[aria-label="${label}"]`).closest(".interspan-promptbox")); };
    const title = () => Math.round(document.querySelector(".interspan-heading-title").getBoundingClientRect().top);
    const [low, high] = [await p.evaluate(box, "Message"), await p.evaluate(title)];
    await is("The words run down to the prompt, and end clear of their fade", () => {
      const scroller = document.querySelector("[data-interspan-canvas]");
      scroller.scrollTop = 1e4;
      const top = document.querySelector(".interspan-promptbox").getBoundingClientRect().top;
      return `${Math.round(top - scroller.getBoundingClientRect().bottom)} ${top - scroller.querySelector(".interspan-agent-workspace-content > div").getBoundingClientRect().bottom >= 24}`;
    }, "0 true");
    await keyboard(460, 0);
    await is("The prompt stands on the keyboard", box, low - 340, "Message");
    await is("The title stays where it was", title, high);
    await keyboard(460, 200);
    await is("It follows the room the browser moved", box, low - 140, "Message");
    await is("And so does the title", title, high + 200);
    await keyboard(776, 0);
    await is("A few pixels left behind are no keyboard", box, low, "Message");
    await keyboard(400, 100, 2);
    await is("Pinching in is no keyboard", box, low, "Message");
    await keyboard(800, 0);
    await p.evaluate(() => window.openThread());
    await is("A panel fills the window", () => { const b = document.querySelector(".interspan-side-panel").getBoundingClientRect(); return `${b.top} ${b.bottom}`; }, "0 800");
    await keyboard(460, 200);
    await is("And only the room over the keyboard", () => { const b = document.querySelector(".interspan-side-panel").getBoundingClientRect(); return `${b.top} ${b.bottom}`; }, "200 660");
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("keyboard"));
    await phone.getByLabel("Message", { exact: true }).tap();
    await phone.getByRole("button", { name: "Send" }).first().tap();
    await is("Send by touch keeps the keyboard", (read) => read, "send Message", await phone.evaluate(() => `${window.told.join()} ${document.activeElement.getAttribute("aria-label")}`));
    await phone.close();
    // An iPhone says nothing until its keyboard stands or is gone, so the box goes ahead. In every frame box and words are one piece, and the title holds still.
    const iphone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Safari" });
    await iphone.goto(p.url());
    await iphone.evaluate(() => {
      window.show("keyboard");
      const top = (selector) => document.querySelector(selector).getBoundingClientRect().top;
      window.keyboard = (height) => {
        Object.defineProperty(visualViewport, "height", { configurable: true, value: height });
        visualViewport.dispatchEvent(new Event("resize"));
      };
      // What the browser sees of the field when it has the focus, to slide the page or leave it.
      addEventListener("focusin", (e) => (window.looked = e.target.getBoundingClientRect().bottom < 460));
      window.ride = async (act, height) => {
        const scroller = document.querySelector("[data-interspan-canvas]");
        scroller.scrollTop = 1e4;
        act?.();
        const seen = [];
        window.fades = true;
        const until = performance.now() + 600;
        window.setTimeout(() => window.keyboard(height), 320);
        while (performance.now() < until) {
          window.fades &&= /100% - 24px/.test(getComputedStyle(scroller).maskImage);
          seen.push([".interspan-promptbox", "[data-interspan-canvas] div", ".interspan-heading-title"].map(top));
          await new Promise(requestAnimationFrame);
        }
        const spread = (all) => Math.round(Math.max(...all) - Math.min(...all));
        const boxes = seen.map(([box]) => box);
        const ways = new Set(boxes.slice(1).map((box, i) => Math.sign(Math.round(box - boxes[i]))).filter(Boolean));
        return `${Math.round(boxes.at(-1) - boxes[0])} apart ${spread(seen.map(([box, words]) => box - words))} title ${spread(seen.map((at) => at[2]))} ways ${ways.size} steps ${new Set(boxes.map(Math.round)).size > 4}`;
      };
    });
    const same = (it) => it;
    let riding = iphone.evaluate(() => window.ride(null, 460));
    await iphone.getByLabel("Message", { exact: true }).tap();
    await is("On an iPhone box and words rise as one piece", same, "-340 apart 0 title 0 ways 1 steps true", await riding);
    await is("And the browser has no reason to slide the page", same, true, await iphone.evaluate(() => window.looked));
    await is("The words fade over the box all the way", same, true, await iphone.evaluate(() => window.fades));
    // The menu beside the field opens and closes, and the finger finds every button where it was.
    const stands = () => iphone.evaluate(() => ["Add", "Send"].map((label) => Math.round(document.querySelector(`.interspan-promptbox [aria-label="${label}"]`).getBoundingClientRect().top)).join());
    const before = await stands();
    const add = iphone.getByRole("button", { name: "Add", exact: true }).first();
    for (const [what, press] of [
      ["A menu opens over the keyboard", () => add.tap()],
      ["What is picked in it", () => iphone.getByRole("menuitem", { name: "File" }).tap()],
      ["A press beside it", async () => { await add.tap(); await iphone.touchscreen.tap(200, 200); }],
      ["A press on its button again", async () => { await add.tap(); await add.tap(); }],
    ]) {
      await press();
      await iphone.waitForTimeout(350);
      await is(`${what} moves no button, and typing goes on`, same, `${before} Message`, `${await stands()} ${await iphone.evaluate(() => document.activeElement.getAttribute("aria-label"))}`);
    }
    await is("The menu did what it says and is gone", same, "file 0", `${await iphone.evaluate(() => window.told.join())} ${await iphone.getByRole("menu").count()}`);
    await is("They come down as one, before it says so", same, "340 apart 0 title 0 ways 1 steps true", await iphone.evaluate(() => window.ride(() => document.activeElement.blur(), 800)));
    riding = iphone.evaluate(() => window.ride(null, 800));
    await iphone.getByLabel("Message", { exact: true }).tap();
    await riding;
    await iphone.waitForTimeout(700);
    await is("With keys on a desk the box goes back down", same, low, await iphone.evaluate(box, "Message"));
    await iphone.close();
  },
  // On a phone every row, the names and the totals stand on the same columns, whatever each one says.
  async underTable(p, is) {
    // Where each column's words start, or end when they are set to the end: one place each.
    const columns = () => {
      const places = {};
      for (const row of document.querySelectorAll("tr")) for (const cell of row.cells) {
        if (cell.colSpan > 1 || !cell.getClientRects().length) continue;
        const box = cell.getBoundingClientRect();
        (places[cell.cellIndex] ??= new Set()).add(Math.round(cell.dataset.align === "end" ? box.right : box.left));
      }
      return Object.values(places).map((at) => at.size).join();
    };
    for (const [width, want] of [[1000, "1,1,1,1,1,1"], [390, "1,1,1,1,1"], [320, "1,1,1,1,1"]]) {
      await p.setViewportSize({ width, height: 900 });
      await is(`Each column of a table is one line at ${width}`, columns, want);
      if (width < 640) await is(`A row draws its lines once at ${width}, the last one too`, () => [...document.querySelectorAll("table[data-under] :is(tbody, tfoot) > tr > *")].filter((cell) => { const { borderTopWidth, borderBottomWidth } = getComputedStyle(cell); return parseFloat(borderTopWidth) || parseFloat(borderBottomWidth); }).length, 0);
      await is(`What crosses the table is as wide as it at ${width}`, () => { const wide = document.querySelector("table").getBoundingClientRect().width; return [...document.querySelectorAll(innerWidth < 640 ? "[data-under]:not(table, :empty), [colspan]" : "[colspan]")].filter((e) => Math.abs(e.getBoundingClientRect().width - wide) > 1).length; }, 0);
    }
  },
  // A row held down is one piece out to the window's edges, whatever the height of its cells.
  async underPress(p, is) {
    await p.setViewportSize({ width: 390, height: 900 });
    const words = await p.locator("tbody tr").first().locator("td").last().boundingBox();
    await p.mouse.move(words.x + words.width - 20, words.y + words.height / 2);
    await p.mouse.down();
    await is("A pressed row is filled whole on a phone", () => {
      const row = document.querySelector("tbody tr"), fill = getComputedStyle(row, "::before"), wrap = document.querySelector(".interspan-table-wrap"), line = parseFloat(getComputedStyle(row).borderTopWidth);
      return [Math.abs(parseFloat(fill.height) - row.offsetHeight) <= line, Math.abs(parseFloat(fill.width) - wrap.clientWidth) <= 1, fill.backgroundColor !== "rgba(0, 0, 0, 0)"].join();
    }, "true,true,true");
    await is("It lies over the line above it and the one below", () => {
      const row = document.querySelector("tbody tr"), fill = getComputedStyle(row, "::before");
      return [fill.top, fill.bottom, getComputedStyle(row).zIndex].join();
    }, "-1px,-1px,1");
    await is("And its cells draw nothing of their own", () => [...document.querySelectorAll("tbody tr:first-child td")].filter((cell) => getComputedStyle(cell).backgroundColor !== "rgba(0, 0, 0, 0)").length, 0);
    await p.mouse.up();
  },
  async underCodes(p, is) {
    await p.setViewportSize({ width: 390, height: 900 });
    await is("A long code wraps, so the table fits the phone", () => { const wrap = document.querySelector(".interspan-table-wrap"); return wrap.scrollWidth - wrap.clientWidth; }, 0);
    await is("And its columns hold", () => new Set([...document.querySelectorAll("tr")].map((row) => Math.round(row.cells[2].getBoundingClientRect().left))).size, 1);
  },
  // What folds under a row's first words on a phone: lines apart, and clear of the rule under them.
  async foldedTable(p, is) {
    await p.setViewportSize({ width: 390, height: 900 });
    const lines = () => [...document.querySelectorAll("tbody tr")].map((row) => {
      const end = row.getBoundingClientRect().bottom;
      const boxes = [...row.querySelectorAll(".interspan-table-folded > span")].map((line) => {
        const drawn = line.querySelector("svg, .interspan-badge");
        if (drawn) return drawn.getBoundingClientRect();
        // Words by their letters: a line box is taller than what is seen.
        const range = document.createRange();
        range.selectNodeContents(line);
        const box = range.getBoundingClientRect(), size = parseFloat(getComputedStyle(line).fontSize), middle = (box.top + box.bottom) / 2;
        return { top: middle - size * 0.4, bottom: middle + size * 0.4 };
      });
      return `${boxes.length} ${boxes.every((box, i) => !i || box.top - boxes[i - 1].bottom >= 4)} ${end - boxes.at(-1).bottom >= 10}`;
    }).join();
    // Safari gives a trimmed line with no line height no room at all, where Chromium keeps its letters'.
    await is("Each of those lines has a line height of its own", () => [...document.querySelectorAll(".interspan-table-folded > span")].filter((line) => !(parseFloat(getComputedStyle(line).lineHeight) >= parseFloat(getComputedStyle(line).fontSize))).length, 0);
    await is("What folds under any first words stands line by line, clear of the rule", lines, Array(4).fill("4 true true").join());
    await p.setViewportSize({ width: 1000, height: 900 });
    await is("With room again each is back in its column, pictures too", () => [...document.querySelectorAll("tbody tr")].map((row) => [...row.cells].slice(1).filter((cell) => cell.querySelector("svg, .interspan-badge") || cell.textContent).length).join(), "4,4,4,4");
  },
  // A row's state leads it on its title's line, and the titles of a list start on one edge.
  async rowStatus(p, is) {
    const seen = () => [...document.querySelectorAll(".interspan-rows")].map((list) => {
      const titles = [...list.querySelectorAll(".interspan-rows-title")];
      const middle = (el) => { const box = el.getBoundingClientRect(); return box.top + box.height / 2; };
      return [
        new Set(titles.map((el) => Math.round(el.getBoundingClientRect().left))).size,
        [...list.querySelectorAll(".interspan-rows-status > :is(.interspan-badge, .interspan-status-mark-box)")].map((tag) => {
          const title = tag.closest("li").querySelector(".interspan-rows-title");
          return tag.getBoundingClientRect().right < title.getBoundingClientRect().left && Math.abs(middle(tag) - middle(title)) <= 2.5;
        }).join(),
        [...list.querySelectorAll("li")].every((row) => Math.abs(middle(row) - middle(row.querySelector(".interspan-rows-body"))) <= 1),
        list.scrollWidth > list.clientWidth,
      ].join(" ");
    }).join("; ");
    for (const width of [1000, 390, 320]) {
      await p.setViewportSize({ width, height: 900 });
      await is(`Tags lead their titles, which share an edge, in the middle of their rows, at ${width}`, seen, "1 true,true true false; 1 true,true true false; 1 true,true true false");
    }
    await is("A mark says how it stands, and gives its titles the room of a tag", () => {
      const start = (name) => document.querySelector(`[aria-label="${name}"] .interspan-rows-title`).getBoundingClientRect().left;
      return [document.querySelector('[aria-label="Marks"] [role="img"]').getAttribute("aria-label"), start("Marks") < start("Sessions") - 40].join();
    }, "Needs attention,true");
  },
  // The filters under a title are one height at every width, whatever size each was given.
  async toolHeights(p, is) {
    for (const [width, height] of [[1000, 32], [390, 44]]) {
      await p.setViewportSize({ width, height: 900 });
      await is(`A title's tools are one height at ${width}`, () => {
        const tools = document.querySelector(".interspan-heading-tools");
        const controls = tools.querySelectorAll(".interspan-segmented, .interspan-button, input, select");
        return [controls.length, ...new Set([...controls].map((control) => Math.round(control.getBoundingClientRect().height)))].join();
      }, `5,${height}`);
    }
  },
  // A wide mark and the icons under it share a middle, and the logo takes the room it did.
  async sidebarMark(p, is) {
    await p.setViewportSize({ width: 1280, height: 900 });
    await is("The sidebar shows", () => document.querySelector(".interspan-sidebar .interspan-nav-icon").getBoundingClientRect().width > 0, true);
    await is("A logo's mark centers over the sidebar's icons", () => {
      const middle = (find) => { const box = document.querySelector(find).getBoundingClientRect(); return box.left + box.width / 2; };
      return Math.abs(middle(".interspan-sidebar .interspan-header-home path") - middle(".interspan-sidebar .interspan-nav-icon")) < 0.1;
    }, true);
    await is("A logo's name starts where the sidebar's words do", () => {
      const row = document.querySelector(".interspan-sidebar .interspan-nav a"), range = document.createRange();
      range.selectNodeContents(row.querySelector("span:last-child"));
      const words = range.getBoundingClientRect().left + parseFloat(getComputedStyle(row).fontSize) / 12;
      return Math.abs(document.querySelectorAll(".interspan-sidebar .interspan-header-home path")[1].getBoundingClientRect().left - words) < 0.1;
    }, true);
  },
  // Tabs in an inspector: names on the title's edge, their line from side to side, the sections with the room they always have.
  async panelTabs(p, is) {
    for (const width of [1000, 390]) {
      await p.setViewportSize({ width, height: 900 });
      await is(`Tabs part an inspector on its own edges at ${width}`, () => {
        const left = (find) => { const range = document.createRange(); range.selectNodeContents(document.querySelector(find)); return Math.round(range.getBoundingClientRect().left); };
        const list = document.querySelector(".interspan-tabs-list"), panel = document.querySelector(".interspan-inspector").getBoundingClientRect(), row = list.getBoundingClientRect(), section = document.querySelector(".interspan-inspector-section").getBoundingClientRect();
        return [left(".interspan-tab") - left(".interspan-inspector h2"), left(".interspan-inspector-section-name") - left(".interspan-inspector h2"), Math.round(row.left - panel.left), Math.round(panel.right - row.right), getComputedStyle(list).backgroundSize.split(" ")[0], Math.round(section.top - row.bottom)].join();
      }, "0,0,0,0,100%,0");
    }
  },
  // Views in an inspector's head: one line with the cross, names on the text edge and clear of the cross, and a view that can fill the panel.
  async panelViews(p, is) {
    await is("The title is read out, and names the panel", () => { const panel = document.querySelector(".interspan-inspector"), title = document.getElementById(panel.getAttribute("aria-labelledby")); return `${title.textContent} ${title.getBoundingClientRect().width}`; }, "Beside the chat 1");
    await is("The names, the cross and the section stand on the panel's edges", () => {
      const box = (find) => document.querySelector(find).getBoundingClientRect(), panel = box(".interspan-inspector"), list = box(".interspan-tabs-list"), close = box(".interspan-inspector-close"), tab = box(".interspan-tab"), head = box(".interspan-inspector-head");
      return [tab.left - box(".interspan-inspector-section-name").left, Math.abs((tab.top + tab.bottom) / 2 - (close.top + close.bottom) / 2) <= 1, list.right <= close.left + 8, head.width - panel.width, box(".interspan-inspector-section").top - head.bottom].join();
    }, "0,true,true,0,0");
    await p.getByRole("tab", { name: "Threads", exact: true }).click();
    await is("A view can fill the panel to its end", () => Math.round(document.querySelector(".interspan-inspector").getBoundingClientRect().bottom - document.querySelector("#fill").getBoundingClientRect().bottom), 0);
    await p.getByRole("tab", { name: "Threads", exact: true }).press("End");
    await is("The last name comes into view", () => { const tab = document.activeElement.getBoundingClientRect(); return `${document.activeElement.textContent} ${tab.right <= document.querySelector(".interspan-inspector-close").getBoundingClientRect().left + 8}`; }, "Activity true");
    await p.getByRole("button", { name: "Close", exact: true }).click();
    await is("The cross closes it", () => window.told, "closed");
  },
  // On a phone nothing of a message reaches past the margin beside it, so what scrolls the messages never slides sideways.
  async panelMessages(p, is) {
    const same = (it) => it;
    const phone = await p.context().browser().newPage({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("panelMessages"));
    await phone.locator(".interspan-message-run[data-long-press-area]").nth(1).waitFor();
    const seen = await phone.evaluate(() => {
      const log = document.querySelector("#log"), tables = [...log.querySelectorAll(".interspan-table-wrap")];
      return { over: log.scrollWidth - log.clientWidth, swipes: tables.every((table) => table.scrollWidth > table.clientWidth) };
    });
    await is("Messages in a panel are no wider than it", same, 0, seen.over);
    await is("A wide table in a message scrolls in itself", same, true, seen.swipes);
    await phone.close();
  },
  // In a Dialog on a phone: no word is broken, a time never is, and the table swipes.
  async phoneGaps(p, is) {
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 1600 }, hasTouch: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("phoneGaps"));
    await phone.waitForSelector("tbody tr");
    const seen = await phone.evaluate(() => {
      const linesOf = (el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()];
      };
      const names = [...document.querySelectorAll("tbody .interspan-name-text")].map((el) => {
        const row = el.closest("tr").getBoundingClientRect();
        const lines = linesOf(el);
        return { isInside: lines.length > 1 && lines.at(-1).bottom <= row.bottom && lines[0].top >= row.top, isHung: Math.abs(lines[0].left - lines.at(-1).left) < 1, drop: Math.round(lines[0].top - linesOf(el.closest("tr").cells[1])[0].top) };
      });
      /** How far a finger can be from the middle of a thing and still press it, all the way across. */
      const reach = (el, way) => {
        const hit = el.closest("label") ?? el;
        const box = el.getBoundingClientRect();
        const middle = [box.left + (way === "x" ? box.width / 2 : 20), box.top + box.height / 2];
        let n = 0;
        for (let d = -60; d <= 60; d++) if (hit.contains(document.elementFromPoint(middle[0] + (way === "x" ? d : 0), middle[1] + (way === "y" ? d : 0)))) n++;
        return n;
      };
      const [value, next] = [...document.querySelectorAll(".interspan-properties dd")];
      return {
        names,
        box: reach(document.querySelector("tbody input"), "x"),
        arrow: reach(document.querySelector("tbody button.interspan-table-arrow"), "x"),
        fields: [...document.querySelectorAll(".interspan-field :is(input:not([aria-hidden]), select, .interspan-field-date)")].filter((el) => el.offsetHeight).map((el) => reach(el, "y")),
        switches: [...document.querySelectorAll("tbody [role=switch]")].map((el) => {
          const box = el.getBoundingClientRect(), row = el.closest("tr").getBoundingClientRect();
          return `${Math.abs((box.top + box.bottom - row.top - row.bottom) / 2) < 1.5} ${reach(el, "x") >= 44}`;
        }),
        apart: linesOf(value).at(-1).bottom <= linesOf(next)[0].top + 6,
      };
    });
    const chosen = await phone.locator("tbody input").first().boundingBox();
    await phone.touchscreen.tap(chosen.x + chosen.width + 10, chosen.y + chosen.height / 2);
    const told = await phone.evaluate(() => `${window.told.join()} ${location.hash}`);
    const small = await phone.locator("input[name=name]").boundingBox();
    await phone.touchscreen.tap(small.x + 40, small.y + small.height - 2);
    const focused = await phone.evaluate(() => `${document.activeElement.name} ${getComputedStyle(document.activeElement).boxShadow.includes("inset")}`);
    await phone.close();
    await is("A wrapped name stays in its row on the figure's line, its lines under each other after a mark too", (it) => it, "true true 0; true true 0", seen.names.filter((one) => one.isInside || one.drop).map((one) => `${one.isInside} ${one.isHung} ${one.drop}`).join("; "));
    await is("It pushes down the fact under it", (it) => it, true, seen.apart);
    await is("A finger has 44 pixels for a row's box and for its arrow", (it) => it, "44 44", `${seen.box} ${seen.arrow}`);
    await is("A switch stands in its row's middle, with 44 pixels for a finger", (it) => it, "true true,true true", seen.switches.join());
    await is("Beside the box it chooses the row and opens nothing", (it) => it, "chose a ", told);
    await is("And its height over small fields", (it) => it, "44 44 44 44", seen.fields.join(" "));
    await is("A press beside a small field writes in it, and its line shows", (it) => it, "name true", focused);
  },
  async fingerInList(p, is) {
    const phone = await (await p.context().browser().newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true })).newPage();
    await phone.goto(p.url());
    await phone.evaluate(() => {
      document.head.insertAdjacentHTML("beforeend", '<meta name="viewport" content="width=device-width">');
      window.show("fingerInList");
    });
    // Safari hands a drag to the page from a box with nothing to scroll, whatever its overscroll-behavior. Off, this browser does too.
    await phone.addStyleTag({ content: ".interspan-picker-panel { overscroll-behavior: auto !important; }" });
    await phone.getByRole("combobox").tap();
    const list = phone.locator(".interspan-picker-list");
    const touch = await phone.context().newCDPSession(phone);
    const drag = async (from, by) => {
      const box = await from.boundingBox();
      const x = box.x + 40, y = box.y + box.height / 2;
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let step = 1; step <= 10; step++) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + (by * step) / 10 }] });
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await phone.waitForTimeout(250);
      return phone.evaluate(() => [document.querySelector(".interspan-picker-list").scrollTop, scrollY]);
    };
    const [once] = await drag(list, -100);
    await is("A finger scrolls a list", (it) => it, true, once > 50);
    await list.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await drag(list, -150);
    const [, past] = await drag(list, -150);
    await is("At the list's end the page behind stays", (it) => it, 0, past);
    const [, search] = await drag(phone.getByRole("combobox", { name: /search/i }), -150);
    await is("A drag on its search line leaves the page too", (it) => it, 0, search);
    await phone.getByRole("combobox", { name: /search/i }).fill("Person 19");
    const [, short] = await drag(list, -150);
    await is("And so does one on a list that fits", (it) => it, 0, short);
    await phone.getByRole("option", { name: "Person 19" }).tap();
    await phone.waitForTimeout(250);
    await is("A tap still picks", (it) => it, "picked 19", await phone.evaluate(() => window.told.join()));
    await phone.context().close();
  },
  async endlessCalendar(p, is) {
    const phone = await (await p.context().browser().newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("endlessCalendar"));
    const list = phone.locator(".interspan-endless"), title = phone.locator("h1"), cdp = await phone.context().newCDPSession(phone);
    await list.waitFor();
    const see = (wanted) => phone.waitForFunction((text) => document.querySelector("h1").textContent === text, wanted).then(() => wanted, async () => await title.textContent());
    /** The days in view from the top, and how far the first is over it. */
    const top = () => list.evaluate((el) => { const edge = el.getBoundingClientRect().top; const row = [...el.querySelectorAll(".interspan-endless-row")].find((one) => one.getBoundingClientRect().bottom > edge + 1); return [(row.querySelector("time") ?? row.querySelector("h2")).textContent, Math.round(row.getBoundingClientRect().top - edge)].join(); });
    const scroll = (by, speed = 800) => cdp.send("Input.synthesizeScrollGesture", { x: 195, y: by < 0 ? 600 : 200, yDistance: by, speed });
    /** Keeps the worst of every frame: rows that do not touch each other, rows that moved against what is scrolled, and room without a row. */
    const watch = () => list.evaluate((el) => {
      const worst = (window.worst = { gap: 0, moved: 0, bare: 0 }), places = new Map();
      const look = () => {
        const box = el.getBoundingClientRect(), rows = [...el.querySelectorAll(".interspan-endless-row")].map((one) => [one.style.getPropertyValue("--interspan-endless-at"), one.getBoundingClientRect()]);
        rows.forEach(([at, r], i) => {
          const place = r.top - box.top + el.scrollTop;
          worst.moved = Math.max(worst.moved, Math.abs(place - (places.get(at) ?? place)));
          places.set(at, place);
          if (i) worst.gap = Math.max(worst.gap, Math.abs(r.top - rows[i - 1][1].bottom));
        });
        worst.bare = Math.max(worst.bare, rows[0][1].top - box.top, box.bottom - rows.at(-1)[1].bottom);
        window.looking = requestAnimationFrame(look);
      };
      look();
    });
    const held = () => phone.evaluate(() => Object.values(window.worst).every((n) => n <= 1) || JSON.stringify(window.worst));
    await is("It opens on the month's first week", (it) => it, "28,0", await top());
    const tall = () => list.evaluate((el) => [...new Set([...el.querySelectorAll(".interspan-endless-row")].map((one) => Math.round(one.getBoundingClientRect().height * 2)))].length);
    await is("Every week is as tall", (it) => it, 1, await tall());
    await watch();
    await scroll(-130);
    const between = await top();
    await phone.waitForTimeout(300);
    await is("It rests where the finger left it", (it) => it, true, between === (await top()) && !between.endsWith(",0"));
    await is("In the same month the title stays", (it) => it, "2027-01", await title.textContent());
    await phone.getByRole("button", { name: "Today" }).tap();
    await phone.waitForTimeout(300);
    await is("Today brings its first week back", (it) => it, "28,0", await top());
    await scroll(-450);
    await is("The title follows", (it) => it, "2027-02", await see("2027-02"));
    for (let i = 0; i < 8; i++) await scroll(-500, 6000);
    await is("Months on, no week has moved and none was missing", (it) => it, true, await held());
    for (let i = 0; i < 20; i++) await scroll(500, 6000);
    await is("And the same back into the year before", (it) => it, "true 2026", `${await held()} ${(await title.textContent()).slice(0, 4)}`);
    await phone.getByRole("button", { name: "Today" }).tap();
    await see("2027-01");
    await is("Today comes back from there", (it) => it, "28,0", await top());
    await phone.evaluate(() => (window.told.length = 0));
    await phone.locator('[data-day="2027-01-20"]').tap();
    await is("A tap opens the day", (it) => it, "day 2027-01-20", await phone.evaluate(() => window.told.join()));
    await scroll(-450);
    await see("2027-02");
    const middle = async (day) => { const r = await phone.locator(`[data-day="${day}"]`).boundingBox(); return { x: r.x + r.width / 2, y: r.y + 14 + 24 }; };
    const finger = (type, at) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
    await phone.evaluate(() => (window.told.length = 0));
    await finger("touchStart", await middle("2027-02-17"));
    await phone.locator("[data-held]").first().waitFor();
    await finger("touchMove", await middle("2027-02-09"));
    await finger("touchEnd");
    await is("A finger that rests moves an entry in a month scrolled to", (it) => it, "move demo 2027-02-09 2027-02-09", await phone.evaluate(() => window.told.join()));
    await phone.setViewportSize({ width: 390, height: 700 });
    await phone.getByRole("button", { name: "Today" }).tap();
    await phone.waitForTimeout(200);
    await phone.setViewportSize({ width: 390, height: 820 });
    await phone.waitForTimeout(200);
    await is("The view keeps its place as the window changes", (it) => it, "28,0", await top());
    await phone.evaluate(() => { cancelAnimationFrame(window.looking); window.calendar.year(true); });
    await phone.locator(".interspan-years").waitFor();
    const january = () => list.evaluate((el) => Math.round(el.querySelector('[aria-label="2027"] > button').getBoundingClientRect().top - el.getBoundingClientRect().top));
    const inset = await january();
    await is("The year opens on its months, its own name out of view", (it) => it, true, inset >= 0 && inset < 20);
    await watch();
    await scroll(-300);
    await is("The next year comes up with its name, and the title waits for it", (it) => it, "2027 true", `${await title.textContent()} ${await list.evaluate((el) => { const r = [...el.querySelectorAll("h2")].find((one) => one.textContent === "2028").getBoundingClientRect(); return r.top > el.getBoundingClientRect().top && r.bottom < el.getBoundingClientRect().bottom; })}`);
    await scroll(-500);
    await is("Past it, the title takes it over", (it) => it, "2028", await see("2028"));
    for (let i = 0; i < 6; i++) await scroll(-500, 6000);
    await is("Years on, none has moved and none was missing", (it) => it, true, await held());
    await phone.getByRole("button", { name: "Today" }).tap();
    await see("2027");
    await is("Today comes back to this year", (it) => it, inset, await january());
    await phone.context().close();
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.evaluate(() => window.calendar.year(true));
    await p.locator(".interspan-years").hover();
    await p.mouse.wheel(0, 900);
    await is("On a laptop the wheel scrolls on into the next year", () => document.querySelector("h1").textContent, "2028");
    await p.getByRole("group", { name: "2028" }).getByRole("button", { name: /^March/ }).click();
    await is("A month opens, and a laptop's stands alone", () => [document.querySelector("h1").textContent, document.querySelectorAll(".interspan-month-week").length].join(), "2028-03,6");
  },
  async accountMenu(p, is) {
    await p.setViewportSize({ width: 390, height: 800 });
    await p.locator(".interspan-header-menu").click();
    await is("The account's rows show their icons on the line and the edge of the page's own", () => [...document.querySelectorAll(".interspan-menu nav li > :is(a, button)")].map((e) => {
      const icon = e.querySelector("svg").getBoundingClientRect(), row = e.getBoundingClientRect();
      return `${e.textContent} ${Math.round(icon.left - document.querySelector(".interspan-menu nav li a").getBoundingClientRect().left)} ${Math.abs(icon.top + icon.bottom - row.top - row.bottom) < 2}`;
    }).join(), "Home 0 true,Profile 0 true,Appearance 0 true");
  },
  async chartZones(p, is) {
    const plots = p.locator(".interspan-chart-plot");
    const title = () => document.querySelector(".interspan-chart-tip-title")?.textContent ?? "none";
    const over = async (nth) => {
      await plots.nth(nth).scrollIntoViewIfNeeded();
      const box = await plots.nth(nth).boundingBox();
      await p.mouse.move(box.x + box.width * 0.64, box.y + box.height / 2);
      return box;
    };
    await over(0);
    await is("An hour is read with the zone its chart is given", title, "Dec 12, 2:00 PM UTC");
    const box = await over(0);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width - 2, box.y + box.height / 2, { steps: 4 });
    await is("A range says its zone once", title, "Dec 12, 2:00 PM – Dec 12, 3:00 PM UTC");
    await p.keyboard.press("Escape");
    await p.mouse.up();
    await over(1);
    await is("Or with the zone around it", title, "Dec 12, 6:00 AM PST");
    await over(2);
    await is("A day counted in another zone than its page's names it", title, "Dec 12, 2026 UTC");
    await over(3);
    await is("A day of the page's own zone does not", title, "Dec 12, 2026");
    await over(4);
    await is("Nor does one with no zone around it", title, "Dec 12, 2026");
    await over(5);
    await is("The reader's own hours name no zone", () => /^Dec 1\d, \d{1,2}:00 [AP]M$/.test(document.querySelector(".interspan-chart-tip-title")?.textContent), true);
  },
  async datesInDialog(p, is) {
    await p.setViewportSize({ width: 390, height: 800 });
    await is("A time in a dialog's table keeps to one line", () => Math.max(...[...document.querySelectorAll("dialog time")].map((e) => e.getClientRects().length)), 1);
    await is("And a word is never broken", () => { const range = document.createRange(); range.selectNodeContents(document.querySelector("dialog tbody tr").firstElementChild); return range.getClientRects().length; }, 1);
    await is("The table swipes for the rest", () => { const wrap = document.querySelector("dialog .interspan-table-wrap"); return wrap.scrollWidth > wrap.clientWidth; }, true);
  },
  async presenceMap(p, is) {
    const plot = p.locator(".interspan-chart-plot").first(), box = await plot.boundingBox();
    const tip = () => document.querySelector(".interspan-chart-tip")?.textContent ?? "";
    const at = async (hour, line) => { await p.mouse.move(box.x + (hour / 24) * box.width, box.y + line * 12 + Math.floor(line / 7) * 6 + 5); };
    await is("A day has a line, and none to come has one", () => document.querySelector(".interspan-presence-day").getAttribute("d").split("M").length - 1, 10);
    await is("A chart that loads is as tall as one that is drawn", () => new Set([...document.querySelectorAll('[data-kind="presence"] .interspan-chart-plot')].map((e) => e.offsetHeight)).size, 1);
    await is("Midnight stands where a Heatmap's does, and nothing is written before it", () => [new Set([...document.querySelectorAll(".interspan-chart-plot")].map((e) => e.getBoundingClientRect().left)).size, document.querySelector(".interspan-chart-values").innerText.trim()].join(), "1,");
    await is("What runs past midnight is on both days", () => document.querySelector("figure").querySelectorAll(".interspan-presence-span").length, 6);
    await is("However short, a stretch is a pixel wide", () => Math.min(...[...document.querySelectorAll(".interspan-presence-span")].map((e) => Number(e.getAttribute("width")))) >= 1, true);
    await is("A stretch fades at both ends, and not at midnight where it goes on", () => [...document.querySelectorAll(".interspan-presence-span")].slice(1, 4).map((e) => [...document.getElementById(e.getAttribute("fill").slice(5, -1)).children].map((stop) => `${parseFloat(stop.getAttribute("offset"))}:${getComputedStyle(stop).stopOpacity}`).join(" ")).join(), "0:0 27:1 73:1 1:0,0:0 50:1 100:1 1:1,0:1 0:1 50:1 1:0");
    await at(11, 1);
    await is("A stretch says its times and where they are counted", tip, "Tue, Oct 27Active10:55 AM – 11:05 AM PDT");
    await at(0.2, 2);
    await is("One from the day before says all of it", tip, "Wed, Oct 28Active11:30 PM – 12:30 AM PDT");
    await at(15, 1);
    await is("Empty time says nothing", tip, "");
    await plot.focus();
    await p.keyboard.press("Home");
    await p.keyboard.press("ArrowRight");
    await is("The arrow keys go from one to the next", tip, "Tue, Oct 27Active11:30 AM – 12:25 PM PDT");
    await p.keyboard.press("ArrowDown");
    await is("And to the nearest on another day", tip, "Wed, Oct 28Active11:30 PM – 12:30 AM PDT");
    await is("A table has how long each day was", () => document.querySelector("figure > .interspan-visually-hidden table").rows[2].textContent, "Tue, Oct 271h 35m");
  },
  async radar(p, is) {
    const d = ([i, part]) => document.querySelectorAll(".interspan-radar")[i].querySelector(`.interspan-radar-${part}`)?.getAttribute("d");
    await is("A value is as far out as it is large, and none is past the edge", d, "M86.6 0L129.9 75L86.6 100L86.6 200L34.6 130L52 80Z", [0, "field"]);
    await is("What is not measured is no corner, and no edge runs to it", d, "M86.6 0L129.9 75M86.6 200L34.6 130M34.6 130L52 80M52 80L86.6 0", [1, "edge"]);
    await is("It reads as not counted", () => document.querySelectorAll(".interspan-radar")[1].querySelectorAll(".interspan-radar-value")[2].textContent, "—Not counted");
    await is("A chart that loads is as tall as one that is drawn", () => new Set([...document.querySelectorAll(".interspan-radar")].map((e) => e.offsetHeight)).size, 1);
    await is("A name at a side stands level with its corner", () => { const box = (e) => e.getBoundingClientRect(), svg = box(document.querySelector(".interspan-radar-svg")), part = box(document.querySelectorAll(".interspan-radar-part")[1]); return Math.abs(svg.top + svg.height / 4 - (part.top + part.bottom) / 2) < 8; }, true);
    await p.getByRole("button", { name: "C" }).click();
    await is("A name pressed is the one chosen", () => [...document.querySelectorAll('.interspan-radar-part[aria-pressed="true"]')].map((e) => e.textContent).join(), "C0");
    await is("Someone else's shape takes the place of the dashed hexagon, open where it has no corner", () => { const line = [...document.querySelectorAll(".interspan-radar")].at(-1).querySelector(".interspan-radar-middle"); return `${line.getAttribute("d").split("M").length - 1} ${getComputedStyle(line).strokeDasharray}`; }, "4 none");
    await is("And the corners keep their own numbers", () => { const numbers = (e) => [...e.querySelectorAll(".interspan-radar-value")].map((v) => v.textContent).join(); const all = [...document.querySelectorAll(".interspan-radar")]; return numbers(all.at(-1)) === numbers(all[0]); }, true);
    await is("Two bars meet in the middle and are as long as their numbers", (row) => { const [[a, af], [b, bf]] = [...document.querySelectorAll(".interspan-versus-row")[row].querySelectorAll(".interspan-versus-track")].map((e) => [e.getBoundingClientRect(), e.firstElementChild.getBoundingClientRect()]); return [Math.round(b.left - a.right), a.top === b.top, Math.round(a.right - af.right), Math.round(bf.left - b.left), Math.round((100 * af.width) / a.width), Math.round((100 * bf.width) / b.width)].join(); }, "2,true,0,0,80,40", 0);
    await is("The lower number steps back", () => [...document.querySelectorAll(".interspan-versus-value[data-behind]")].map((e) => e.textContent).join(), "40,—");
    await is("A screen reader hears both by name", () => document.querySelectorAll(".interspan-versus-rows .interspan-visually-hidden")[1].textContent, "B: You 50, Ken 50");
    await is("A next level reaches past the one now", () => { const w = (part) => document.querySelector(`.interspan-next-level-${part}`).getBoundingClientRect().width, all = document.querySelector(".interspan-next-level").offsetWidth; return [Math.round((100 * w("fill")) / all), Math.round((100 * w("step")) / all)].join(); }, "50,60");
  },
  async heat(p, is) {
    const plot = (i) => p.locator(".interspan-chart-plot").nth(i);
    const tip = () => [...document.querySelectorAll(".interspan-chart-tip")].map((e) => [...e.children].map((part) => part.textContent).join(": ")).join();
    const steps = (i) => [...document.querySelectorAll("figure")[i].querySelectorAll(".interspan-chart-heat:not([data-band])")].map((e) => `${e.dataset.step}×${e.getAttribute("d").split("M").length - 1}`).join(" ");
    // As a Page's own column does, it says how wide the page is.
    await p.locator("#heat").evaluate((el) => (el.style.containerType = "inline-size"));
    await p.waitForTimeout(100);
    await is("A huge day is of the best few and leaves the rest as they were", steps, "0×39 1×111 2×73 3×72 4×72", 0);
    await is("The best are drawn in three bands", () => [...document.querySelectorAll("figure")[0].querySelectorAll("[data-band]")].map((e) => e.dataset.band).join(), "0,1,2");
    await is("Days all alike are all the first step", steps, "0×366 1×2", 1);
    await is("A chart that loads is as tall as one that is drawn", () => [3, 4].map((i) => document.querySelectorAll(".interspan-chart-plot")[i].offsetHeight - document.querySelector(".interspan-chart-plot").offsetHeight).join(), "0,0");
    await plot(0).focus();
    await p.keyboard.press("End");
    await is("End goes to the day still running", tip, "Dec 31, 2026, so far: 4");
    await p.keyboard.press("ArrowRight");
    await is("No key goes past it", tip, "Dec 31, 2026, so far: 4");
    await p.keyboard.press("ArrowLeft");
    await is("Left goes a week back", tip, "Dec 24, 2026: 7");
    await p.keyboard.press("ArrowDown");
    await is("Down goes to the next day", tip, "Dec 25, 2026: 8");
    await p.keyboard.press("Enter");
    await is("Enter chooses its row", () => window.told.join(), "day 358");
    const heads = () => [...[...document.querySelectorAll("figure")].at(-1).querySelectorAll(".interspan-chart-tick")].map((e) => e.textContent).filter((label) => !/^(Mon|Wed|Fri|Sun)$/.test(label)).join(" ");
    await is("Each January is named by its year", heads, "2026 Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec 2027");
    const box = await plot(0).boundingBox();
    await p.mouse.move(box.x + box.width - 5, box.y + box.height - 8);
    await is("A day still to come says nothing", tip, "");
    await p.mouse.click(box.x + box.width - 5, box.y + box.height * 3.5 / 7);
    await is("A press chooses the day under it", () => window.told.at(-1), "day 364");
    await plot(2).focus();
    await p.keyboard.press("Home");
    for (let i = 0; i < 14; i++) await p.keyboard.press("ArrowRight");
    await is("A week of hours starts on Monday, and an hour is read with its weekday and zone", tip, "Monday, 2:00 PM UTC: 2");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Enter");
    await is("An hour with no row is 0 and chooses nothing", () => window.told.length, 2);
    const week = () => { const f = document.querySelectorAll("figure")[5]; return [...f.querySelectorAll(".interspan-chart-heat")].map((e) => `${e.dataset.step}${e.dataset.band ?? ""}:${[...e.getAttribute("d").matchAll(/M/g)].length}`).filter((step) => !step.startsWith("5")).join(" ") + ` ${[...f.querySelectorAll(".interspan-chart-tick")].map((e) => e.textContent).join("")} ${f.querySelector(".interspan-chart-plot").offsetHeight}`; };
    await is("A week starts where its chart does", () => { const f = document.querySelectorAll("figure")[5], plot = f.querySelector(".interspan-chart-plot"), left = (e) => e.getBoundingClientRect().left; return left(plot) - left(plot.closest(".interspan-chart")); }, 0);
    await is("A week is seven days in a line from Monday, the ones to come bare", week, "0:5 3:1 MonTueWedThuFriSatSun 24");
    await plot(5).focus();
    await p.keyboard.press("Home");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowRight");
    await is("Right goes to the next day of a week", tip, "Dec 30, 2026: 1");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowDown");
    await is("It ends at the day still running", tip, "Dec 31, 2026, so far · Away");
    await plot(6).focus();
    await p.keyboard.press("End");
    await is("A value that adds up more than one thing lists each, with no swatch", () => { const tip = document.querySelector(".interspan-chart-tip"); return `${[...tip.querySelectorAll("tr")].map((row) => [...row.children].map((e) => e.textContent).join(" ")).join()} ${tip.querySelectorAll("i").length}`; }, "Messages 4,Commits 1 0");
    await is("And so does its table", () => [...[...document.querySelectorAll("figure")].at(-1).querySelectorAll(".interspan-visually-hidden tr")].map((row) => [...row.children].map((e) => e.textContent).join("|")).join(" "), "|Messages|Commits Dec 30, 2026 · Away|–|– Dec 31, 2026 · Away|2|0 Jan 1, 2027|4|1");
    await p.keyboard.press("ArrowUp");
    await is("What there was none of is left out, and a day off says why", tip, "Dec 31, 2026 · Away: Messages2");
    await p.keyboard.press("ArrowUp");
    await is("A day off with nothing on it says no 0", tip, "Dec 30, 2026 · Away");
    await is("And it alone is crossed out", () => [...[...document.querySelectorAll("figure")].at(-1).querySelectorAll(".interspan-chart-off")].map((e) => e.getAttribute("d").split("M").length - 1).join(), "1");
    await is("Every other weekday is named, the first and the last with them", () => [0, 2].map((i) => [...document.querySelectorAll("figure")[i].querySelectorAll(".interspan-chart-values .interspan-chart-tick, .interspan-chart-value")].map((e) => e.textContent).join(" ")).join(), "Mon Wed Fri Sun,Mon Wed Fri Sun");
    const maps = () => [0, 2].map((i) => {
      const figure = document.querySelectorAll("figure")[i], [, w, h] = figure.querySelector(".interspan-chart-heat").getAttribute("d").match(/h([\d.]+)v([\d.]+)/).map(Number);
      return { w, h, right: Math.round(figure.querySelector(".interspan-chart-plot").getBoundingClientRect().right) };
    });
    for (const wide of [1400, 900, 342]) {
      await p.locator("#heat").evaluate((el, wide) => (el.style.width = `${wide}px`), wide);
      await p.waitForTimeout(100);
      const [day, hour] = await p.evaluate(maps);
      await is(`Hours are as wide as a year and as tall as its squares on a page of ${wide}`, (it) => it, true, day.w === day.h && hour.h === day.h && hour.w >= day.w && (wide < 600 || hour.w > 2 * day.w) && hour.right === day.right);
      if (wide < 600) continue;
      // The hours in half of the page, as in a Grid.
      await p.locator("figure").nth(2).evaluate((el) => (el.style.width = "50%"));
      await p.waitForTimeout(100);
      const [, half] = await p.evaluate(maps);
      await is(`In half of a page of ${wide} they are as tall`, (it) => it, true, half.h === day.h && half.w >= half.h);
      await p.locator("figure").nth(2).evaluate((el) => (el.style.width = ""));
    }
    await plot(0).focus();
    await p.keyboard.press("Home");
    const cell = () => { const d = document.querySelector(".interspan-chart-heat").getAttribute("d"); return Number(/h([\d.]+)/.exec(d)[1]) >= 10; };
    await is("On a phone the cells keep their size", cell, true);
    await is("Home scrolls to the first day", () => document.querySelector(".interspan-chart-scroller").scrollLeft, 0);
    await is("And a new year takes the place of a December too close to it", heads, "Aug Sep Oct Nov 2027");
    await p.keyboard.press("End");
    await is("And the latest day stands at the end", () => { const ring = document.querySelector(".interspan-chart-ring").getBoundingClientRect(); return Math.round(document.querySelector(".interspan-chart-plot").getBoundingClientRect().right - ring.right + 2) <= 1; }, true);
  },
  async datePicker(p, is) {
    await p.getByRole("combobox").click();
    await is("A month starts its weeks on Monday", () => [...document.querySelectorAll(".interspan-calendar-days th")].map((e) => e.abbr.slice(0, 3)).join(" "), "Mon Tue Wed Thu Fri Sat Sun");
    await is("A month that begins on a Sunday has it at its first row's end", () => [...document.querySelector(".interspan-calendar-days tbody tr").cells].map((e) => e.textContent || "-").join(" "), "- - - - - - 1");
    await p.locator('[data-day="2026-11-12"]').focus();
    await p.keyboard.press("Home");
    await is("Home goes to the week's Monday", () => document.activeElement.dataset.day, "2026-11-09");
    await p.keyboard.press("End");
    await is("End goes to its Sunday", () => document.activeElement.dataset.day, "2026-11-15");
  },
  async heatStandard(p, is) {
    const steps = (id) => p.evaluate((id) => [...document.querySelectorAll(`#${id} .interspan-chart-heat`)].map((e) => `${e.dataset.step}${e.dataset.band ? "" : ":" + (e.getAttribute("d").split("M").length - 1)}`).filter((step) => !step.startsWith("0")).join(" "), id);
    await is("Against a standard, someone's own best day is no more than it is", (it) => it, "1:4 2:1 3:1", await steps("low"));
    await is("Each step begins at half of the next, and the bands at all of the standard", (it) => it, "1:1 2:1 3:2 4:1 5 5 5", await steps("high"));
  },
  async heatYears(p, is) {
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("heatYears"));
    const same = (it) => it;
    const plot = phone.locator(".interspan-chart-plot");
    const heads = () => phone.evaluate(() => [...document.querySelectorAll(".interspan-chart-tick")].map((e) => e.textContent).filter((label) => !/^(Mon|Wed|Fri|Sun)$/.test(label)).join(" "));
    const tip = () => phone.evaluate(() => [...document.querySelectorAll(".interspan-chart-tip")].map((e) => [...e.children].map((part) => part.textContent).join(": ")).join());
    const squares = () => phone.evaluate(() => [...document.querySelectorAll(".interspan-chart-heat:not([data-band])")].reduce((sum, e) => sum + e.getAttribute("d").split("M").length - 1, 0));
    const narrow = await heads();
    await is("On a phone a finished year ends with its December", same, true, narrow.endsWith("Dec") && !narrow.includes("20"));
    await plot.focus();
    await phone.keyboard.press("End");
    await is("The last day of a finished year is not still running", same, "Dec 31, 2026: 4", await tip());
    await phone.evaluate(() => window.showYear(2027));
    await phone.waitForTimeout(250);
    await is("A new year starts with its January, and the months to come have their room", same, true, (await heads()).startsWith("2027 Feb Mar"));
    // The best day is drawn in bands, so it is not among the squares.
    await is("A year has all its days", same, 365, await squares() + 1);
    await phone.keyboard.press("Home");
    await is("Home goes to January 1", same, "Jan 1, 2027: 5", await tip());
    await phone.keyboard.press("End");
    await is("The day still running is called so far", same, "Jan 2, 2027, so far: 6", await tip());
    await phone.evaluate(() => { document.activeElement.blur(); document.querySelector("#heat").style.width = "1000px"; });
    await phone.waitForTimeout(250);
    await phone.evaluate(() => { window.showYear(2026); document.querySelector("#heat").style.width = "342px"; });
    await phone.waitForTimeout(250);
    const box = await plot.boundingBox();
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const cdp = await phone.context().newCDPSession(phone);
    const drag = async (dx, dy) => {
      const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      await touch("touchStart", [at]);
      const seen = [await tip()];
      for (let i = 1; i <= 8; i++) {
        await touch("touchMove", [{ x: at.x + (dx * i) / 8, y: at.y + (dy * i) / 8 }]);
        seen.push(await tip());
      }
      await touch("touchEnd", []);
      await phone.waitForTimeout(400);
      return [...seen, await tip()].join("");
    };
    await is("A finger dragged across marks nothing", same, "", await drag(150, 0));
    await is("And scrolls to earlier months, with their names over them", same, true, (await heads()) !== narrow && await phone.evaluate(() => { const e = document.querySelector(".interspan-chart-scroller"); return e.scrollLeft < e.scrollWidth - e.clientWidth - 50; }));
    for (let i = 0; i < 4; i++) await drag(150, 0);
    await is("To the first of the year", same, true, (await heads()).startsWith("2026 Feb"));
    await is("Nor one that scrolls", same, "", await drag(0, -60));
    await is("And the page has scrolled", same, true, await phone.evaluate(() => scrollY > 20));
    await phone.evaluate(() => scrollTo(0, 0));
    await phone.touchscreen.tap(at.x, at.y);
    await phone.waitForTimeout(250);
    await is("A tap shows the day, and it stays", same, true, /^(Jan|Feb|Mar|Apr) \d+, 2026: \d$/.test(await tip()));
    await is("But chooses nothing", same, "", await phone.evaluate(() => window.told.join()));
    await is("The next touch puts it away", same, "", await drag(0, -60));
    await is("No words are marked by a finger", same, "none", await phone.evaluate(() => getComputedStyle(document.querySelector(".interspan-chart-tick")).userSelect));
    await phone.close();
  },
  async topLists(p, is) {
    const places = () => [...document.querySelectorAll(".interspan-top-list")].map((e) => Math.round(e.getBoundingClientRect().left - document.querySelector("#lists").getBoundingClientRect().left)).join();
    await is("Two lists stand side by side in 320, a third under the shorter, an empty one nowhere", places, "0,172,172");
    await p.locator("#lists").evaluate((el) => (el.style.width = "160px"));
    await is("In 160 they stand under one another", places, "0,0,0");
    await is("And nothing is wider", () => Math.max(...[...document.querySelectorAll("#lists *")].map((e) => e.getBoundingClientRect().width)) <= 160, true);
    await p.getByText("41%").click({ force: true });
    await is("A press on a value follows its line", () => location.hash, "#limited");
    await p.keyboard.press("Tab");
    await is("A name with a meaning takes focus and says it", () => `${document.activeElement.textContent}: ${[...document.querySelectorAll("[role=tooltip]")].map((e) => e.textContent).join()}`, "Overloaded: OverloadedNo room.");
  },
  async fittedSwitch(p, is) {
    const widths = () => [...document.querySelectorAll(".interspan-segmented")].map((group) => [...group.children].map((option) => Math.round(option.getBoundingClientRect().width)).join("/")).join();
    const before = await p.evaluate(widths);
    await is("An option is as wide as its own label", () => [...document.querySelectorAll(".interspan-segmented > button")].map((option) => {
      const words = document.createRange();
      words.selectNodeContents(option);
      return Math.round(option.getBoundingClientRect().width - words.getBoundingClientRect().width);
    }).join(), Array(9).fill(24).join());
    await is("The switches in a title and in a Toolbar's end stop at the page's edge", () => [0, 2].map((i) => Math.round(1000 - document.querySelectorAll(".interspan-segmented")[i].getBoundingClientRect().right)).join(), "0,0");
    await p.getByRole("radio", { name: "All" }).first().click();
    await is("Choosing another moves nothing", widths, before);
    await p.setViewportSize({ width: 390, height: 800 });
    await is("On a phone a switch that fills its line has equal options", () => new Set([...document.querySelectorAll(".interspan-segmented")[2].children].map((option) => Math.round(option.getBoundingClientRect().width))).size, 1);
  },
  async sheetBeside(p, is) {
    const sheet = () => { const el = document.querySelector(".interspan-inspector-sheet"); return `${el.open ? (el.matches(":modal") ? "modal" : "beside") : "closed"} ${el.querySelector("h2").textContent}`; };
    const focus = () => document.activeElement.className;
    await p.setViewportSize({ width: 1440, height: 800 });
    await p.getByText("note One").click();
    await is("A sheet beside its list leaves the page in use", sheet, "beside One");
    await is("It ends at the window's end, under the bar", () => { const box = document.querySelector(".interspan-inspector-sheet").getBoundingClientRect(); return [innerWidth - box.right, box.top, innerHeight - box.bottom].join(); }, "0,64,0");
    await p.getByText("note Two").click();
    await is("A press on another row shows that row", sheet, "beside Two");
    await is("And the keys stay with the sheet", focus, "interspan-inspector-sheet");
    await p.keyboard.press("ArrowDown");
    await is("Down goes to the next", sheet, "beside Three");
    await p.getByRole("button", { name: "Previous" }).click();
    await p.getByRole("button", { name: "Next" }).click();
    await is("A step held at the end hands the focus to the sheet", focus, "interspan-inspector-sheet");
    await p.setViewportSize({ width: 1000, height: 800 });
    await is("A window with no room for both puts it over the page", sheet, "modal Three");
    await p.setViewportSize({ width: 1440, height: 800 });
    await is("And with room it stands beside it again", sheet, "beside Three");
    await p.keyboard.press("Escape");
    await is("Escape closes it", () => document.querySelector(".interspan-inspector-sheet").open, false);
    await is("And the focus is back on its row", () => document.activeElement.textContent, "Three");
    await p.keyboard.press("Enter");
    await p.getByRole("button", { name: "Export" }).focus();
    await is("It makes way for a control it hides", () => document.querySelector(".interspan-inspector-sheet").open, false);
    await p.setViewportSize({ width: 390, height: 800 });
    await is("A hidden fold says nothing on a phone", () => [...document.querySelectorAll("tbody tr")].some((row) => row.innerText.includes("$0.34")), false);
  },
  async rowActions(p, is) {
    // With the keys: the row, then its actions, which show while it holds focus.
    await p.keyboard.press("Tab");
    await p.keyboard.press("Tab");
    await is("The keys reach a row's actions", () => `${document.activeElement.getAttribute("aria-label")} ${getComputedStyle(document.activeElement).visibility}`, "Archive visible");
    await p.keyboard.press("Enter");
    await is("An action acts without opening the row", () => window.told.join(), "Archive One");
    const phone = await p.context().browser().newPage({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await phone.goto(p.url());
    await phone.evaluate(() => window.show("rowActions"));
    await phone.waitForSelector("li[data-actions]");
    const cdp = await phone.context().newCDPSession(phone);
    const swipe = async (list, by) => {
      const box = await phone.locator(".interspan-rows").nth(list).locator("li").first().boundingBox();
      const y = box.y + box.height / 2, x = by < 0 ? box.x + box.width - 20 : box.x + 20;
      const touch = (type, at) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at, y }] });
      await touch("touchStart", x);
      for (let i = 1; i <= 8; i++) await touch("touchMove", x + (by * i) / 8);
      await touch("touchEnd");
      await phone.waitForTimeout(400);
    };
    /** Which rows are swiped, and whether the actions can be pressed: the thing under the middle of each is itself. */
    const state = () => phone.evaluate(() => [...document.querySelectorAll("li[data-swiped]")].map((li) => [...li.querySelectorAll(".interspan-rows-actions button")].map((b) => {
      const r = b.getBoundingClientRect();
      return `${b.getAttribute("aria-label")} ${b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))} ${r.width >= 44 && r.height >= 44}`;
    }).join()).join("/"));
    const same = (it) => it;
    const named = await phone.getByRole("button", { name: "Archive" }).count();
    await is("A screen reader finds the actions on touch, without the swipe", same, 6, named);
    await phone.locator(".interspan-rows li > button").first().tap();
    await is("A tap opens the row", same, "open One", await phone.evaluate(() => window.told.join()));
    await swipe(0, -90);
    await is("A swipe toward the start shows the actions", same, "Archive true true,Star true true", await state());
    await phone.touchscreen.tap(200, 700);
    await is("A touch elsewhere puts them away", same, "", await state());
    await swipe(1, 90);
    await is("Read right to left, the swipe runs the other way", same, "Archive true true,Star true true", await state());
    await phone.touchscreen.tap(200, 700);
    await swipe(0, -280);
    await is("A long swipe does the first, and opens nothing", same, "open One,Archive One", await phone.evaluate(() => window.told.join()));
    await phone.close();
  },
  async pageFades(p, is) {
    const title = () => getComputedStyle(document.querySelector(".interspan-page")).opacity + " " + (document.querySelector("h1").getBoundingClientRect().height > 0);
    await is("A page that waits is laid out and not shown", title, "0 true");
    await p.evaluate(() => window.next());
    await is("Then all of it is", title, "1 true");
    await p.evaluate(() => { addEventListener("animationstart", (e) => window.told.push(`${e.target.id || e.target.className} ${e.animationName}`)); window.next(); });
    await is("What a screen waited for fades in, and its title stays", () => window.told.join(), "late interspan-page-fade");
  },
  async panelViews(p, is) {
    const names = () => document.querySelector(".interspan-tabs-list").getBoundingClientRect().top;
    const top = await p.evaluate(names);
    await p.getByRole("button", { name: "Change 2", exact: true }).hover();
    await p.mouse.wheel(0, 5000);
    await is("A wheel over a button brings a panel's last part whole into view", () => {
      const last = [...document.querySelectorAll(".interspan-inspector-section")].filter((e) => e.checkVisibility()).at(-1).getBoundingClientRect();
      return Math.abs(last.bottom - document.querySelector(".interspan-inspector").getBoundingClientRect().bottom) <= 1;
    }, true);
    await is("The panel's tabs stay in place", names, top);
    await p.getByRole("tab", { name: "Pinned", exact: true }).click();
    await is("A tab whose parts fit has nothing to scroll", () => document.querySelector(".interspan-inspector .interspan-scroll").hasAttribute("data-scrolls"), false);
  },
  async longId(_, is) {
    await is("A long ID stays in its column", () => [...document.querySelectorAll("#root *")].filter((e) => !e.className.includes?.("hidden") && e.getBoundingClientRect().right > 321).length, 0);
  },
};

export async function measureBehavior(browser, eq, only = Object.keys(uses)) {
  const code = {};
  for (const framework of ["react", "solid"]) code[framework] = await bundle(framework);
  const style = await readFile(at("../packages/react/dist/style.css"), "utf8");
  const server = createServer((request, response) => {
    const path = request.url.slice(1);
    const isScript = path in code;
    if (!isScript && path !== "style.css" && !path.endsWith("-page")) return response.writeHead(404).end();
    response.setHeader("content-type", isScript ? "text/javascript" : path === "style.css" ? "text/css" : "text/html; charset=utf-8");
    response.end(isScript ? code[path] : path === "style.css" ? style : `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><body class="interspan" style="margin:0"><div id="root"></div><script src="/${path.replace("-page", "")}"></script>`);
  });
  await new Promise((listening) => server.listen(0, listening));
  const base = `http://localhost:${server.address().port}`;
  const jobs = Object.keys(code).flatMap((framework) => only.map((name) => [framework, name]));
  const work = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [framework, name] = job;
      const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      try {
        await page.goto(`${base}/${framework}-page`);
        await page.evaluate((scene) => window.show(scene), name);
        await page.waitForTimeout(50);
        await uses[name](page, async (what, read, wanted, given) => {
          // What a press leads to is on the page a moment later.
          await page.waitForTimeout(250);
          eq(`${what} (${framework})`, await page.evaluate(read, given), wanted);
        });
        eq(`${name} raises no error (${framework})`, errors.join(), "");
      } catch (error) {
        eq(`${name} can be used (${framework})`, error.message.split("\n")[0], "");
      } finally {
        await page.close();
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
  server.close();
}
