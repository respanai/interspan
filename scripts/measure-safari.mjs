// The words that end in dots, painted by Safari's engine (WebKitGTK), since what it does to them shows in no other browser:
// painting only a part of a page again, it takes the tail of a p for not there where it stands outside a box that clips, even
// one that clips sideways alone. Every cutting part is set in every type size, a strip under its letters is painted again by
// itself, and the page has to look as it did. Linux only: apt-get install webkit2gtk-driver xvfb imagemagick. Run after a build.
import { spawn, execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { font } from "../packages/pages/src/tokens.ts";
import { cutLetters, letterParts, standLetters } from "./measure-letters.mjs";

const out = new URL("../site/out", import.meta.url).pathname;
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  try {
    const body = await readFile(join(out, path.endsWith("/") ? path + "index.html" : path));
    res.writeHead(200, { "content-type": MIME[extname(path.endsWith("/") ? "index.html" : path)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}`;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const shots = await mkdtemp(join(tmpdir(), "letters-"));
const display = ":97";
const port = 4497;
const env = { ...process.env, DISPLAY: display, WEBKIT_DISABLE_COMPOSITING_MODE: "1", LIBGL_ALWAYS_SOFTWARE: "1" };
const screen = spawn("Xvfb", [display, "-screen", "0", "1400x2400x24"], { stdio: "ignore" });
await wait(1000);
const driver = spawn("WebKitWebDriver", [`--port=${port}`], { env, stdio: "ignore" });
const ask = async (method, path, body) => {
  for (let tries = 0; ; tries++) {
    try {
      const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method, body: body && JSON.stringify(body) });
      const { value } = await answer.json();
      if (!answer.ok) throw Object.assign(new Error(`${path}: ${value.message}`), { said: true });
      return value;
    } catch (error) {
      if (error.said || tries > 20) throw error;
      await wait(250);
    }
  }
};
const fails = [];
let session;
try {
  const binary = ["4.1", "-6.0", "4.0"].map((v) => `/usr/lib/${process.arch === "arm64" ? "aarch64" : "x86_64"}-linux-gnu/webkit${v.startsWith("-") ? "gtk" : "2gtk-"}${v}/MiniBrowser`).find(existsSync);
  ({ sessionId: session } = await ask("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary, args: ["--automation"] } } } }));
  await ask("POST", `/session/${session}/window/rect`, { x: 0, y: 0, width: 1400, height: 2400 });
  const run = (fn, ...args) => ask("POST", `/session/${session}/execute/sync`, { script: `return (${fn})(...arguments)`, args });
  const shoot = (name) => {
    const file = join(shots, name);
    execFileSync("import", ["-window", "root", file], { env });
    return file;
  };
  for (const path of ["/pages/bar-chart/", "/pages/top-lists/", "/pages/chat-workspace/"]) {
    await ask("POST", `/session/${session}/url`, { url: base + path });
    await wait(1500);
    const { cuts } = await run(cutLetters);
    if (cuts.length) fails.push(`${path} letters cut (${cuts.join("; ")})`);
  }
  await run(standLetters, letterParts(font));
  await wait(500);
  const { cuts, held } = await run(cutLetters);
  if (cuts.length) fails.push(`every type size: letters cut (${cuts.join("; ")})`);
  // A strip from the letters' line down, behind each part's words: painting it again paints what stands over it again.
  const strips = await run(() => {
    const cells = [...document.querySelectorAll("#letters > div")];
    for (const cell of cells) {
      const words = [...cell.querySelectorAll("*")].filter((e) => e.textContent.trim()).pop();
      const range = document.createRange();
      range.selectNodeContents(words);
      const line = range.getClientRects()[0];
      if (!line) throw new Error(`${cell.dataset.part} has no line at ${innerWidth}x${innerHeight}, ${getComputedStyle(words.closest("nav") ?? words).display} ${getComputedStyle(words).display} ${words.checkVisibility()} ${JSON.stringify(words.getBoundingClientRect())} ${JSON.stringify(cell.getBoundingClientRect())}`);
      const at = cell.getBoundingClientRect();
      const strip = document.createElement("i");
      cell.style.isolation = "isolate";
      const size = parseFloat(getComputedStyle(words).fontSize);
      // The capitals end a fifth of the size over the foot of the line's own box.
      strip.style.cssText = `position:absolute;z-index:-1;inset-inline:0;inset-block-start:${Math.ceil(line.bottom - at.top - size * 0.2)}px;block-size:${Math.ceil(size * 0.25)}px;background:#fff`;
      cell.append(strip);
    }
    return cells.map((cell) => cell.dataset.part);
  });
  await wait(300);
  const whole = shoot("whole.png");
  for (let i = 0; i < strips.length; i++) {
    for (const color of ["#fdd", "#fff"]) {
      await run((i, color) => { document.querySelectorAll("#letters > div > i")[i].style.background = color; }, i, color);
      await wait(40);
    }
  }
  await wait(300);
  const again = shoot("again.png");
  const boxes = await run(() => {
    const bar = outerHeight - innerHeight;
    return [...document.querySelectorAll("#letters > div")].map((cell) => { const r = cell.getBoundingClientRect(); return [Math.ceil(r.width), Math.ceil(r.height) + 12, Math.floor(r.left), Math.floor(r.top) + bar]; });
  });
  const differ = (...crop) => {
    try {
      execFileSync("compare", ["-metric", "AE", ...crop, whole, again, "null:"], { stdio: "pipe" });
      return 0;
    } catch (error) {
      return parseFloat(error.stderr.toString()) || 1;
    }
  };
  for (const [i, [w, h, x, y]] of boxes.entries()) if (differ("-extract", `${w}x${h}+${x}+${y}`)) fails.push(`${strips[i]}: the letters' tails are gone once the strip under them is painted again`);
  if (held < 100 || strips.length < 100) fails.push(`only ${held} lines and ${strips.length} parts measured`);
  if (!fails.length) console.log(`measure-safari: ${strips.length} cutting parts keep their letters when they are painted again`);
} finally {
  if (session) await ask("DELETE", `/session/${session}`).catch(() => undefined);
  driver.kill();
  screen.kill();
  server.close();
  if (!process.env.KEEP_SHOTS) await rm(shots, { recursive: true });
  else console.log(shots);
}
if (fails.length) {
  console.error(fails.join("\n"));
  process.exit(1);
}
