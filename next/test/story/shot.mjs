/* The real game with an old save, for looking at the people in it. Pictures go to next/shots/.
   node next/test/story/shot.mjs out.png "side=en&time=10:00&me=girl" 390x844 "js run in the page (await is fine)" ...   four at a time; NOBUILD=1 keeps the last build */
import { execFileSync } from "node:child_process"; import { mkdir } from "node:fs/promises"; import path from "node:path"; import { pathToFileURL } from "node:url";
import { NEXT } from "../../build.mjs"; import { browser, clock } from "../lib.mjs"; import { oldSave } from "../old-save.mjs";
export function save(change, day) {
  const S = oldSave(day || new Date().toLocaleDateString("sv")); S.eco.inv.strawberry = 3; S.eco.inv.dish_berry_jam = 1; S.eco.inv.marigold = 2; S.eco.inv.dish_flan = 1; S.eco.wear = { player: { hat: "sunhat" }, pet: { neck: "scarf_sky" } }; change?.(S); return S;
}
/* day=2026-12-22: the page believes it is that day. Who is out on an island differs from day to day. */
export async function open(q, wh = "390x844", S) {
  const p = new URLSearchParams(q), day = p.get("day"); S ||= save(null, day); const [width, height] = wh.split("x").map(Number);
  const b = await browser({ width, height, keep: true, storage: { "pocoapoco.next.v1": S, "pocoapoco.next.side": p.get("side") || "en", "pocoapoco.next.me": p.get("me") || "girl", "pocoapoco.next.copied": "1" } });
  if (day) await clock(b.page, day + "T11:00");
  await b.page.goto(`${b.url}?time=${p.get("time") || "11:00"}${["friends", "date"].map((k) => (p.get(k) ? `&${k}=${p.get(k)}` : "")).join("")}`, { waitUntil: "load" });
  await b.page.waitForFunction(() => window.app?.S && document.body.dataset.screen === "home", { timeout: 20000 });
  await b.page.evaluate(async (walk) => { if (walk) await app.go("home", { walk: true }); }, p.get("today") === null);
  return b;
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  if (!process.env.NOBUILD) console.log(execFileSync(process.execPath, [path.join(NEXT, "build.mjs")], { encoding: "utf8" }).trim());
  await mkdir(path.join(NEXT, "shots"), { recursive: true }); const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i += 4) {
    const b = await open(a[i + 1], a[i + 2]); await new Promise((r) => setTimeout(r, 5000));
    if (a[i + 3]) { const r = await b.page.evaluate(`(async () => { ${a[i + 3]} })()`); if (r !== undefined) console.log(JSON.stringify(r)); await new Promise((r) => setTimeout(r, 1200)); }
    await b.page.screenshot({ path: path.join(NEXT, "shots", a[i]) }); console.log(a[i], [...b.page.errors, ...b.page.outside].join("\n").slice(0, 2500)); await b.done();
  }
}
