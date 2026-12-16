// Every commit on the way into main reads the same way and is Andy's alone.
//   Subject: type(scope): subject. Lowercase start, no period, at most 72 characters.
//   Author: Andy. Committer: Andy, or GitHub when it merges.
//   No co-author or session trailers, and no tool named as maker.
// Usage: node scripts/check-commits.mjs <base> <head> ["pull request title"]
import { execFileSync } from "node:child_process";

const TYPES = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"];
const SUBJECT = new RegExp(`^(${TYPES.join("|")})(\\([a-z0-9][a-z0-9.-]*\\))?!?: [a-z0-9\`"'].*[^.\\s]$`);
// Andy, by both addresses GitHub knows.
const ANDY = ["49136517+Andydy25@users.noreply.github.com", "hanheli25@gmail.com"];
const GITHUB = "noreply@github.com";
const TRAILERS = [/^co-authored-by:/im, /^claude-session:/im, /generated with \[?claude/i, /^signed-off-by:/im];

export function subjectProblem(subject) {
  if (subject.length > 72) return `longer than 72 characters (${subject.length})`;
  if (!SUBJECT.test(subject)) return `not "type(scope): subject" (types: ${TYPES.join(", ")})`;
  return null;
}

const [base, head, title] = process.argv.slice(2);
if (!base || !head) {
  console.error("usage: check-commits.mjs <base> <head> [title]");
  process.exit(2);
}
const log = execFileSync("git", ["log", "--no-merges", "--format=%H%x1f%ae%x1f%ce%x1f%an%x1f%B%x1e", `${base}..${head}`], {
  encoding: "utf8",
});
const problems = [];
for (const entry of log.split("\x1e").map((e) => e.trim()).filter(Boolean)) {
  const [sha, author, committer, name, body] = entry.split("\x1f");
  const short = sha.slice(0, 7);
  const subject = body.split("\n")[0];
  const bad = subjectProblem(subject);
  if (bad) problems.push(`${short} "${subject}": ${bad}`);
  if (!ANDY.includes(author) || /claude|anthropic/i.test(name)) problems.push(`${short}: author ${name} <${author}> is not Andy`);
  if (!ANDY.includes(committer) && committer !== GITHUB) problems.push(`${short}: committer <${committer}> is not Andy`);
  for (const t of TRAILERS) if (t.test(body)) problems.push(`${short}: carries a trailer that names a co-author or tool (${t.source})`);
}
if (title) {
  const bad = subjectProblem(title);
  if (bad) problems.push(`pull request title "${title}": ${bad}`);
}
if (problems.length) {
  console.error(`${problems.length} commit problem${problems.length === 1 ? "" : "s"}:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Commits read as one: type(scope): subject, Andy only, no trailers.");
