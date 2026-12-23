// What each component is made of. The docs show these files as its source, and scripts/build-registry.ts
// turns them into a registry, so a component can be added to any project with its styles and what it needs.

export type RegistryItem = {
  /** Component files, in src. The first is the one a page imports. */
  files: string[];
  /** Other items this one needs. Every item needs "base". */
  needs?: string[];
  /** npm packages it needs. */
  packages?: string[];
};

export const registry = {
  base: {
    files: ["tokens.ts", "tokens.css", "fonts.css", "flag.ts", "hold.ts", "styles/base.css", "styles/marks.css", "styles/contrast.css", "styles/scroll.css", "scroll-thumb.tsx", "scroll-state.ts", "layout-queue.ts", "focus-stop.ts", "zoom.ts", "advice.ts", "anchor.ts", "keys.ts", "own-value.ts", "press.ts", "words.ts"],
    packages: ["@fontsource-variable/inter"],
  },
  "roboto-mono": { files: ["fonts-roboto-mono.css"], packages: ["@fontsource-variable/roboto-mono"] },
  text: { files: ["text.tsx", "styles/text.css"] },
  "scroll-area": { files: ["scroll-area.tsx", "focus-stop.ts"] },
  layout: { files: ["layout.tsx", "grid-views.tsx", "wide-section.tsx", "styles/layout.css", "styles/wide-section.css"], needs: ["heading", "segmented"] },
  button: { files: ["button.tsx", "copy-button.tsx", "word-button.tsx", "styles/button.css"], needs: ["link", "tooltip"] },
  link: { files: ["link.tsx", "link-opening.ts", "styles/link.css"] },
  table: { files: ["table.tsx", "table-lines.ts", "table-press.ts", "table-resize.ts", "styles/table.css"], needs: ["button", "tooltip", "checkbox", "menu", "picker", "link"] },
  tooltip: { files: ["tooltip.tsx", "float.ts", "styles/tooltip.css"], needs: ["kbd"] },
  amount: { files: ["amount.tsx", "chart-format.ts", "styles/amount.css"], needs: ["tooltip"] },
  name: { files: ["name.tsx", "name-marks.ts", "styles/name.css"], needs: ["link", "tooltip"] },
  "time-zone": { files: ["time-zone.tsx"] },
  time: { files: ["time.tsx", "time-words.ts", "styles/time.css"], needs: ["time-zone", "tooltip"] },
  refresh: { files: ["refresh.tsx", "refresh-words.ts", "styles/refresh.css"], needs: ["button", "time", "time-zone", "tooltip"] },
  code: { files: ["code.tsx", "code-types.ts", "styles/code.css"], needs: ["button"] },
  highlight: { files: ["highlight.ts", "code-types.ts"], needs: ["code"], packages: ["shiki"] },
  diagram: { files: ["diagram-figure.tsx", "diagram.ts", "code-types.ts", "styles/diagram.css"], packages: ["mermaid"] },
  "code-group": { files: ["code-group.tsx", "tab-stops.ts", "styles/code-group.css"], needs: ["code"] },
  kbd: { files: ["kbd.tsx", "styles/kbd.css"] },
  command: { files: ["command.tsx", "command-match.ts", "link-opening.ts", "option-loader.ts", "styles/command.css"], needs: ["kbd", "code"] },
  list: { files: ["list.tsx", "styles/list.css"] },
  quote: { files: ["quote.tsx", "styles/quote.css"] },
  callout: { files: ["callout.tsx", "styles/callout.css"] },
  compare: { files: ["compare.tsx", "styles/compare.css"] },
  figure: { files: ["figure.tsx", "styles/figure.css"] },
  tiles: { files: ["tiles.tsx", "image.tsx", "styles/tiles.css"], needs: ["figure", "link"] },
  calendar: { files: ["calendar.tsx", "tab-stops.ts", "styles/calendar.css"] },
  field: { files: ["field.tsx", "textarea.tsx", "field-error.ts", "validity.ts", "validity-words.ts", "date-input.tsx", "tab-stops.ts", "styles/field.css"], needs: ["calendar", "picker"] },
  select: { files: ["select.tsx", "field-error.ts", "validity.ts", "validity-words.ts", "styles/select.css"], needs: ["field"] },
  "emoji-picker": { files: ["emoji-picker.tsx", "tab-stops.ts", "styles/emoji-picker.css"], needs: ["button", "picker"] },
  picker: { files: ["picker.tsx", "tab-stops.ts", "clearable.tsx", "picker-rows.ts", "picker-window.ts", "picker-span.ts", "option-loader.ts", "float.ts", "field-error.ts", "styles/picker.css"], needs: ["button", "calendar", "field"] },
  checkbox: { files: ["checkbox.tsx", "field-error.ts", "validity.ts", "validity-words.ts", "styles/choice.css"], needs: ["field"] },
  badge: { files: ["badge.tsx", "styles/badge.css"] },
  menu: { files: ["menu.tsx", "tab-stops.ts", "styles/menu.css"], needs: ["picker", "button", "link", "text", "kbd"] },
  popover: { files: ["popover.tsx", "tab-stops.ts", "styles/popover.css"], needs: ["picker", "button"] },
  filters: { files: ["filters.tsx", "filter-fields.ts", "tab-stops.ts", "styles/filters.css"], needs: ["picker", "popover", "form", "field", "select", "button", "layout"] },
  toolbar: { files: ["toolbar.tsx", "styles/toolbar.css"], needs: ["layout"] },
  "sticky-row": { files: ["sticky-row.tsx", "styles/sticky-row.css"], needs: ["page"] },
  toast: { files: ["toast.tsx", "toast-store.ts", "toast-host.ts", "styles/toast.css"] },
  segmented: { files: ["segmented.tsx", "tab-stops.ts", "styles/segmented.css"], needs: ["kbd"] },
  slider: { files: ["slider.tsx", "styles/slider.css"], needs: ["chart"] },
  "radio-group": { files: ["radio-group.tsx", "field-error.ts", "validity.ts", "validity-words.ts", "styles/choice.css"], needs: ["field"] },
  switch: { files: ["switch.tsx", "styles/choice.css", "styles/switch.css"] },
  "one-time-code": { files: ["one-time-code.tsx", "field-error.ts", "styles/one-time-code.css"] },
  tabs: { files: ["tabs.tsx", "keep-in-view.ts", "tab-stops.ts", "focus-stop.ts", "styles/tabs.css"], needs: ["scroll-area", "link"] },
  accordion: { files: ["accordion.tsx", "styles/accordion.css"] },
  dialog: { files: ["dialog.tsx", "dialog-place.ts", "field-error.ts", "styles/dialog.css"], needs: ["text", "button", "layout", "field", "scroll-area", "tabs"] },
  form: { files: ["form.tsx", "styles/form.css"] },
  stepper: { files: ["stepper.tsx", "stepper-value.ts", "styles/stepper.css"] },
  mode: { files: ["mode.tsx", "mode-switch.tsx", "mode-script.ts", "styles/mode.css"], needs: ["link", "tooltip", "segmented"] },
  prose: { files: ["prose.tsx", "styles/prose.css"] },
  "work-board": { files: ["work-board.tsx", "work.ts", "styles/work-board.css"], needs: ["avatar", "button", "menu", "scroll-area"] },
  rows: { files: ["rows.tsx", "rows-choice.tsx", "styles/rows.css"], needs: ["link", "badge", "brand-mark", "avatar"] },
  figures: { files: ["figures.tsx", "styles/figures.css"] },
  sidenote: { files: ["sidenote.tsx", "styles/sidenote.css"] },
  contents: { files: ["contents.tsx", "tab-stops.ts", "styles/contents.css"] },
  steps: { files: ["steps.tsx", "styles/steps.css"] },
  "chat-workspace": { files: ["chat-workspace.tsx", "styles/chat.css"], needs: ["agent-workspace"] },
  "message-run": { files: ["message-run.tsx", "styles/chat.css"], needs: ["avatar", "message", "link"] },
  "chat-reference": { files: ["chat-reference.tsx", "styles/chat.css"], needs: ["link"] },
  "agent-workspace": { files: ["agent-workspace.tsx", "styles/agent-workspace.css"], needs: ["app-frame", "button"] },
  "app-frame": { files: ["app-frame.tsx", "styles/app-frame.css"], needs: ["scroll-area"] },
  inspector: { files: ["inspector.tsx", "dialog-place.ts", "styles/inspector.css"], needs: ["badge", "scroll-area", "text", "layout"] },
  clauses: { files: ["clauses.tsx", "styles/clauses.css"] },
  pager: { files: ["pager.tsx", "styles/pager.css"], needs: ["link"] },
  breadcrumb: { files: ["breadcrumb.tsx", "styles/breadcrumb.css"], needs: ["link"] },
  "link-row": { files: ["link-row.tsx", "styles/link-row.css"], needs: ["link"] },
  "call-to-action": { files: ["call-to-action.tsx", "styles/call-to-action.css"], needs: ["button"] },
  "link-card": { files: ["link-card.tsx", "styles/link-card.css"], needs: ["link"] },
  "provider-logo": { files: ["provider-logo.tsx", "provider-picture.tsx", "styles/provider-logo.css"] },
  "brand-mark": { files: ["brand-mark.tsx", "styles/brand-mark.css"] },
  page: { files: ["page.tsx", "scope-picker.tsx", "scope-rows.ts", "page-scroll.ts", "sticky-row-place.ts", "rename.ts", "rename-input.tsx", "styles/rename.css", "styles/page.css", "styles/sidebar.css"], needs: ["text", "link", "mode", "badge", "menu", "picker"] },
  chart: { files: ["chart.tsx", "chart-format.ts", "chart-time.ts", "chart-forecast.ts", "styles/chart.css"], needs: ["provider-logo", "link", "time-zone"] },
  "line-chart": { files: ["line-chart.tsx"], needs: ["chart"] },
  "bar-chart": { files: ["bar-chart.tsx"], needs: ["chart", "line-chart"] },
  sparkline: { files: ["sparkline.tsx", "float.ts"], needs: ["chart"] },
  change: { files: ["change.tsx", "change-of.ts"], needs: ["chart"] },
  stat: { files: ["stat.tsx"], needs: ["amount", "button", "change", "chart", "link", "sparkline", "tooltip"] },
  summary: { files: ["summary.tsx", "styles/summary.css"], needs: ["amount", "inspector", "link", "name", "sparkline", "stat"] },
  meter: { files: ["meter.tsx"], needs: ["chart"] },
  progress: { files: ["progress.tsx"], needs: ["chart"] },
  heading: { files: ["heading.tsx", "heading-level.ts", "rename.ts", "rename-input.tsx", "styles/rename.css", "styles/heading.css"] },
  video: { files: ["video.tsx", "video-time.ts", "styles/video.css"], needs: ["kbd"] },
  writing: { files: ["writing.tsx", "textarea.tsx", "styles/writing.css"] },
  "file-grid": { files: ["file-grid.tsx", "image.tsx", "styles/file-grid.css"] },
  dropzone: { files: ["dropzone.tsx", "styles/dropzone.css"] },
  "file-button": { files: ["file-button.tsx", "styles/file-button.css"], needs: ["button"] },
  avatar: { files: ["avatar.tsx", "initials.ts", "styles/avatar.css"] },
  award: { files: ["award.tsx", "award-art.ts", "styles/award.css"], needs: ["link"] },
  "empty-state": { files: ["empty-state.tsx", "styles/empty-state.css"] },
  message: { files: ["message.tsx", "styles/message.css"], needs: ["avatar"] },
  "tool-chain": { files: ["tool-chain.tsx", "styles/tool-chain.css"] },
  "prompt-bar": { files: ["prompt-bar.tsx", "styles/prompt-bar.css"] },
  "terminal-frame": { files: ["terminal-frame.tsx", "styles/terminal-frame.css"] },
  "artifact-frame": { files: ["artifact-frame.tsx", "styles/artifact-frame.css"] },
  comment: { files: ["comment.tsx", "styles/comment.css"], needs: ["badge"] },
  "prompt-box": { files: ["prompt-box.tsx", "textarea.tsx", "styles/prompt-box.css"] },
  "diff-block": { files: ["diff-block.tsx", "diff-lines.ts", "styles/diff-block.css"], needs: ["code", "chart"] },
} as const satisfies Record<string, RegistryItem>;

export type RegistryName = keyof typeof registry;

/** Where the docs are served. Registry addresses are built from it. */
export const site = "https://interspan.respan.ai";
/** The GitHub repository the agent skill installs from. */
export const repo = "respanai/interspan";
/** Where a project keeps the files. */
export const target = "components/interspan";
