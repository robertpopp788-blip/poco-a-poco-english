/* node test/life-fish.mjs [place] [W] [H] : one catch at the real pier, a picture of every part (shots/fish-<place>-*.png) */
import { island } from "./life-save.mjs";
const [place = "home", W = 390, H = 844] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await island({ width: +W, height: +H, side: place === "home" ? "en" : place }), p = b.page, shot = (n) => p.screenshot({ path: `shots/fish-${place}-${n}.png` });
p.on("console", (m) => /pier/.test(m.text()) && console.log(m.text(), m.args().length));
await p.evaluate((x) => app.go("home", { walk: true, place: x }), place); await p.waitForFunction((x) => app.world.state?.()?.ready && app.world.place === x, { timeout: 60000 }, place); await wait(1500);
const t0 = Date.now(); await b.go("fishing"); await p.waitForSelector(".li-fish.out", { timeout: 15000 }); console.log("3D after", Date.now() - t0, "ms"); await wait(900); await shot("1ready");
const line = (f) => p.evaluate(`(() => { const g = document.querySelector("#screen > :last-child").line; return (${f})(g); })()`), until = (f) => p.waitForFunction(`(${f})(document.querySelector("#screen > :last-child").line)`, { timeout: 15000, polling: 30 });
await p.keyboard.down("Space"); await until("(g) => g.phase === 'swing' && g.shadows.some((s) => Math.abs(s.x - g.swing) < 0.06)"); await shot("2swing"); await until("(g) => g.shadows.some((s) => Math.abs(s.x - g.swing) < 0.06)"); await p.keyboard.up("Space");
await wait(300); await shot("3fly"); await until("(g) => g.phase !== 'fly'"); await wait(500); await shot("4wait"); await until("(g) => g.phase === 'bite'"); await wait(250); await shot("5bite"); await p.keyboard.down("Space"); await wait(900); await shot("6play");
let down = true, seen = 0; for (let i = 0; i < 400; i++) { const [ph, run, ten] = await line("(g) => [g.phase, g.running, g.tension]"); if (ph !== "play") break; if (run && down && ten > 0.4) { await p.keyboard.up("Space"); down = false; if (!seen++) await shot("7run"); } else if (!run && !down) { await p.keyboard.down("Space"); down = true; } await wait(40); }
if (down) await p.keyboard.up("Space"); console.log(await line("(g) => g.phase"), await p.evaluate(() => JSON.stringify(app.world.state().stats))); await wait(600); await shot("8land"); await wait(1400); await shot("9card");
await p.evaluate(() => app.go("home", { walk: true })); await wait(1500); await shot("10after"); console.log(p.errors); await b.done();
