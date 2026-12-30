"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { flag } from "./flag";
import { floatingHost, usePlacement } from "./float";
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
  const { workspaces, current, onChange, pending } = props.scope;
  const id = useId();
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const panel = usePlacement(isOpen, trigger, "bottom");
  const [words, setWords] = useState("");
  const [level, setLevel] = useState<Level>("projects");
  const [active, setActive] = useState(0);
  const here = scopeHere(workspaces, current);
  const [shownId, setShownId] = useState<string>();
  const shown = workspaces.find((space) => space.id === shownId) ?? here.workspace;
  const rest = useRef(0);
  useEffect(() => () => clearTimeout(rest.current), []);

  const hasLevels = workspaces.length > 1;
  const count = workspaces.reduce((sum, space) => sum + space.projects.length, 0);
  const isSearchable = count >= SEARCH_FROM;
  const found = words.trim() ? scopeFound(workspaces, words) : null;
  const projects = found ? found.flatMap((part) => part.projects.map((row) => row.project)) : (shown?.projects ?? []);
  const isInWorkspaces = level === "workspaces" && !found;
  const last = (isInWorkspaces ? workspaces : projects).length - 1;
  const at = Math.min(active, last);

  const placeOf = (space: ProjectScope["workspaces"][number] | undefined) => Math.max(0, space?.projects.findIndex((project) => project.id === current) ?? 0);
  const toProjects = (space = shown) => {
    clearTimeout(rest.current);
    setShownId(space?.id);
    setLevel("projects");
    setActive(placeOf(space));
  };
  const toWorkspaces = () => {
    setLevel("workspaces");
    setActive(Math.max(0, workspaces.findIndex((space) => space.id === shown?.id)));
  };
  const open = () => {
    setWords("");
    toProjects(here.workspace);
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    clearTimeout(rest.current);
    setIsOpen(false);
    if (isReturningFocus) trigger?.focus({ preventScroll: true });
  };
  const pick = (project: string | undefined) => {
    if (project === undefined) return;
    close(true);
    if (project !== current) onChange(project);
  };

  // A press anywhere else closes it, as a list the browser draws would.
  useEffect(() => {
    if (!isOpen) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (trigger?.contains(target) || panel.current?.contains(target)) return;
      spendPress(e);
      close(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  });
  useEffect(() => {
    if (isOpen && isSearchable) search.current?.focus({ preventScroll: true });
  }, [isOpen, isSearchable]);
  const activeId = isOpen && last >= 0 ? `${id}-${isInWorkspaces ? "workspace" : "project"}-${at}` : undefined;
  // The active row stays in view as the arrows move it.
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const { mode, container } = floatingHost(trigger, isOpen);

  const onKeyDown = (e: KeyboardEvent) => {
    if (isComposing(e.nativeEvent)) return;
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (to: number) => {
      e.preventDefault();
      clearTimeout(rest.current);
      const next = Math.min(Math.max(0, to), last);
      setActive(next);
      if (isInWorkspaces) setShownId(workspaces[next]?.id);
    };
    if (e.key === "ArrowDown") move(at + 1);
    else if (e.key === "ArrowUp") move(at - 1);
    else if (e.key === "Home" && !words) move(0);
    else if (e.key === "End" && !words) move(last);
    // With words typed, left and right move through them.
    else if (e.key === "ArrowRight" && isInWorkspaces) {
      e.preventDefault();
      toProjects(workspaces[at]);
    } else if (e.key === "ArrowLeft" && hasLevels && !isInWorkspaces && !words) {
      e.preventDefault();
      toWorkspaces();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isInWorkspaces) toProjects(workspaces[at]);
      else pick(projects[at]?.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(false);
  };

  const names = (
    <span className="interspan-scope-names">
      <span className="interspan-scope-workspace">{here.workspace?.name}</span>
      <span className="interspan-scope-project">{here.project?.name}</span>
    </span>
  );
  if (count < 2) return <div className="interspan-scope">{names}</div>;

  const onWorkspace = (e: ReactPointerEvent, index: number) => {
    if (e.pointerType !== "mouse" || (isInWorkspaces && index === at)) return;
    setLevel("workspaces");
    setActive(index);
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setShownId(workspaces[index]?.id), REST);
  };
  const onProject = (index: number) => {
    clearTimeout(rest.current);
    if (!isInWorkspaces && index === at) return;
    setLevel("projects");
    setActive(index);
  };
  const projectRow = (project: { id: string; name: string }, index: number) => (
    <div
      key={project.id}
      id={`${id}-project-${index}`}
      className="interspan-picker-option"
      role="option"
      aria-selected={project.id === current}
      data-active={flag(!isInWorkspaces && index === at)}
      onPointerMove={(e) => e.pointerType !== "touch" && onProject(index)}
      onClick={() => pick(project.id)}
    >
      <span className="interspan-picker-option-label"><span className="interspan-picker-name">{project.name}</span></span>
      <span className="interspan-picker-tick" aria-hidden="true" />
    </div>
  );
  const list = {
    className: "interspan-picker-list interspan-scroll",
    "data-axis": "y",
    role: "listbox",
    // A press on a row keeps focus where the keys go.
    onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
  } as const;
  const lists = found || !hasLevels ? `${id}-projects` : `${id}-workspaces ${id}-projects`;

  return (
    <>
      <button
        ref={setTrigger}
        type="button"
        className="interspan-scope"
        role="combobox"
        aria-label={say("Project")}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? lists : undefined}
        aria-activedescendant={isSearchable ? undefined : activeId}
        disabled={pending}
        onClick={() => (isOpen ? close(false) : open())}
        onKeyDown={onKeyDown}
      >
        {names}
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {container
        ? createPortal(
            <div ref={panel} popover="manual" className="interspan interspan-picker-panel interspan-scope-panel" data-mode={mode} data-level={level} data-levels={flag(hasLevels)} onKeyDown={(e) => e.key === "Escape" && !isComposing(e.nativeEvent) && close(true)}>
              {isSearchable ? (
                <div className="interspan-picker-find">
                  <input
                    ref={search}
                    className="interspan-picker-search"
                    type="search"
                    placeholder={say("Find a project")}
                    aria-label={say("Find a project")}
                    role="combobox"
                    aria-expanded
                    aria-controls={lists}
                    aria-activedescendant={activeId}
                    autoComplete="off"
                    spellCheck={false}
                    value={words}
                    onChange={(e) => {
                      const typed = e.currentTarget.value;
                      setWords(typed);
                      setLevel("projects");
                      setActive(typed.trim() ? 0 : placeOf(shown));
                    }}
                    onKeyDown={onKeyDown}
                  />
                </div>
              ) : null}
              {found ? (
                <div className="interspan-scope-level">
                  <div {...list} id={`${id}-projects`} aria-label={say("Projects")}>
                    {found.map((part, n) => (
                      <div key={part.space.id} role="group" aria-label={part.space.name}>
                        {hasLevels ? (
                          <p className="interspan-picker-group" data-divider={flag(n > 0)} aria-hidden="true">
                            {part.space.name}
                          </p>
                        ) : null}
                        {part.projects.map((row) => projectRow(row.project, row.index))}
                      </div>
                    ))}
                    {found.length ? null : (
                      <p className="interspan-picker-none" role="status">
                        {say("No matches")}
                      </p>
                    )}
                  </div>
                  <ScrollThumb axis="y" />
                </div>
              ) : (
                <div className="interspan-scope-levels">
                  {hasLevels ? (
                    <div className="interspan-scope-level" data-level="workspaces">
                      <p className="interspan-picker-group" aria-hidden="true">
                        {say("Workspaces")}
                      </p>
                      <div {...list} id={`${id}-workspaces`} aria-label={say("Workspaces")}>
                        {workspaces.map((space, index) => (
                          <div
                            key={space.id}
                            id={`${id}-workspace-${index}`}
                            className="interspan-picker-option"
                            role="option"
                            aria-selected={space.id === here.workspace?.id}
                            data-active={flag(isInWorkspaces ? index === at : space.id === shown?.id)}
                            onPointerMove={(e) => onWorkspace(e, index)}
                            onClick={() => toProjects(space)}
                          >
                            <span className="interspan-picker-option-label"><span className="interspan-picker-name">{space.name}</span></span>
                            <span className="interspan-picker-tick" aria-hidden="true" />
                          </div>
                        ))}
                      </div>
                      <ScrollThumb axis="y" />
                    </div>
                  ) : null}
                  <div className="interspan-scope-level" data-level="projects">
                    {hasLevels ? (
                      <>
                        <p className="interspan-picker-group" aria-hidden="true">
                          {say("Projects")}
                        </p>
                        <button type="button" className="interspan-scope-back" tabIndex={-1} aria-label={say("{name}, all workspaces", { name: shown?.name ?? "" })} onMouseDown={(e) => e.preventDefault()} onClick={toWorkspaces}>
                          <span className="interspan-scope-back-arrow" aria-hidden="true" />
                          {shown?.name}
                        </button>
                      </>
                    ) : null}
                    <div {...list} id={`${id}-projects`} aria-label={say("Projects")}>
                      {projects.map(projectRow)}
                    </div>
                    <ScrollThumb axis="y" />
                  </div>
                </div>
              )}
            </div>,
            container,
          )
        : null}
    </>
  );
}
