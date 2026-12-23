/* Puts the whole site after the switch into a folder of its own:   node next/switch.mjs <empty folder> <version>
   To look at. What goes out is made by release.mjs, which uses this.
   Nothing in the repo changes and nothing is published. SWITCH.md says what to do with it, and test/switch_test.mjs plays it through.
     /            the remake as the finished game: index.html, manifest.json, sw.js, dist/, models/, draco/, fonts/, and next/art beside the old art/
     /next/       a page and a worker that end the preview (switch/)
     the rest     v90's files at their old addresses: the remake needs its drawings and voices, and a v90 page that is still open needs all of it */
import * as esbuild from "esbuild";
import { cp, mkdir, readdir, readFile, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { NEXT, site, finish } from "./build.mjs";

const ROOT = path.dirname(NEXT);
/* fixes: the text of the newest fixes.js, when the one in this folder may be older (release.mjs) */
export async function release(to, version = "test", fixes = null) {
  to = path.resolve(to); await mkdir(to, { recursive: true });
  if ((await readdir(to)).length) throw new Error("not empty: " + to);
  // v90, as git has it: its page, worker and manifest are the three files that are replaced
  const old = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter((f) => f && !f.startsWith("next/") && !["index.html", "manifest.json", "sw.js"].includes(f));
  for (const f of old) await cp(path.join(ROOT, f), path.join(to, f));
  if (fixes !== null) await writeFile(path.join(to, "fixes.js"), fixes);
  for (const d of ["models", "draco", "fonts", "art"]) for (const f of await readdir(path.join(NEXT, d), { recursive: true })) {
    const from = path.join(NEXT, d, f); if (!(await stat(from)).isFile()) continue;
    if (old.includes(`${d}/${f}`.replace(/\\/g, "/"))) throw new Error(`two files with one name: ${d}/${f}`);
    await cp(from, path.join(to, d, f));
  }
  await cp(path.join(NEXT, "switch"), path.join(to, "next"), { recursive: true });
  // The page: icons beside it, open to search engines, the real save's side. The manifest keeps v90's start_url and scope and has no id, so an icon
  // already on a home screen stays the same app
  const swap = (s, list) => { s = s.replace(/\r\n/g, "\n"); /* git on Windows may write the files that way */ for (const [a, b] of list) { if (!s.includes(a)) throw new Error("not found: " + a); s = s.replaceAll(a, b); } return s; };
  await writeFile(path.join(to, "index.html"), swap(await readFile(path.join(NEXT, "index.html"), "utf8"), [["../icon-", "icon-"], ['localStorage.getItem("pocoapoco.next.side") || ', ""], ['  <meta name="robots" content="noindex"><!-- the preview; take this out at the switch -->\n', ""]]));
  const now = JSON.parse(await readFile(path.join(NEXT, "manifest.json"), "utf8")), was = JSON.parse(await readFile(path.join(ROOT, "manifest.json"), "utf8")), { id, ...rest } = now; void id;
  await writeFile(path.join(to, "manifest.json"), JSON.stringify({ ...rest, name: "Poco a Poco", short_name: was.short_name, start_url: was.start_url, scope: was.scope, icons: was.icons }, null, 2) + "\n");
  const r = await esbuild.build(site({ live: version, outdir: path.join(to, "dist") }));
  return { ...(await finish(r.metafile, to)), old: old.length };
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  if (!process.argv[2]) { console.log("node next/switch.mjs <empty folder> <version>"); process.exit(1); }
  const x = await release(process.argv[2], process.argv[3]);
  console.log(`The site after the switch is in ${path.resolve(process.argv[2])}: version ${x.version}, first screen ${Math.round(x.first / 1024)} KB, ${x.old} files of the old game kept. Nothing was published.`);
}
