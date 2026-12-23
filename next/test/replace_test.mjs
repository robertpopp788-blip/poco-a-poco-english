/* Taking over another copy of the progress (state.js, replace) while another tab has just written: what that tab wrote is kept, never written over. In node, no browser. */
import { load, check, finish, dayNow } from "./lib.mjs"; import { oldSave } from "./old-save.mjs";
const KEY = "pocoapoco.v1", OTHERS = "pocoapoco.others", ME = "00000000-0000-4000-8000-000000000001", T = dayNow();
const save = (name, at) => { const S = oldSave(T); S.settings.name = name; S.savedAt = at; return S; }, text = (name, at) => JSON.stringify(save(name, at));
const { mods: [St], storage } = await load(["src/core/state.js"], { preview: false, storage: { [KEY]: text("Here", 1000), "pocoapoco.side": "en", "pocoapoco.owner": ME, "pocoapoco.before-next": "1" } });
const kept = () => JSON.parse(storage.getItem(OTHERS) || "[]").map((x) => ({ why: x.why, owner: x.owner, name: JSON.parse(x.json).settings.name })), disk = () => JSON.parse(storage.getItem(KEY))?.settings.name;
const start = (name = "Here") => { storage.removeItem(OTHERS); storage.setItem(KEY, text(name, 1000)); storage.removeItem("pocoapoco.own"); St.load(); };

start(); St.replace(save("Account", 2000), { keep: true }); check("nobody else wrote: the other copy is in", disk() === "Account" && St.state.S.settings.name === "Account"); check("and nothing is kept for no reason", !kept().length, kept());
St.replace(save("Again", 3000), { keep: true }); check("nor after what this page wrote itself", disk() === "Again" && !kept().length, kept());
start(); storage.setItem(KEY, text("Other tab", 1500)); St.replace(save("Account", 2000), { keep: true });
check("another tab wrote a moment ago: the other copy is in", disk() === "Account"); check("and what that tab wrote is kept, for its owner", kept().length === 1 && kept()[0].name === "Other tab" && kept()[0].why === "tab" && kept()[0].owner === ME, kept());
start(); storage.setItem(KEY, text("Other tab", 1500)); St.replace(null); check("signing out: this device is empty", storage.getItem(KEY) === null && St.state.S === null); check("and what that tab wrote is kept", kept().length === 1 && kept()[0].name === "Other tab" && kept()[0].owner === ME, kept());
start(); storage.removeItem(KEY); St.replace(save("Account", 2000), { keep: true }); check("the other tab emptied it: nothing to keep", disk() === "Account" && !kept().length, kept());
finish();
