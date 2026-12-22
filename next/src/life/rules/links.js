/* How the rule modules find each other and the live game: the same global names as v90 (POCO_APP, POCO_FARM...), which is also what
   core/eco.js reads. next/test/old-rules.cjs runs v90's own tests against these files unchanged. */
export const root = globalThis;
