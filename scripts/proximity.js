// Proximity, read in the browser: where a reader sees each thing begin and end, and whether the gaps inside a part are
// smaller than the gap around it. measure.mjs loads this into every page it checks for proximity.
window.__proximity = (() => {
  // Inter and Respan Mono: the content box is ascent plus descent; a capital stands 0.727 of the size over the baseline.
  const CAP = 0.727, ASC = 0.969, DESC = 0.242;
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false;
    if (el.closest(".interspan-visually-hidden")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };
  const clear = (c) => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
  // A box that is seen: a fill, a line, a picture or a native control. Anything else is the union of what it holds.
  const painted = (el) => {
    const s = getComputedStyle(el);
    if (!clear(s.backgroundColor) || s.backgroundImage !== "none") return true;
    if (["Top", "Right", "Bottom", "Left"].some((k) => parseFloat(s[`border${k}Width`]) > 0 && !clear(s[`border${k}Color`]))) return true;
    return /^(IMG|SVG|VIDEO|CANVAS|INPUT|TEXTAREA|SELECT|HR|PROGRESS|METER)$/i.test(el.tagName);
  };
  const words = (el) => {
    const out = [];
    const size = parseFloat(getComputedStyle(el).fontSize);
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 0.5) continue;
        const base = r.top + (r.height - (ASC + DESC) * size) / 2 + ASC * size;
        out.push({ top: base - CAP * size, bottom: base, left: r.left, right: r.right });
      }
    }
    return out;
  };
  const union = (bs) => (bs.length ? { top: Math.min(...bs.map((b) => b.top)), bottom: Math.max(...bs.map((b) => b.bottom)) } : null);
  const ink = (el) => {
    if (!visible(el)) return null;
    // A range input is seen as its thumb.
    if (el.matches('input[type="range"]')) {
      const r = el.getBoundingClientRect();
      const mark = parseFloat(getComputedStyle(el).getPropertyValue("--interspan-size-mark")) || 12;
      return { top: r.top + (r.height - mark) / 2, bottom: r.top + (r.height + mark) / 2 };
    }
    // A separator is seen as its line, across the middle of its box.
    if (painted(el) || el.matches(".interspan-separator")) {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    }
    const bs = words(el);
    for (const c of el.children) {
      const b = ink(c);
      if (b) bs.push(b);
    }
    return union(bs);
  };
  const flow = (el) => !/absolute|fixed/.test(getComputedStyle(el).position);
  const parts = (el) => [...el.children].filter(flow).map((c) => [c, ink(c)]).filter(([, i]) => i && i.bottom - i.top > 0.5);
  // Gaps between parts that stand one under another; null when any two share a line.
  const stacked = (list) => {
    if (list.length < 2) return null;
    const g = [];
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1][1], b = list[i][1];
      if (b.top < a.bottom - 1) return null;
      g.push({ gap: b.top - a.bottom, a: list[i - 1][0], b: list[i][0] });
    }
    return g;
  };
  const around = (el) => {
    // The page's header and foot are regions of the window, not parts: a part is measured inside the main only.
    for (let e = el; e.parentElement && !e.matches("main"); e = e.parentElement) {
      const sib = parts(e.parentElement);
      if (sib.length > 1) {
        const g = stacked(sib);
        if (!g) return null;
        // A section's name stands beside its parts on a desktop and over them on a phone, a name's step: that gap heads
        // the part, it does not part it. A page title is not exempt: it stands at least as far as the parts it heads.
        const mine = g.filter((x) => (x.a === e || x.b === e) && !x.a.matches(".interspan-section-name")).map((x) => x.gap);
        return mine.length ? Math.min(...mine) : null;
      }
    }
    return null;
  };
  const name = (el) => [el.tagName.toLowerCase(), ...[...el.classList].filter((c) => c.startsWith("interspan")).slice(0, 2)].join(".");
  /** Every part whose widest gap inside is not smaller than the gap around it. */
  const groups = (skip) => {
    const out = [];
    const root = document.querySelector("main") ?? document.body;
    for (const el of root.querySelectorAll("*")) {
      if (!visible(el) || el.closest(skip)) continue;
      const g = stacked(parts(el));
      if (!g) continue;
      const inner = Math.max(...g.map((x) => x.gap));
      if (inner < 2) continue;
      const outer = around(el);
      if (outer == null || outer < 2) continue;
      if (inner >= outer - 0.5) out.push(`${name(el)} holds ${Math.round(inner)} but stands ${Math.round(outer)} off (“${(el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40)}”)`);
    }
    return out;
  };
  /** The gap from the first to the second, each as it is seen. */
  const gap = (a, b) => {
    const x = ink(a), y = ink(b);
    return x && y ? y.top - x.bottom : null;
  };
  return { ink, groups, gap };
})();
