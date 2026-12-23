/* The only way anything of the remake gets onto `main`, which is what people play. Run it from the branch `source`; SWITCH.md tells the day.
     node next/release.mjs              makes the release and says what would go out. Nothing is published
     node next/release.mjs --push       the same, and publishes it
   The tests run once for each commit of `source`. Run the first line the day before: on the day the second one takes a few minutes.
     node next/release.mjs back [--push]   the old game (v90) again
   It never touches a folder: the new state of `main` is put together inside git, on top of what is on GitHub at that moment, and pushed without force.
   - `fixes.js` belongs to the daily review, which edits it on `main`. A release takes the newest one from there, never the copy beside it here.
   - It refuses, before the tests and again right before the push: when something here isn't committed or isn't on GitHub; when somebody else changed `main`
     (anything but fixes.js); when GitHub wouldn't take it; and when `main` moves in between. And when a test fails. Then run it again: the tests that passed
     count for this exact commit of `source`.
   - The message of each commit on `main` says its number, the source it was made from, and where the last v90 stands: "back" needs that. */
import { execFileSync, spawnSync } from "node:child_process"; import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path"; import vm from "node:vm"; import { tmpdir } from "node:os"; import { pathToFileURL } from "node:url";
import { NEXT } from "./build.mjs"; import { release } from "./switch.mjs";

const ROOT = path.dirname(NEXT), MADE = ["next/dist/", "next/sw.js", "next/index.html"]; // what a build writes, also in `source`
const raw = (args, o = {}) => execFileSync("git", args, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "pipe"], ...o }), git = (...a) => String(raw(a)).trim();
const names = (a, b, ...only) => git("-c", "core.quotepath=off", "diff", "--name-only", "--no-renames", a, b, "--", ...only).split("\n").filter(Boolean), stop = (m) => { throw Object.assign(new Error(m), { refused: true }); };
const AUTHOR = ["-c", "user.name=Poco", "-c", "user.email=poco@users.noreply.github.com"];

/* What is live, from GitHub: the newest commit of ours on `main` and what came after it. number: the highest one a phone may have seen */
function live() {
  raw(["fetch", "--quiet", "origin", "+refs/heads/main:refs/remotes/origin/main"]); const at = git("rev-parse", "origin/main");
  const last = git("log", "--first-parent", "-1", "-E", "--grep=^Release [0-9]+ (of|back)", "--format=%H", at), text = last && git("show", "-s", "--format=%B", last), m = text?.match(/^Release (\d+) (of|back)/m);
  const sw = String(raw(["show", at + ":sw.js"])).match(/pocoapoco-v(\d+)/), number = Math.max(+m?.[1] || 0, +sw?.[1] || 0); if (!number) stop("The number of what is live can't be read from sw.js on main.");
  return { at, number, remake: m?.[2] === "of", ours: last || null, v90: m?.[2] === "of" ? text.match(/^Last-v90: ([0-9a-f]{40})$/m)?.[1] : at, fixes: String(raw(["show", at + ":fixes.js"])) };
}
function readable(text) { const w = {}; try { vm.runInNewContext(text, { window: w }); } catch (e) { stop("fixes.js on main can't be read: " + e.message); } if (!w.POCO_FIXES) stop("fixes.js on main has no POCO_FIXES in it."); }
/* A tree put together in an index of its own: no folder and no branch here changes. */
function tree(make) {
  const box = mkdtempSync(path.join(tmpdir(), "poco-index-")), env = { ...process.env, GIT_DIR: git("rev-parse", "--absolute-git-dir"), GIT_INDEX_FILE: path.join(box, "index") }, run = (args, o) => String(raw(args, { env, ...o })).trim();
  try { make(run); return run(["write-tree"]); } finally { rmSync(box, { recursive: true, force: true }); }
}
const put = (run, f, text) => run(["update-index", "--add", "--cacheinfo", `100644,${run(["hash-object", "-w", "--stdin"], { input: text })},${f}`]); // byte for byte
const commit = (t, parent, message) => String(raw([...AUTHOR, "commit-tree", t, "-p", parent, "-F", "-"], { input: message })).trim();
const moved = (e) => /rejected|fetch first|non-fast-forward/.test(String(e.stderr));
function out(c, base, push) {
  if (!push) return false;
  try { raw(["push", "origin", `${c}:refs/heads/main`]); } catch (e) { stop(moved(e) ? WAITED : "GitHub didn't take it, nothing was published: " + String(e.stderr).trim()); }
  return true;
}

