// Stop hook: typecheck, lint and the 120-line limit on files changed since the last commit.
// Exit code 2 sends the failures back to Claude.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const MAX_LINES = 120;
const SOURCE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const EXEMPT = /(^|\/)(src\/(shared|components)\/ui\/[a-z][^/]*\.[jt]sx|[^/]+\.test\.[jt]sx?)$|^_to_delete\//;

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
if (input.stop_hook_active) process.exit(0);

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" });
const root = git(process.cwd(), "rev-parse", "--show-toplevel").trim();
const changed = [
  git(root, "diff", "--name-only", "-z", "--diff-filter=d", "HEAD"),
  git(root, "ls-files", "--others", "--exclude-standard", "-z"),
]
  .join("")
  .split("\0")
  .filter((file) => SOURCE.test(file) && existsSync(path.join(root, file)));

// Nearest folder with a package.json, so app, client and server folders are checked apart.
function packageDir(file) {
  let dir = path.dirname(path.join(root, file));
  while (dir !== root && !existsSync(path.join(dir, "package.json"))) dir = path.dirname(dir);
  return dir;
}

function isInstalled(dir) {
  if (existsSync(path.join(dir, "node_modules"))) return true;
  return dir !== root && isInstalled(path.dirname(dir));
}

const failures = [];

function run(dir, args) {
  const result = spawnSync("bun", args, { cwd: dir, encoding: "utf8" });
  if (result.status === 0) return;
  failures.push(`bun ${args.join(" ")}\n${result.stdout ?? ""}${result.stderr ?? result.error}`);
}

for (const file of changed.filter((name) => !EXEMPT.test(name))) {
  const lines = readFileSync(path.join(root, file), "utf8").replace(/\n$/, "").split("\n").length;
  if (lines > MAX_LINES) failures.push(`${file}: ${lines} lines (max ${MAX_LINES})`);
}

const packages = Map.groupBy(changed.filter((name) => !name.startsWith("_to_delete/")), packageDir);

for (const [dir, files] of packages) {
  const manifest = path.join(dir, "package.json");
  if (!existsSync(manifest) || !isInstalled(dir)) continue;
  if (JSON.parse(readFileSync(manifest, "utf8")).scripts?.typecheck) run(dir, ["run", "typecheck"]);
  const lintable = files.filter((name) => /\.[jt]sx?$/.test(name));
  if (lintable.length === 0) continue;
  run(dir, ["x", "eslint", ...lintable.map((name) => path.relative(dir, path.join(root, name)))]);
}

if (failures.length > 0) {
  console.error(failures.join("\n\n"));
  process.exit(2);
}
