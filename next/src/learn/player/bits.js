/* Pieces several games use: a sentence in words with its gap, the tip, a sound row, letter by letter differences. */
import { t } from "../../core/i18n.js";
import { h, esc, words } from "./dom.js";

/** The hint in brackets at the end of a sentence comes off: "I ___ late. (be)" -> { text, hint: "be" } */
export const unhint = (s) => { const m = String(s).match(/^(.*?)\s*\(([^)]*)\)\s*$/); return m ? { text: m[1], hint: m[2] } : { text: String(s), hint: "" }; };

/** A sentence as words you can light up, with a gap where ___ is. -> { el, gap, words, hint, full(text) } */
export function sentence(s, { gap, lang, tag = "p" } = {}) {
  const { text, hint } = unhint(s), el = h(tag + ".pl-sentence", { lang }), out = [];
  let slot = null;
  text.split(/(\s+)/).forEach((w) => {
    if (!w.trim()) { el.append(" "); return; }
    const i = w.indexOf("___");
    if (i < 0) { const e = h("span.pl-w", { text: w }); out.push(e); el.append(e); return; }
    slot = gap || h("span.pl-gap", { html: "&nbsp;" });
    const box = h("span.pl-gw", {}, w.slice(0, i), slot, w.slice(i + 3)); out.push(box); el.append(box); // punctuation stays with its gap
  });
  const n = [...text].length; el.dataset.len = n > 90 ? "xl" : n > 58 ? "l" : n > 32 ? "m" : "s";
  return { el, gap: slot, words: out, hint };
}
/** The verb or clue to use, under the sentence. */
export const clue = (hint) => (hint ? h("p.pl-clue", {}, /^[\p{L}]+$/u.test(hint) ? h("span", { text: "use" }) : null, h("b", { text: hint })) : null);

/** The rule behind a question, short: { title, text, help }. The examples ("go → went") stand out. */
export function tipHtml(tip, { title = true } = {}) {
  if (!tip) return "";
  const mark = (s) => esc(s).replace(/(^|[\s(])-(?=\p{L})/gu, "$1-\u2060").replace(/([\p{L}'’-]+(?: [\p{L}'’-]+)?) → ([\p{L}'’-]+(?: [\p{L}'’-]+)?)/gu, "<em>$1 → $2</em>").replace(/“([^”]+)”/g, "<em>$1</em>");
  return `${title && tip.title ? `<b class="pl-tt">${esc(tip.title)}</b>` : ""}<p>${mark(tip.text || "")}</p>${tip.help ? `<p class="pl-help" lang="es">${esc(tip.help)}</p>` : ""}`;
}
/** "Use am / is / are. I am · you are." -> its sentences ("a.m." and "v.gr." stay whole). */
export const phrases = (s) => (String(s || "").match(/[^.!?]+(?:\.(?=\w)[^.!?]+)*[.!?]+[)”"]*|[^.!?]+$/g) || []).map((x) => x.trim()).filter(Boolean);
/** After a miss: at most two sentences of the rule, the ones about these words first. The rest opens with "More". */
export function whyHtml(tip, about = []) {
  if (!tip) return "";
  const cut = (text) => {
    const all = phrases(text); if (String(text || "").length <= 130 || all.length < 2) return [text || "", ""];
    const words = about.map((w) => String(w || "").trim().toLowerCase()).filter(Boolean), has = (s) => words.some((w) => (" " + s.toLowerCase().replace(/[^\p{L}'’]+/gu, " ") + " ").includes(" " + w + " "));
    const rank = all.map((s, i) => [has(s) ? 0 : 1, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[1]);
    let n = 0, len = 0; const keep = new Set(); for (const i of rank) { if (n && (n > 1 || len + all[i].length > 150)) break; keep.add(i); n++; len += all[i].length; }
    return [all.filter((_, i) => keep.has(i)).join(" "), all.filter((_, i) => !keep.has(i)).join(" ")];
  };
  const [a, b] = cut(tip.text), [c, d] = cut(tip.help);
  return tipHtml({ title: tip.title, text: a, help: c }) + (b || d ? `<details class="pl-more"><summary>${esc(t("More").main)}</summary>${tipHtml({ text: b, help: d })}</details>` : "");
}
/** A Hint button that opens the tip in place, for x.minor(). */
export function hintButton(x, box, tip) {
  return tip && { id: "hint", label: t("Hint", "Pista"), icon: "bulb", run: (b) => { b.remove(); box.replaceChildren(h("div.pl-tip", { html: tipHtml(tip) })); x.rise(box.firstChild); } };
}
export const heard = (x, text, words) => ({ id: "hear", icon: "sound", aria: "Listen", run: () => x.speak(text, { words }) });
export const heardSlow = (x, text, words) => ({ id: "slow", icon: "slow", aria: "Listen slowly", run: () => x.speak(text, { words, slow: true }) });

/** What was typed against what is right, letter by letter: kept letters plain, the others marked. */
export function letters(typed, right) {
  const a = [...String(typed).trim()], b = [...right], low = (c) => c.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = low(a[i - 1]) === low(b[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const keep = new Set(); let i = a.length, j = b.length;
  while (i && j) if (low(a[i - 1]) === low(b[j - 1]) && dp[i][j] === dp[i - 1][j - 1] + 1) { keep.add(j - 1); i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  return b.map((c, k) => (keep.has(k) || c === " " ? esc(c) : `<i class="fix" style="--i:${k}">${esc(c)}</i>`)).join("");
}
/** Key hints on the tiles, for a laptop. */
export const keycap = (k) => h("kbd.pl-key", { "aria-hidden": "true", text: k });
export { words };
