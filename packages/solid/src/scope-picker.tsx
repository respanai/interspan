import { createEffect, createSignal, createUniqueId, For, onCleanup, Show } from "solid-js";
import { Portal } from "solid-js/web";
import { flag } from "./flag";
import { createPlacement, floatingHost } from "./float";
import { scopeFound, scopeHere } from "./scope-rows";
import { isComposing, spendPress } from "./press";
import { ScrollThumb } from "./scroll-thumb";
import { say } from "./words";

/** Where someone is in an app that keeps its work in projects, and its projects in workspaces. */
export type ProjectScope = {
  /** The workspaces they are in, each with the projects they can open there. */
  workspaces: { id: string; name: string; projects: { id: string; name: string }[] }[];
  /** The id of the project shown. Its workspace follows from it. */
  current: string;
  /** The project to go to, in whichever workspace it is. */
  onChange: (project: string) => void;
  /** The switch is under way: the control waits until it lands. */
  pending?: boolean;
};

type Level = "workspaces" | "projects";

// More projects than this, in every workspace together, get a search line above them.
const SEARCH_FROM = 9;
/** How long a pointer rests on a workspace before its projects show, so one on its way to a project can cross the others. */
const REST = 100;

/**
 * The workspace and the project an app shows (Page `scope`), as one control: the workspace, then the project in ink, and one
 * arrow. Beside the logo in a header, or in the sidebar with the workspace over the project. It opens two levels side by
 * side: the workspaces, and the projects of the one pointed at. Only a project is ever picked. A phone shows one level at a
 * time, with the way back over the projects. A search finds a project in any workspace. With one workspace it is the list
 * of its projects, and with nowhere else to go it is the two names.
 * Keys: up and down move, right goes to the projects, left back to the workspaces, Enter picks, Escape closes.
 */
