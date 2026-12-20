/* The Spanish side: builds ES_CONTENT from the es/ data files. */
(function () {
  "use strict";
  const LEVELS = { 1: "A1 · Beginner", 2: "A2 · Elementary", 3: "B1 · Intermediate", 4: "B2 · Upper intermediate" };
  const V = window.ES_VOCAB || {}, G = window.ES_GRAMMAR || {}, R = window.ES_READING || {}, SP = window.ES_SPEAKING || {};
  const list = (x) => (Array.isArray(x) ? x : []);
  const out = { levels: LEVELS, vocab: [], grammar: [], reading: [], speaking: [] };
  const seen = new Set();

  [1, 2, 3, 4].forEach((lvl) => {
    list(V[lvl]).forEach((v, i) => {
      if (!Array.isArray(v) || !v[0] || !v[1]) return;
      const k = String(v[0]).toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      out.vocab.push({ id: `ev${lvl}-${i}`, lvl, en: v[1], es: v[0], ex: v[2] || "", exEn: v[3] || "" });
    });

    list(G[lvl]).forEach((topic, ti) => list(topic && topic.items).forEach((it, i) => {
      if (!Array.isArray(it) || !it[0] || !it[1]) return;
      const a = String(it[1]).split("|");
      out.grammar.push({ id: `eg${lvl}-${ti}-${i}`, lvl, topic: topic.t, tip: topic.tip || "", s: it[0], a, d: list(it[2]), full: it[0].replace("___", a[0]) });
    }));

    list(R[lvl]).forEach((r, i) => {
      if (r && r.text) out.reading.push({ id: `er${lvl}-${i}`, lvl, title: r.title || "", text: r.text, gloss: r.gloss || {}, qs: list(r.qs) });
    });

    const say = list((SP[lvl] || {}).say).slice(), talk = list((SP[lvl] || {}).talk).slice();
    let n = 0, ti = 0, si = 0;
    const pushTalk = (t) => out.speaking.push({ id: `et${lvl}-${ti++}`, lvl, kind: "talk", text: t[0], min: t[1] || 10, tip: t[2] || "" });
    while (say.length) {
      const s = say.shift();
      out.speaking.push({ id: `es${lvl}-${si++}`, lvl, kind: "say", text: s[0], tip: s[1] || "" });
      if (++n % 6 === 0 && talk.length) pushTalk(talk.shift());
    }
    talk.forEach(pushTalk);
  });

  window.ES_CONTENT = out;
})();
