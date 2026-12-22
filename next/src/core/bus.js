/* Events. on() gives back the function that stops listening. */
const lists = new Map();
export function on(event, fn) {
  if (!lists.has(event)) lists.set(event, new Set());
  lists.get(event).add(fn);
  return () => lists.get(event).delete(fn);
}
export function emit(event, data) {
  for (const fn of [...(lists.get(event) || [])]) try { fn(data); } catch (e) { console.error(event, e); }
}
