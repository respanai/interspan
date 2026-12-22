// What a scope's control shows and lists: the workspaces, the projects of one, and what a search over all of them finds.

type Named = { id: string; name: string };
type Space = Named & { projects: readonly Named[] };

/** The workspace and the project shown. A project no list holds, as one just deleted, leaves the first of each. */
export function scopeHere<S extends Space>(workspaces: readonly S[], current: string) {
  const workspace = workspaces.find((space) => space.projects.some((project) => project.id === current)) ?? workspaces[0];
  return { workspace, project: workspace?.projects.find((project) => project.id === current) ?? workspace?.projects[0] };
}

/** The projects the words name, under their workspaces. A workspace the words name brings all of its own. */
export function scopeFound(workspaces: readonly Space[], words: string) {
  const typed = words.trim().toLowerCase();
  const has = (named: Named) => named.name.toLowerCase().includes(typed);
  let index = 0;
  return workspaces.flatMap((space) => {
    const projects = (has(space) ? space.projects : space.projects.filter(has)).map((project) => ({ project, index: index++ }));
    return projects.length ? [{ space, projects }] : [];
  });
}