const all = () => spawnSync(process.execPath, [path.join(NEXT, "build.mjs")], { stdio: "inherit" }).status === 0 && spawnSync(process.execPath, [path.join(NEXT, "test/run.mjs")], { stdio: "inherit" }).status === 0;
const WAITED = "main moved in the meantime. Nothing was published. Run it again.";
/* Everything that can refuse a release, without changing anything: this folder, `source` and `main` on GitHub. */
function look() {
  const dirty = git("status", "--porcelain", "--untracked-files=all").split("\n").filter((l) => l && !MADE.some((f) => l.slice(l.startsWith("??") ? 3 : 2).trim().startsWith(f)));
  if (dirty.length) stop("Commit this first:\n" + dirty.slice(0, 10).join("\n"));
  raw(["fetch", "--quiet", "origin", "+refs/heads/source:refs/remotes/origin/source"]); const head = git("rev-parse", "HEAD");
  if (head !== git("rev-parse", "origin/source")) stop("This isn't what `source` holds on GitHub. Push (or pull) it first: what is live must always be there to build from.");
  const now = live(); readable(now.fixes);
  /* What somebody changed on main since our last commit there. Before the first release: since `source` left it, for what is only in `source` is no change on main.
     There only the review writes (and v90's number goes up). Anything else must be in `source` too, or a release would undo it. */
  const same = (f) => names(head, now.at, f).length === 0, mayMove = now.remake ? ["fixes.js"] : ["fixes.js", "sw.js"];
  const strange = names(now.ours || git("merge-base", head, now.at), now.at).filter((f) => !mayMove.includes(f) && (now.ours || !f.startsWith("next/")) && !same(f));
  if (strange.length) stop("These are different on main, and a release would undo it. Bring them into `source` first:\n" + strange.slice(0, 20).join("\n"));
  return { head, now };
}
/* Builds the release and makes its commit, inside git only. */
async function make({ head, now }) {
  const box = mkdtempSync(path.join(tmpdir(), "poco-release-")), number = now.number + 1;
  try {
    const made = await release(box, String(number), now.fixes), t = tree((run) => { run(["--work-tree=" + box, "add", "-A", "-f", "."], { cwd: box }); put(run, "fixes.js", raw(["show", now.at + ":fixes.js"])); });
    const c = commit(t, now.at, `Release ${number} of ${head.slice(0, 7)}\n\nSource: ${head}\nLast-v90: ${now.v90}\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>\n`);
    try { raw(["push", "--dry-run", "origin", `${c}:refs/heads/main`]); } catch (e) { stop(moved(e) ? WAITED : "GitHub wouldn't take it: " + String(e.stderr).trim()); } // only asks
    return { c, number, files: names(now.at, c).length, made };
  } finally { rmSync(box, { recursive: true, force: true }); }
}
const again = (was) => { const l = look(); if (l.head !== was.head) stop("Another commit is checked out here than the one that was tested. Nothing was published. Run it again."); return l; };
/* tests: gives true when they all pass. They take an hour and a half, so everything that can refuse is asked before them, and once more afterwards.
   between, last: for release_test.mjs, called before the last look and in the moment before the push */
export async function publish({ push = false, tests = all, between = () => {}, last = () => {}, say = console.log } = {}) {
  let l = look(); const known = path.resolve(ROOT, git("rev-parse", "--git-path", "poco-tests-passed")); // for this exact commit
  if (existsSync(known) && readFileSync(known, "utf8") === l.head) say("The tests passed for this commit before.");
  else { await make(l); say("Nothing stands in the way of a release. Now the tests."); if (!await tests()) stop("A test fails. Nothing was published."); if (git("rev-parse", "HEAD") === l.head) writeFileSync(known, l.head); l = again(l); }
  const { now } = l, r = await make(l); await between(); if (again(l).now.at !== now.at) stop(WAITED); await last(); const sent = out(r.c, now.at, push);
  say(`${sent ? "Published" : "Ready, not published"}: release ${r.number}, commit ${r.c}, on top of ${now.at.slice(0, 7)}. ${r.files} files change, ${r.made.files} belong to the game (${r.made.version}).${sent ? "" : ` To look at it: git show --stat ${r.c}`}`); return { commit: r.c, number: r.number, sent, base: now.at };
}
/* v90 again: its own files as they last were, with a number above everything a phone has seen, the newest fixes.js, and /next/ as the release left it (it
   ends the preview). The remake's files stay beside them: a page that is still open on it goes on. */
export async function back({ push = false, between = () => {}, say = console.log } = {}) {
  const now = live(); if (!now.remake) stop("What is live is already the old game."); if (!now.v90) stop("The last release doesn't say where v90 stands."); readable(now.fixes);
  const number = now.number + 1, sw = String(raw(["show", now.v90 + ":sw.js"])), next = sw.replace(/pocoapoco-v\d+/, "pocoapoco-v" + number); if (next === sw) stop("The number in v90's sw.js wasn't found.");
  const was = String(raw(["-c", "core.quotepath=off", "ls-tree", "-r", now.v90])).split("\n").map((l) => l.match(/^(\d+) blob (\w+)\t(.+)$/)).filter((m) => m && !m[3].startsWith("next/") && !["fixes.js", "sw.js"].includes(m[3]));
  const t = tree((run) => { run(["read-tree", now.at]); run(["update-index", "--add", "--index-info"], { input: was.map((m) => `${m[1]} ${m[2]}\t${m[3]}\n`).join("") }); put(run, "sw.js", next); });
  const c = commit(t, now.at, `Release ${number} back to the old game\n\nLast-v90: ${now.v90}\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>\n`); await between(); if (live().at !== now.at) stop(WAITED); const sent = out(c, now.at, push);
  say(`${sent ? "Published" : "Ready, not published"}: the old game again, number ${number}, commit ${c}, on top of ${now.at.slice(0, 7)}.${sent ? "" : ` To look at it: git show --stat ${c}`}`); return { commit: c, number, sent, base: now.at };
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const a = process.argv.slice(2), push = a.includes("--push"), rest = a.filter((x) => x !== "--push");
  if (rest.length && rest[0] !== "back") { console.log("node next/release.mjs [--push]     node next/release.mjs back [--push]"); process.exit(1); }
  try { await (rest[0] === "back" ? back : publish)({ push }); } catch (e) { console.error(e.refused ? e.message : e); process.exit(1); }
}
