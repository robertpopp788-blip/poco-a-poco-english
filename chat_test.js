/* Chat message rules (chat.js POCO_CHAT_RULES): what may be sent and what is accepted from the server or the
   live topic. The server (setup_chat.sql) applies the same rules; this checks the app's copy.
   Run: node chat_test.js   (no packages needed; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };

const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "chat.js"), "utf8"), { window, console }, { filename: "chat.js" });
const R = window.POCO_CHAT_RULES;
ok(R && typeof R.clean === "function", "chat.js loads on its own and gives the rules");
ok(!window.POCO_CHAT, "without the app it stops after the rules");

const c = R.clean;
ok(c("  hello   there \n ").text === "hello there" && c("hi").ok, "trims and folds spaces and new lines into one space");
for (const bad of ["", "   ", "\n\t", null, undefined, 42, {}, "‎‮"]) {
  const r = c(bad);
  ok(!r.ok && r.why === "empty", "refused as empty: " + JSON.stringify(bad));
}
ok(c("a".repeat(280)).ok, "280 characters are fine");
ok(!c("a".repeat(281)).ok && c("a".repeat(281)).why === "long", "281 characters are too long");
ok(c("  " + "a".repeat(280) + "   ").ok, "spaces around do not count");
ok(c("\u{1F600}".repeat(280)).ok && !c("\u{1F600}".repeat(281)).ok, "an emoji counts as one character (as on the server)");
ok(R.size("\u{1F600}a") === 2, "size counts characters, not UTF-16 units");
ok(c("ab\u0000c\u0007d\u001be\u007f").text === "abcde", "control characters are removed");
ok(c("evil‮txt.exe").text === "eviltxt.exe" && c("a⁦b⁩c‏d").text === "abcd", "direction-flipping characters are removed");
ok(c("hola, ¿qué tal? ñ é").text === "hola, ¿qué tal? ñ é", "accents and Spanish punctuation are kept");
ok(c("<b>hi</b> & <script>x</script>").text === "<b>hi</b> & <script>x</script>", "text is kept as typed (it is shown as text, never as HTML)");

ok(R.esc(`<img src=x onerror="a('b')">&`) === "&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;", "esc makes HTML harmless");
ok(R.esc(5) === "5", "esc takes any value");

const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222";
const msg = (o) => Object.assign({ id: 7, sender: B, receiver: A, body: "  hi  there ", created: "2026-12-19T10:00:00Z" }, o);
const m = R.incoming(msg(), A);
ok(m && m.id === 7 && m.body === "hi there" && m.mine === false && m.at === Date.parse("2026-12-19T10:00:00Z"), "a good message is read and cleaned");
ok(R.incoming(msg({ sender: A, receiver: B }), A).mine === true, "my own message is marked mine");
ok(R.incoming(msg({ read: 1, reported: "yes" }), A).read === true, "read and reported become true or false");
for (const [why, bad] of [
  ["no message", null], ["not an object", "hi"], ["bad sender", msg({ sender: "x" })], ["bad receiver", msg({ receiver: "<b>" })],
  ["empty body", msg({ body: "  " })], ["no body", msg({ body: undefined })], ["long body", msg({ body: "a".repeat(281) })],
  ["body not text", msg({ body: { toString: () => "hi" } })], ["bad id", msg({ id: "abc" })], ["zero id", msg({ id: 0 })],
  ["negative id", msg({ id: -3 })], ["fraction id", msg({ id: 1.5 })]
]) ok(R.incoming(bad, A) === null, "refused: " + why);
ok(Math.abs(R.incoming(msg({ created: "nonsense" }), A).at - Date.now()) < 5000, "a bad date becomes now");

const now = Date.parse("2026-12-19T15:00:00");
ok(!/\d{4}/.test(R.clock(Date.parse("2026-12-19T09:05:00"), now)) && /5/.test(R.clock(Date.parse("2026-12-19T09:05:00"), now)), "today shows only the time");
ok(R.clock(Date.parse("2026-12-17T09:05:00"), now).length > R.clock(Date.parse("2026-12-19T09:05:00"), now).length, "an older day also shows the date");

// The server strips the same characters: compare the class in setup_chat.sql with the one in chat.js.
const sql = fs.readFileSync(path.join(__dirname, "setup_chat.sql"), "utf8");
const set = (src) => {
  const out = new Set();
  for (let i = 1; i < 0x2100; i++) { try { if (new RegExp(src, "u").test(String.fromCodePoint(i))) out.add(i); } catch (e) { return null; } }
  return out;
};
const sqlClass = (sql.match(/'(\[\\u0001[^']*\])'/) || [])[1];
const jsSrc = fs.readFileSync(path.join(__dirname, "chat.js"), "utf8");
const jsClass = (jsSrc.match(/const STRIP = \/(\[[^/]*\])\/g/) || [])[1];
const S = sqlClass && set(sqlClass), J = jsClass && set(jsClass);
ok(S && J && S.size === J.size && [...S].every((x) => J.has(x)), "the app strips the same characters as the server (" + (S ? S.size : "?") + ")");

console.log(fails ? `CHAT RULES: ${fails} FAILED (${passes} ok)` : `CHAT RULES OK (${passes})`);
process.exit(fails ? 1 : 0);
