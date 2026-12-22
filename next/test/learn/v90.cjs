/* Loads the real v90 app in jsdom with its private functions exposed, so the ported rules can be compared with the original. */
"use strict";
const fs = require("fs"), path = require("path");
const DEV = process.env.POCO_DEV || "C:/Users/rober/.t3/projects/poco-a-poco/dev";
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(DEV, "node_modules", "jsdom")); } })();
const ROOT = path.join(__dirname, "..", "..", "..");
const NAMES = "normT lev checkTyped checkEs esAnswers esMatch wordsEs wordsOf alignWords record dueItems weakest buildQueue overload grammarMode cleanFull hintOf transItems lessonReward payCarrots firstPay lessonPay helpWords streak useSide ECO";
module.exports = function load(side, state) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime|chat)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state));
  scripts.forEach((f) => {
    let src = fs.readFileSync(path.join(ROOT, f), "utf8");
    if (f === "app.js") src = src.replace(/\}\)\(\);\s*$/, `window.__v90 = { ${NAMES.split(" ").join(", ")}, get S() { return S; }, P, get C() { return C; } };\n})();`);
    try { w.eval(src); } catch (e) { console.error(f, e.message); }
  });
  return { w, A: w.__v90 };
};
