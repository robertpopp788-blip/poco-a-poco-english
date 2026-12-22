/* A stand-in for the running game, for node tests of next/src/life: { S, day(n) moves the clock, events } on a made-up save. */
const events = [];
let S = {}, now = "2026-12-14", side = "en"; // a Monday
export const D = (n) => new Date(Date.UTC(2026, 11, 14 + n)).toISOString().slice(0, 10);

/* core/eco.js in short: the missing fields, then the missed days in v90's order. */
function ECO() {
  const e = (S.eco ||= {}), G = globalThis;
  e.carrots ||= 0; e.total ||= 0; e.inv ||= {}; e.placed ||= []; e.diary ||= []; e.fish ||= {}; e.indoor ||= []; e.wear ||= { player: {}, pet: {} };
  e.coop ||= { eggs: [], chickens: [] }; e.land ||= {}; e.land.size ||= 1;
  if (e.day?.date !== now) e.day = { date: now, earned: 0, runs: {}, paid: {} };
  G.POCO_JOBS.sync(e, now); G.POCO_FARM.sync(e, now); G.POCO_CROPS.sync(e, now); G.POCO_PETS.sync(e, now, side);
  return e;
}
let saves = 0;
globalThis.POCO_APP = { get S() { return S; }, ECO, today: () => now, save: () => { saves++; }, side: () => side };
globalThis.app = { emit: (type, data) => events.push({ type, ...data }) };
export const game = {
  events, ECO,
  start(eco = {}, o = {}) { S = { next: {}, life: {}, ...o, eco: { carrots: 1000, total: 1000, ...eco } }; now = D(0); side = "en"; events.length = 0; return ECO(); },
  /* go to day n (visits nothing in between) */
  to(n) { now = D(n); return ECO(); },
  get S() { return S; }, get saves() { return saves; }, set side(v) { side = v; }
};
