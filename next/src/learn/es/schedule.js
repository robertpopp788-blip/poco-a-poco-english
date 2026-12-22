/* How a Spanish item is asked, by its box in the lesson schedule. The schedule itself is core/progress.js. */
/** How an item is asked, by its box. First sight is always a choice with the tip open; typing and speaking come once it's known. */
export function grammarMode(q, s, hears, rng = Math.random) {
  if (q.retry || !s) return "choose";
  if (s.box <= 1) return "build";
  if (s.box === 2) return "type";
  if (s.box === 3) return hears ? "say" : "build";
  const m = hears ? ["type", "build", "say"] : ["type", "build"];
  return m[Math.floor(rng() * m.length)];
}
/** Vocabulary. First sight: meet the word, then pick it. v90's Word House typed from the start; typing now begins at box 2. */
export function vocabMode(q, s, { hears, speaks, cloze } = {}, rng = Math.random) {
  if (q.check) return "type";
  if (!s) return "meet";
  if (q.retry || s.box <= 1) return rng() < 0.5 ? "pick" : speaks ? "listen" : "pick";
  if (s.box <= 4) return rng() < 0.7 ? "type" : "mean";
  const m = ["type"].concat(hears ? "say" : [], speaks ? "dictate" : [], cloze ? "cloze" : []);
  return m[Math.floor(rng() * m.length)];
}
/** Speaking stage: 0 hear it and repeat, 1 read it yourself first, 2 say it from memory. */
export const speakStage = (q, box, hears) => (q.retry || !hears ? 0 : box <= 1 ? 0 : box <= 3 ? 1 : 2);
export const speakPass = (box) => (box >= 3 ? 0.85 : 0.7);