export function ScopePicker(props: { scope: ProjectScope }) {
  const id = createUniqueId();
  const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
  let search: HTMLInputElement | undefined;
  const [isOpen, setIsOpen] = createSignal(false);
  const [panel, setPanel] = createPlacement(isOpen, trigger, "bottom");
  const [words, setWords] = createSignal("");
  const [level, setLevel] = createSignal<Level>("projects");
  const [active, setActive] = createSignal(0);
  const [shownId, setShownId] = createSignal<string>();
  const workspaces = () => props.scope.workspaces;
  const current = () => props.scope.current;
  const here = () => scopeHere(workspaces(), current());
  const shown = () => workspaces().find((space) => space.id === shownId()) ?? here().workspace;
  let rest = 0;
  onCleanup(() => clearTimeout(rest));

  const hasLevels = () => workspaces().length > 1;
  const count = () => workspaces().reduce((sum, space) => sum + space.projects.length, 0);
  const isSearchable = () => count() >= SEARCH_FROM;
  const found = () => (words().trim() ? scopeFound(workspaces(), words()) : null);
  const projects = () => found()?.flatMap((part) => part.projects.map((row) => row.project)) ?? shown()?.projects ?? [];
  const isInWorkspaces = () => level() === "workspaces" && !found();
  const last = () => (isInWorkspaces() ? workspaces() : projects()).length - 1;
  const at = () => Math.min(active(), last());

  const placeOf = (space: ProjectScope["workspaces"][number] | undefined) => Math.max(0, space?.projects.findIndex((project) => project.id === current()) ?? 0);
  const toProjects = (space = shown()) => {
    clearTimeout(rest);
    setShownId(space?.id);
    setLevel("projects");
    setActive(placeOf(space));
  };
  const toWorkspaces = () => {
    setLevel("workspaces");
    setActive(Math.max(0, workspaces().findIndex((space) => space.id === shown()?.id)));
  };
  const open = () => {
    setWords("");
    toProjects(here().workspace);
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    clearTimeout(rest);
    setIsOpen(false);
    if (isReturningFocus) trigger()?.focus({ preventScroll: true });
  };
  const pick = (project: string | undefined) => {
    if (project === undefined) return;
    const isMove = project !== current();
    close(true);
    if (isMove) props.scope.onChange(project);
  };

  // A press anywhere else closes it, as a list the browser draws would.
  createEffect(() => {
    if (!isOpen()) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (trigger()?.contains(target) || panel()?.contains(target)) return;
      spendPress(e);
      close(false);
    };
    addEventListener("pointerdown", onPress, true);
    onCleanup(() => removeEventListener("pointerdown", onPress, true));
  });
  createEffect(() => {
    // After the panel is in the page: opened again, it is made and mounted in one pass, and takes no focus before that.
    if (isOpen() && isSearchable() && panel()) queueMicrotask(() => search?.focus({ preventScroll: true }));
  });
  const activeId = () => (isOpen() && last() >= 0 ? `${id}-${isInWorkspaces() ? "workspace" : "project"}-${at()}` : undefined);
  // The active row stays in view as the arrows move it.
  createEffect(() => {
    const row = activeId();
    if (row && panel()) document.getElementById(row)?.scrollIntoView({ block: "nearest" });
  });

  const host = () => floatingHost(trigger(), isOpen());

  const onKeyDown = (e: KeyboardEvent) => {
    if (isComposing(e)) return;
    if (!isOpen()) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (to: number) => {
      e.preventDefault();
      clearTimeout(rest);
      const next = Math.min(Math.max(0, to), last());
      setActive(next);
      if (isInWorkspaces()) setShownId(workspaces()[next]?.id);
    };
    if (e.key === "ArrowDown") move(at() + 1);
    else if (e.key === "ArrowUp") move(at() - 1);
    else if (e.key === "Home" && !words()) move(0);
    else if (e.key === "End" && !words()) move(last());
    // With words typed, left and right move through them.
    else if (e.key === "ArrowRight" && isInWorkspaces()) {
      e.preventDefault();
      toProjects(workspaces()[at()]);
    } else if (e.key === "ArrowLeft" && hasLevels() && !isInWorkspaces() && !words()) {
      e.preventDefault();
      toWorkspaces();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isInWorkspaces()) toProjects(workspaces()[at()]);
      else pick(projects()[at()]?.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(false);
  };

  const Names = () => (
    <span class="interspan-scope-names">
      <span class="interspan-scope-workspace">{here().workspace?.name}</span>
      <span class="interspan-scope-project">{here().project?.name}</span>
    </span>
  );

  const onWorkspace = (e: PointerEvent, index: number) => {
    if (e.pointerType !== "mouse" || (isInWorkspaces() && index === at())) return;
    setLevel("workspaces");
    setActive(index);
    clearTimeout(rest);
    rest = window.setTimeout(() => setShownId(workspaces()[index]?.id), REST);
  };
  const onProject = (index: number) => {
    clearTimeout(rest);
    if (!isInWorkspaces() && index === at()) return;
    setLevel("projects");
    setActive(index);
  };
  const ProjectRow = (row: { project: { id: string; name: string }; index: number }) => (
    <div
      id={`${id}-project-${row.index}`}
      class="interspan-picker-option"
      role="option"
      aria-selected={row.project.id === current()}
      data-active={flag(!isInWorkspaces() && row.index === at())}
      onPointerMove={(e) => e.pointerType !== "touch" && onProject(row.index)}
      onClick={() => pick(row.project.id)}
    >
      <span class="interspan-picker-option-label"><span class="interspan-picker-name">{row.project.name}</span></span>
      <span class="interspan-picker-tick" aria-hidden="true" />
    </div>
  );
  const list = {
    class: "interspan-picker-list interspan-scroll",
    "data-axis": "y",
    role: "listbox",
    // A press on a row keeps focus where the keys go.
    onMouseDown: (e: MouseEvent) => e.preventDefault(),
  } as const;
  const lists = () => (found() || !hasLevels() ? `${id}-projects` : `${id}-workspaces ${id}-projects`);

  return (
    <Show
      when={count() > 1}
      fallback={
        <div class="interspan-scope">
          <Names />
        </div>
      }
    >
      <button
        ref={setTrigger}
        type="button"
        class="interspan-scope"
        role="combobox"
        aria-label={say("Project")}
        aria-haspopup="listbox"
        aria-expanded={isOpen()}
        aria-controls={isOpen() ? lists() : undefined}
        aria-activedescendant={isSearchable() ? undefined : activeId()}
        disabled={props.scope.pending}
        onClick={() => (isOpen() ? close(false) : open())}
        onKeyDown={onKeyDown}
      >
        <Names />
        <span class="interspan-picker-arrow" aria-hidden="true" />
      </button>
      <Show when={host().container}>
        {(container) => (
          <Portal mount={container()}>
            <div ref={setPanel} popover="manual" class="interspan interspan-picker-panel interspan-scope-panel" data-mode={host().mode} data-level={level()} data-levels={flag(hasLevels())} onKeyDown={(e) => e.key === "Escape" && !isComposing(e) && close(true)}>
              <Show when={isSearchable()}>
                <div class="interspan-picker-find">
                  <input
                    ref={search}
                    class="interspan-picker-search"
                    type="search"
                    placeholder={say("Find a project")}
                    aria-label={say("Find a project")}
                    role="combobox"
                    aria-expanded
                    aria-controls={lists()}
                    aria-activedescendant={activeId()}
                    autocomplete="off"
                    spellcheck={false}
                    value={words()}
                    onInput={(e) => {
                      const typed = e.currentTarget.value;
                      setWords(typed);
                      setLevel("projects");
                      setActive(typed.trim() ? 0 : placeOf(shown()));
                    }}
                    onKeyDown={onKeyDown}
                  />
                </div>
              </Show>
              <Show
                when={found()}
                fallback={
                  <div class="interspan-scope-levels">
                    <Show when={hasLevels()}>
                      <div class="interspan-scope-level" data-level="workspaces">
                        <p class="interspan-picker-group" aria-hidden="true">
                          {say("Workspaces")}
                        </p>
                        <div {...list} id={`${id}-workspaces`} aria-label={say("Workspaces")}>
                          <For each={workspaces()}>
                            {(space, index) => (
                              <div
                                id={`${id}-workspace-${index()}`}
                                class="interspan-picker-option"
                                role="option"
                                aria-selected={space.id === here().workspace?.id}
                                data-active={flag(isInWorkspaces() ? index() === at() : space.id === shown()?.id)}
                                onPointerMove={(e) => onWorkspace(e, index())}
                                onClick={() => toProjects(space)}
                              >
                                <span class="interspan-picker-option-label"><span class="interspan-picker-name">{space.name}</span></span>
                                <span class="interspan-picker-tick" aria-hidden="true" />
                              </div>
                            )}
                          </For>
                        </div>
                        <ScrollThumb axis="y" />
                      </div>
                    </Show>
                    <div class="interspan-scope-level" data-level="projects">
                      <Show when={hasLevels()}>
                        <p class="interspan-picker-group" aria-hidden="true">
                          {say("Projects")}
                        </p>
                        <button type="button" class="interspan-scope-back" tabIndex={-1} aria-label={say("{name}, all workspaces", { name: shown()?.name ?? "" })} onMouseDown={(e) => e.preventDefault()} onClick={toWorkspaces}>
                          <span class="interspan-scope-back-arrow" aria-hidden="true" />
                          {shown()?.name}
                        </button>
                      </Show>
                      <div {...list} id={`${id}-projects`} aria-label={say("Projects")}>
                        <For each={projects()}>{(project, index) => <ProjectRow project={project} index={index()} />}</For>
                      </div>
                      <ScrollThumb axis="y" />
                    </div>
                  </div>
                }
              >
                {(parts) => (
                  <div class="interspan-scope-level">
                    <div {...list} id={`${id}-projects`} aria-label={say("Projects")}>
                      <For
                        each={parts()}
                        fallback={
                          <p class="interspan-picker-none" role="status">
                            {say("No matches")}
                          </p>
                        }
                      >
                        {(part, n) => (
                          <div role="group" aria-label={part.space.name}>
                            <Show when={hasLevels()}>
                              <p class="interspan-picker-group" data-divider={flag(n() > 0)} aria-hidden="true">
                                {part.space.name}
                              </p>
                            </Show>
                            <For each={part.projects}>{(row) => <ProjectRow project={row.project} index={row.index} />}</For>
                          </div>
                        )}
                      </For>
                    </div>
                    <ScrollThumb axis="y" />
                  </div>
                )}
              </Show>
            </div>
          </Portal>
        )}
      </Show>
    </Show>
  );
}
