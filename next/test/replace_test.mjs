/* Taking over another copy of the progress (state.js, replace) while another tab has just written: what that tab wrote is kept, never written over. In node, no browser. */
import { load, check, finish, dayNow } from "./lib.mjs"; import { oldSave } from "./old-save.mjs";
const KEY = "pocoapoco.v1", OTHERS = "pocoapoco.others", ME = "00000000-0000-4000-8000-000000000001", T = dayNow();
const save = (name, at) => { const S = oldSave(T); S.settings.name = name; S.savedAt = at; return S; }, text = (name, at) => JSON.stringify(save(name, at));
const { mods: [St, C], storage } = await load(["src/core/state.js", "src/core/copies.js", "src/core/tabs.js"], { preview: false, globals: { addEventListener() {} }, storage: { [KEY]: text("Here", 1000), "pocoapoco.side": "en", "pocoapoco.owner": ME, "pocoapoco.before-next": "1" } });
const kept = () => JSON.parse(storage.getItem(OTHERS) || "[]").map((x) => ({ why: x.why, owner: x.owner, name: JSON.parse(x.json).settings.name })), disk = () => JSON.parse(storage.getItem(KEY))?.settings.name;
const start = (name = "Here") => { storage.removeItem(OTHERS); storage.setItem(KEY, text(name, 1000)); storage.removeItem("pocoapoco.own"); St.load(); };

start(); St.replace(save("Account", 2000), { keep: true }); check("nobody else wrote: the other copy is in", disk() === "Account" && St.state.S.settings.name === "Account"); check("and nothing is kept for no reason", !kept().length, kept());
St.replace(save("Again", 3000), { keep: true }); check("nor after what this page wrote itself", disk() === "Again" && !kept().length, kept());
start(); storage.setItem(KEY, text("Other tab", 1500)); St.replace(save("Account", 2000), { keep: true });
check("another tab wrote a moment ago: the other copy is in", disk() === "Account"); check("and what that tab wrote is kept, for its owner", kept().length === 1 && kept()[0].name === "Other tab" && kept()[0].why === "tab" && kept()[0].owner === ME, kept());
start(); storage.setItem(KEY, text("Other tab", 1500)); St.replace(null); check("signing out: this device is empty", storage.getItem(KEY) === null && St.state.S === null); check("and what that tab wrote is kept", kept().length === 1 && kept()[0].name === "Other tab" && kept()[0].owner === ME, kept());
start(); storage.removeItem(KEY); St.replace(save("Account", 2000), { keep: true }); check("the other tab emptied it: nothing to keep", disk() === "Account" && !kept().length, kept());
/* Two pages met: the same word counted in both, and one of them started over */
const own = (S, at) => { S.savedAt = at; (S.next ||= {}).by = at; return S; }, first = own(save("Here", 1000), 1000), W = Object.keys(first.items)[0]; let was = first.items[W].seen;
const meet = (mine, theirs) => { storage.removeItem(OTHERS); storage.removeItem("pocoapoco.own"); storage.setItem(KEY, JSON.stringify(first)); St.load(); mine(St.state.S); const S = JSON.parse(JSON.stringify(first)); theirs(S); own(S, 5000); storage.setItem(KEY, JSON.stringify(S)); St.save(); St.flush(); return JSON.parse(storage.getItem(KEY)); };
const more = (n) => (S) => { S.items[W].seen += n; S.items[W].right += n; S.items[W].last = T; }; check("one word seen in two tabs at once: the higher count, not both added", meet(more(1), more(2)).items[W].seen === was + 2, was);
let r = meet(more(1), (S) => { S.next.epoch = 9; S.items = {}; S.settings.name = "Over"; }); check("started over in the other tab: nothing old comes back in", r.settings.name === "Over" && !Object.keys(r.items).length, r.settings.name); check("and what was here is kept", kept().some((x) => x.name === "Here"), kept());
r = meet((S) => { S.next.epoch = 9; S.items = {}; S.settings.name = "Over"; }, more(1)); check("started over here: the same", r.settings.name === "Over" && !Object.keys(r.items).length && r.savedAt > 5000, [r.settings.name, r.savedAt]); check("and the other tab's is kept", kept().some((x) => x.name === "Here"), kept());
start(); storage.setItem(KEY, JSON.stringify(own((() => { const S = save("Here", 1500); S.items["v1-77"] = { box: 1 }; return S; })(), 1500))); St.flush(); check("nothing to say, but another tab's text lies there: it is taken over first", !!St.state.S.items["v1-77"]);

/* Two people, the copies of two pages at once: each has room for their own */
storage.removeItem(OTHERS); const YOU = ME.replace(/1$/, "2"); C.keep("tab", save("Mine 1", 1), ME); C.keep("tab", save("Mine 2", 2), ME); for (let i = 1; i < 5; i++) C.keep("tab", save("Yours " + i, i), YOU);
const of = (id) => C.list(id).map((x) => JSON.parse(x.json).settings.name).join(); check("one person's copies don't push out the other's", of(ME) === "Mine 2,Mine 1", of(ME)); check("of one's own the last two stay", of(YOU) === "Yours 4,Yours 3", of(YOU));
finish();
