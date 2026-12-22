/* Every account's progress, for the overseer only, read-only. The server decides who that is; anyone else gets an empty list. */
import app from "../core/app.js";
import { geoDays, streak } from "../core/state.js";
import { el, Button, Chip } from "../ui/index.js";

const ago = (x) => { if (!x) return "never"; const m = Math.round((Date.now() - new Date(x)) / 60000); return m < 2 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const some = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const size = (o) => Object.keys(o || {}).length;
const strip = (days) => el("div.ov-strip", { "aria-hidden": "true" }, Array.from({ length: 14 }, (_, i) => app.addDays(app.today(), i - 13)).map((d) => el("i", { class: (days || {})[d] ? "on" : "", title: d })));
/* What a saved copy says, one line a side. */
export function summary(x) {
  if (!x) return [];
  const words = (pre) => Object.entries(x.items || {}).filter(([k, v]) => k.startsWith(pre) && v.box >= 2).length, out = [];
  for (const [name, d, pre] of [["English", x, "v"], ["Spanish", x.es, "ev"]]) if (d && size(d.days)) out.push({ name, days: d.days, text: `${streak(d.days)} in a row, ${some(size(d.days), "day")}, ${some(words(pre), "word")} known` });
  const n = [x.flags?.bests, x.caps?.bests, x.capsEu?.bests, x.capsAf?.bests, x.pres?.best].reduce((a, b) => a + size(b), 0), geo = geoDays(x);
  if (n || size(geo)) out.push({ name: "Geography", days: geo, text: `${streak(geo)} in a row, ${some(size(geo), "day")}, ${some(n, "saved score")}` });
  if (x.eco) out.push({ name: "Island", text: `${some(x.eco.carrots || 0, "carrot")}, ${x.eco.total || 0} earned in all, ${some((x.eco.placed || []).length, "thing")} placed` });
  return out;
}
export async function overseer(box, { ctx }) {
  let rows = null;
  try { rows = await (await app.cloud.api()).admin.list(); } catch (e) { /* offline */ }
  if (ctx.signal.aborted) return;
  if (!rows?.length) return void box.append(el("p", rows ? "Nothing to show. Only the overseer's account can see this." : "Couldn't load. Check the connection."), el("div.acts", Button("Try again", () => ctx.redraw(), { kind: "soft", icon: "refresh" })));
  box.append(el("div.acts", Chip(`${rows.length} ${rows.length === 1 ? "account" : "accounts"}`), Button("Refresh", () => ctx.redraw(), { kind: "soft", small: true, icon: "refresh" })), ...rows.map((r) => {
    let x = null; try { x = JSON.parse(r.progress || "null"); } catch (e) { /* not a save */ }
    const s = summary(x), name = x?.settings?.name;
    return el("article.ov", el("div", el("h3", name || r.email || "?"), name && el("p.small.dim", r.email), el("p.small.dim", `Active ${ago(r.updated || r.last_sign_in)}. Joined ${r.created ? new Date(r.created).toLocaleDateString() : "?"}${r.island_code ? `. Code ${r.island_code}` : ""}`)),
      ...(s.length ? s.map((l) => el("div", el("b", l.name + " "), el("span.small", l.text), l.days && strip(l.days))) : [el("p.small.dim", "No progress saved yet.")]));
  }));
}
