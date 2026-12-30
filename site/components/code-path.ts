export type SourceKind = "examples" | "blocks";
export const FRAMEWORKS = ["react", "solid"] as const;
export type Framework = (typeof FRAMEWORKS)[number];

/** Where the file's colors are, written by app/code. */
export const colorsOf = (kind: SourceKind, name: string, framework: Framework) => `/code/${kind}/${name}.${framework}.json`;
