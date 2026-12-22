/* My account, friends and chat, by hand (typing and tapping), through the real app.cloud and the fake server on this machine. */
import { browser, check, finish } from "./lib.mjs";
import { fakeCloud } from "./fake-cloud.mjs";
import { oldSave } from "./old-save.mjs";
const NOW = Date.now(), T = new Date(NOW).toISOString().slice(0, 10), OLD = "ana@example.com", NEW = "eva@example.com", LEO = "22222222-2222-4222-8222-222222222222";
const c = await fakeCloud({ users: { [OLD]: { password: "secret1" } } }), S = oldSave(T); S.eco.carrots = 5000; S.settings.name = "Ana"; c.set(OLD, S, S.savedAt);
const chat = [], friends = [], gifts = [{ id: 5, from_id: LEO, kind: "heart", item: null, note: "Hi!", created: new Date(NOW).toISOString() }], R = "/rest/v1/rpc/"; let mine = "";
Object.assign(c.more, {
  [R + "publish_island"]: () => "ABC234", [R + "list_friends"]: () => friends, [R + "chat_read"]: () => null,
  [R + "add_friend"]: (b) => (b.code === "LEQ222" ? (friends.push({ user_id: LEO, name: "Leo", sent_today: false }), [{ user_id: LEO, name: "Leo" }]) : { status: 404, message: "No such code" }),
  [R + "chat_unread"]: () => [{ sender: LEO, n: 1 }], [R + "send_gift"]: () => true,
  [R + "send_message"]: (b) => { const m = { id: chat.length + 2, sender: mine, receiver: b.to, body: b.body, created: new Date().toISOString(), read: false, reported: false }; chat.push(m); return [m]; },
  "/rest/v1/messages": () => [...chat].reverse(), "/rest/v1/gifts": (b, e, m) => (m === "PATCH" ? gifts.splice(0, 1) : gifts), "/rest/v1/chat_blocks": () => null
});
Object.assign(c.more, { "/auth/v1/recover": () => ({}), "/auth/v1/user": (b) => { c.users[OLD].password = b.password; return { id: "00000000-0000-4000-8000-000000000001", email: OLD }; } });
const sleep = (n) => new Promise((r) => setTimeout(r, n));
for (const width of [390, 1280]) {
  const N = (n) => `${n} (${width})`, { page, url, done } = await browser({ width, height: 800, keep: true });
  const until = (f, ...a) => page.waitForFunction(f, { timeout: 9000, polling: 50 }, ...a).then(() => true, () => false);
  const at = (n) => until((x) => app.current()?.name === x && !document.querySelector(".screen:nth-last-child(n+2).leaving"), n), says = (re) => until((s) => new RegExp(s, "i").test(document.querySelector("#screens, main, body").innerText + (document.querySelector(".toasts")?.innerText || "")), re);
  const tap = async (s) => { await page.waitForSelector(s, { timeout: 9000 }); await page.$eval(s, (x) => x.click()); };
  const press = async (label, scope = ".screen:last-child") => until((l, q) => { const b = [...document.querySelectorAll(q + " button")].find((x) => x.innerText.trim().startsWith(l) && !x.disabled); if (b) b.click(); return !!b; }, label, scope);
  const fill = async (s, v) => { await page.waitForSelector(s); await page.$eval(s, (x) => { x.value = ""; }); await page.type(s, v); };
  const start = async () => { await page.goto(url + "?cloud=" + c.url, { waitUntil: "load" }); await until(() => document.body.classList.contains("ready")); await page.mouse.click(3, 3); };
  await start();
  // Signing in from the title
  await tap("#sign-in"); check(N("the title leads to signing in"), await at("account")); await tap("#to-in").catch(() => {}); await page.waitForSelector("#password");
  await fill("#email", OLD); await fill("#password", "nope00"); await tap("#send"); check(N("a wrong password is said in plain words"), await says("Wrong email or password")); 
  await fill("#password", "secret1"); await tap("#send");
  check(N("signing in brings everything back"), await until(() => app.S?.eco?.carrots === 5000) && await until(() => ["home", "welcome"].includes(app.current()?.name))); 
  if (await page.evaluate(() => app.current().name === "welcome")) { await tap("#side-en"); }
  check(N("and lands on Today"), await at("home"), await page.evaluate(() => app.current().name)); await sleep(400);
  check(N("Today greets the player"), await says("Ana"));
  // Friends
  mine = await page.evaluate(() => app.cloud.user().id);
  check(N("a gift and a message are counted"), await until((n) => document.querySelector("[data-tab=me] .dot")?.textContent === String(n), 1 + gifts.length));
  await page.evaluate(() => app.go("friends")); check(N("my code is there"), await says("ABC234"));
  if (!friends.length) {
    await fill(".fr-add input", "zzz999"); await press("Add"); check(N("a code nobody has"), await says("Nobody has that code"));
    await fill(".fr-add input", "leq222"); await press("Add"); check(N("a friend is added"), await until(() => /Leo/.test(document.querySelector(".fr-one")?.innerText || "")));
    await press("Open"); check(N("a heart is opened"), await says("A heart for you") && !gifts.length);
  }
  await page.waitForSelector(".fr-one"); await press("Heart"); check(N("a heart is sent"), await says("Heart sent"));
  await press("1 new"); await at("chat"); await page.waitForSelector(".ch-form input"); const line = `Hello from ${width}`;
  await page.type(".ch-form input", line); await tap(".ch-form .btn"); check(N("a message goes out and stays"), await until((l) => [...document.querySelectorAll(".ch-m.mine p")].some((p) => p.textContent === l) && !/Sending/.test(document.querySelector(".ch-list").innerText), line) && chat.at(-1).body === line);
  // Signing out: unsent progress is asked about
  await page.evaluate(() => app.go("me", { tab: "account" })); check(N("the account shows its email and that it is saved"), await says(OLD) && await says("Saved to your account"));
  c.down = true; await page.mouse.click(3, 3); await page.evaluate(() => { app.pay("wb:c2:1", "first", 1); app.save(); }); await until(() => app.cloud.status === "waiting");
  await press("Sign out"); await page.waitForSelector("dialog"); await press("Sign out", "dialog"); check(N("offline: warns that the last progress would be lost"), await says("Sign out anyway"));
  await press("Stay", "dialog:last-of-type"); check(N("staying loses nothing"), await page.evaluate(() => !!app.S && !!app.cloud.user())); c.down = false;
  await page.evaluate(() => app.cloud.sync()); await until(() => !document.querySelector("dialog")); await press("Sign out"); await page.waitForSelector("dialog"); await press("Sign out", "dialog");
  check(N("signing out leads to the title"), await at("welcome") && await page.evaluate(() => app.S === null)); c.set(OLD, S, S.savedAt);
  // A new account keeps what was played without one
  const mail = width + NEW; await sleep(400); await tap("#side-en"); await fill("#name", "Eva"); await tap("#go-on"); await tap("#level-1"); await until(() => app.S && app.current().name !== "welcome"); await page.mouse.click(3, 3);
  await page.evaluate(() => { app.S.items["v1-0"] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0 }; app.save(); return app.reset("home"); }); await page.evaluate(() => app.go("me", { tab: "account" })); await page.waitForSelector("#email");
  if (await page.$("#to-up")) await tap("#to-up"); await fill("#email", mail); await fill("#password", "abc"); await tap("#send"); check(N("a short password is refused"), await says("at least 6 characters"));
  await fill("#password", "secret3"); await tap("#send"); check(N("a new account takes the progress along"), await until(() => app.cloud.status === "saved") && !!JSON.parse(c.row(mail)?.json || "{}").items?.["v1-0"] && await page.evaluate(() => app.S.settings.name === "Eva"));
  // The fake has no live socket
  const errors = page.errors.filter((e) => !/Failed to load resource|^WebSocket connection to 'ws:\/\/127/.test(e)); check(N("no errors"), !errors.length, errors); check(N("nothing left this machine"), !page.outside.length, page.outside);
  await done();
}
// The link in the "forgot your password" email
{
  const { page, url, done } = await browser({ width: 390, height: 844, keep: true }), until = (f, ...a) => page.waitForFunction(f, { timeout: 9000, polling: 50 }, ...a).then(() => true, () => false);
  await page.goto(`${url}?cloud=${c.url}#access_token=t:${OLD}&refresh_token=r:${OLD}&expires_in=3600&type=recovery`, { waitUntil: "load" });
  check("the email's link asks for a new password", await until(() => app.current()?.name === "password" && !!document.querySelector("#password")));
  await page.type("#password", "brandnew"); await page.click("#send");
  check("the new password is saved and brings everything back", await until(() => app.S?.eco?.carrots === 5000 && app.current().name !== "password") && c.users[OLD].password === "brandnew", await page.evaluate(() => [app.current().name, document.body.innerText.slice(0, 300)]));
  check("the key is gone from the address", !/access_token/.test(page.url())); await done();
}
await c.close(); finish();
