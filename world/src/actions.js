import { Vector3 } from "three";

// Targets describe an action, never perform it during hit testing. The same
// descriptor is used for walking up, selecting by ray and pressing a key.
export function actions({button, player, clear, walk, stop, blocked, targets}) {
  let selected, arrived, current, lastScan = 0, retry = 0, best;
  const here = player.position;
  function distance(a) {
    const p = a.point ? a.point() : a.pos;
    return Math.hypot(here.x-p.x, here.z-p.z);
  }
  function approach(a) {
    const p = a.point ? a.point() : a.pos;
    if (a.door && clear(p.x,p.z)) return walk(p, a.place);
    const angle = Math.atan2(here.z-p.z, here.x-p.x);
    // Find a reachable spot on the player's side of solid furniture and walls.
    for (let r=.92; r < (a.range || 2.35); r+=.25) {
      for (let i=0;i<16;i++) {
        const t = angle + Math.ceil(i/2)*(i%2 ? 1 : -1)*Math.PI/8;
        const x=p.x+r*Math.cos(t), z=p.z+r*Math.sin(t);
        if (clear(x,z)) return walk(new Vector3(x,0,z),a.place);
      }
    }
    walk(new Vector3(p.x,0,p.z),a.place);
  }
  function show(a) {
    current=a;
    if (!a) { if (!button.hidden) button.hidden=true; return; }
    const label = typeof a.label==="function" ? a.label() : a.label;
    if (button.textContent!==label) button.textContent=label;
    if (button.dataset.k!==a.key) button.dataset.k=a.key;
    if (button.hidden) button.hidden=false;
  }
  function cancel() {
    selected=null;
    lastScan=0;
    show(null);
  }
  function select(a) {
    if (!a) return false;
    stop();
    selected=a;
    arrived=false;
    show(null);
    retry=performance.now()+850;
    if (distance(a) > (a.door ? .48 : a.range || 2.35)) approach(a);
    else { arrived=true; show(a); }
    return true;
  }
  function consider(a) {
    const d=distance(a);
    if (d > (a.near ?? a.range ?? 2.35)) return;
    const score=d+(a.penalty || 0);
    if (score < best) { best=score; current=a; }
  }
  function update(now, walking) {
    if (blocked()) { show(null); return; }
    if (selected?.valid && !selected.valid()) cancel();
    if (walking) { show(null); return; }
    if (selected) {
      if (distance(selected) <= (selected.range || 2.35)) { arrived=true; return show(selected); }
      if (arrived) return cancel();
      // A villager may have moved while the player walked to them.
      if (selected.mobile && now>retry) {
        retry=now+850;
        approach(selected);
      } else if (!selected.mobile) cancel();
      return show(null);
    }
    if (now-lastScan<80 && lastScan) return;
    lastScan=now;
    best=Infinity;
    current=null;
    targets(consider);
    show(current);
  }
  function press() {
    const a=current;
    if (!a || button.hidden || blocked()) return;
    if ((a.valid && !a.valid()) || distance(a) > (a.range || 2.35)) return cancel();
    stop();
    cancel();
    a.run();
  }
  button.onclick=press;
  return { select, cancel, update, press, get current(){return current;} };
}
