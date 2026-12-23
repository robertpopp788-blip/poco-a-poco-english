# The daily review of answers

Somebody was marked wrong in a lesson and tapped "My answer should count". Each of those answers waits in the table `protests` until it is reviewed.

1. `node review/fetch.js` prints the ones that are waiting. An empty list: done, change nothing.
2. Decide each one. Approve what a teacher would accept: a common synonym, another correct translation, a regional word. Reject what is wrong, and say briefly why; the player reads that sentence.
3. Add the approved ones to `fixes.js`:
   - `words`: the item's id, then `en` or `es` (the language of the answer), Spanish without accents: `"v3-3": { en: [], es: ["de acuerdo"] }`
   - `sentences`: the sentence's id (`p3-1`) and the accepted translations
   - `synonyms`: English words that mean the same everywhere: `["couch", "sofa"]`

   Never remove a line somebody else added, and keep the file's shape. Try it: `node -e "globalThis.window={};require('./fixes.js');console.log(window.POCO_FIXES)"`
4. Publish it, as below.
5. `node review/mark.js '[{"id":12,"verdict":"approved: dad is a common word for father"}]'` marks them. Only after publishing: the verdict is shown in the game.

The answers are private. Nothing about who wrote them, or their other words, goes into the repo.

## Publishing, now (the old game, v90, at the root)

Raise `VERSION` in the root `sw.js` by one, commit it together with `fixes.js`, and push. Without a new number no phone sees the change.

## Publishing, after the switch to the remake (`next/SWITCH.md`)

On the branch `main`, pull first, then commit and push **`fixes.js` alone**, never with force. Don't touch `sw.js` (it is made by the build now), don't build, don't raise anything. The game asks for `fixes.js` at every start and keeps the last copy only for playing offline.
