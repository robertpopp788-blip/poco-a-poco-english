import { Group, Vector3 } from "three";
import * as features from "./index.js";
import { spots } from "./spots.js";

const point = p => Array.isArray(p) ? new Vector3(p[0],0,p.at(-1)) : new Vector3(p.x,0,p.z);
function visible(obj,scene) {
  for(let p=obj;p && p.visible;p=p.parent) if(p===scene) return true;
  return false;
}

export function mountLife(base) {
  const { scene, camera, player, map, api, el, root, island, reduce } = base;
  const abort = new AbortController(), signal=abort.signal;
  const handlers=new Map(), ticks=new Set(), cleanup=[], moves=new Map(), tags=new Map();
  const pauses=new Set(), layer=document.createElement("div"), projection=new Vector3();
  layer.className="life-layer";
  layer.style.cssText="position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3";
  if(island==="deep-sea") { layer.style.setProperty("display","block","important"); layer.style.zIndex=13; }
  el.append(layer);
  let dialog, busy=false;
  function pause() {
    const token={};
    pauses.add(token);
    base.halt();
    return () => { if(pauses.delete(token) && !pauses.size && !signal.aborted) base.restore(); };
  }
  function card(html,actions={}) {
    dialog?.close();
    const box=document.createElement("dialog"), release=pause();
    box.className="life-card";
    box.style.cssText="position:absolute;inset:auto 0 max(12px,env(safe-area-inset-bottom));margin:auto;width:min(92%,440px);max-height:75%;box-sizing:border-box;padding:18px;border:none;border-radius:24px;background:#fffaf0;color:#14374c;font:inherit;box-shadow:0 6px 32px #1236";
    box.innerHTML='<button type="button" class="isl-btn" style="float:right" data-life-close>×</button>'+html;
    if(island==="deep-sea") box.style.setProperty("display","block","important");
    el.append(box);
    dialog=box;
    const close=()=>{
      if(dialog===box) dialog=null;
      box.remove(); release();
    };
    box.onclose=close;
    box.onclick=e=>{
      const b=e.target.closest("[data-life-close],[data-action],[data-act],[data-life]");
      if (!b) return;
      e.stopPropagation();
      if(b.hasAttribute("data-life-close")) return box.close();
      const id=b.dataset.action || b.dataset.act || b.dataset.life;
      if(Object.hasOwn(actions,id)) actions[id](b,box,e);
    };
    box.showModal();
    return box;
  }
  function tag(obj,text,ms,height,fn,range) {
    const node=document.createElement(fn?"button":"div");
    node.className=fn?"life-tag":"life-bubble";
    node.style.cssText="position:absolute;left:0;top:0;transform:translate(-50%,-100%);border:0;border-radius:14px;background:"+
      (fn?"#14354ee8;color:white;font-size:12px;padding:4px 9px;pointer-events:auto":"#fff9e9;color:#16314a;font-size:15px;padding:9px 13px;z-index:2")+
      ";font-weight:700;line-height:1.25;box-shadow:0 2px 6px #10264238;width:max-content;max-width:min(280px,86%);text-align:center";
    node.textContent=text;
    node.hidden=true;
    if(fn) node.onclick=e=>{ e.stopPropagation(); if(!busy) fn(null,obj); };
    layer.append(node);
    const remove=()=>{node.remove();tags.delete(node);};
    tags.set(node,{obj,height,range,end:ms?performance.now()+ms:Infinity,remove});
    return remove;
  }
  function say(obj,text,ms=3000) {
    for (const [node,t] of tags) if(t.obj===obj && node.className==="life-bubble") t.remove();
    return tag(obj,text,ms,obj.userData?.lifeHeight || 2.35,null,40);
  }
  function tap(obj,fn,label="",options={}) {
    const item={fn,hidden:options.hidden || options.includeHidden};
    if(!handlers.has(obj)) handlers.set(obj,new Set());
    const list=handlers.get(obj);
    list.add(item);
    const remove=label && tag(obj,label,0,options.height ?? 2,fn,options.range ?? 7);
    return ()=>{ if(remove) remove(); list.delete(item); if(!list.size) handlers.delete(obj); };
  }
  function pick(ray) {
    if(busy || dialog || !handlers.size) return false;
    const hits=[];
    for(const [obj,items] of handlers) {
      const shown=visible(obj,scene);
      if(!shown && ![...items].some(h=>h.hidden)) continue;
      const hit=ray.intersectObject(obj,true).find(h=>visible(h.object,scene) || [...items].some(i=>i.hidden));
      if(hit) hits.push({obj,hit,items});
    }
    for(const {obj,hit,items} of hits.sort((a,b)=>a.hit.distance-b.hit.distance)) {
      for(const item of items) if((item.hidden || visible(hit.object,scene)) && item.fn(hit,obj)!==false) return true;
    }
    return false;
  }
  function walk(obj,to,opts={}) {
    if(!to) { moves.delete(obj); return; }
    const path=map.route(point(obj.position),point(to));
    const move={path,speed:typeof opts==="number"?opts:opts.speed??1.7, done:opts.onArrive};
    moves.set(obj,move);
    return ()=>{ if(moves.get(obj)===move) moves.delete(obj); };
  }
  function onTick(fn) { ticks.add(fn); return ()=>ticks.delete(fn); }
  function npc(model,opts={}) {
    const group=new Group();
    group.name=opts.id || opts.name || "npc";
    group.add(model);
    group.position.copy(point(opts.at || opts.position || opts));
    group.rotation.y=opts.yaw || 0;
    group.userData.lifeHeight=(opts.height??2)+.6;
    root.add(group);
    const y=model.position.y, phase=Math.random()*6;
    const off=onTick((dt,now)=>{
      if(!reduce && group.visible && group.position.distanceToSquared(player.position)<360)
        model.position.y=y+(moves.has(group)?.082*Math.abs(Math.sin(now*9+phase)):.022*Math.sin(now*2.7+phase));
    });
    const fn=opts.onTap || opts.tap;
    const untap=fn && tap(group,(hit)=>fn(group,hit),opts.label??opts.name,opts);
    group.walk=(to,o)=>walk(group,to,o??opts);
    group.stop=()=>moves.delete(group);
    group.say=(text,ms)=>say(group,text,ms);
    Object.defineProperty(group,"walking",{get:()=>moves.has(group)});
    group.dispose=()=>{ off(); untap?.(); moves.delete(group); group.removeFromParent(); };
    cleanup.push(group.dispose);
    return group;
  }
  const side=window.POCO_APP?.side?.() || api.world, lang=api.lang || (api.bilingual?"bi":"en");
  const ctx={...base,id:island,side,lang,api:{...api,side,lang},two:api.two,save:api.save,timeOfDay:api.timeOfDay,
    signal,ground:base.ground,obstacles:base.colliders,spots:kind=>spots(base,kind),
    tap,say,card,walk,npc,onTick,pause,walking:obj=>moves.has(obj),
    clear:map.clear,route:(from,to)=>map.route(point(from),point(to)).reverse(),
    goTo:to=>base.navigate(point(to)),sound:name=>window.POCO_LIFE_SOUND?.play?.(name),
    get busy(){return busy;},get paused(){return !!pauses.size;}};
  function register(name,result) {
    if(!result) return;
    if(signal.aborted) return result.dispose?.();
    if(result.dispose) cleanup.push(()=>result.dispose());
    if(result.tick) onTick((dt,t)=>result.tick(dt,t));
  }
  for(const [name,feature] of Object.entries(features)) {
    try {
      const result=feature.install(ctx);
      if(result?.then) result.then(r=>register(name,r)).catch(e=>console.error(name,e));
      else register(name,result);
    } catch(e) { console.error(name,e); }
  }
  function tick(dt,now,blocked=false) {
    busy=blocked;
    for(const [obj,m] of moves) {
      let d=dt*m.speed;
      const p=obj.position;
      while(d>0 && m.path.length) {
        const q=m.path.at(-1), x=q.x-p.x,z=q.z-p.z,r=Math.hypot(x,z);
        if(r<.001) {m.path.pop();continue;}
        const k=Math.min(1,d/r), a=p.x+x*k,b=p.z+z*k;
        if(!map.clear(a,b)) { moves.delete(obj); break; }
        p.x=a;p.z=b;obj.rotation.y=Math.atan2(x,z);d-=r;
        if(k===1) m.path.pop();
      }
      if(!m.path.length && moves.delete(obj)) m.done?.(obj);
    }
    for(const fn of ticks) {
      try { fn(dt,now); } catch(e) { ticks.delete(fn);console.error("life tick",e); }
    }
    layer.hidden=busy;
    if(!tags.size) return;
    camera.updateMatrixWorld();
    const w=el.clientWidth,h=el.clientHeight,stamp=performance.now();
    for(const [node,t] of tags) {
      if(stamp>=t.end) { t.remove(); continue; }
      if(busy || !visible(t.obj,scene) || t.obj.position.distanceToSquared(player.position)>t.range*t.range) {
        node.hidden=true;continue;
      }
      t.obj.getWorldPosition(projection);
      projection.y+=t.height;
      projection.project(camera);
      node.hidden=Math.abs(projection.x)>1 || Math.abs(projection.y)>1 || Math.abs(projection.z)>1;
      if(node.hidden) continue;
      const margin=node.className==="life-tag"?44:Math.min(144,w*.44);
      node.style.left=Math.round(Math.max(margin,Math.min(w-margin,(1+projection.x)*w/2)))+"px";
      node.style.top=Math.round(Math.max(82,(1-projection.y)*h/2))+"px";
    }
  }
  function dispose() {
    if(signal.aborted) return;
    abort.abort();dialog?.close();dialog?.remove();layer.remove();
    for(const fn of cleanup.reverse()) try {fn();} catch(e){console.error("life dispose",e);}
    handlers.clear();moves.clear();tags.clear();ticks.clear();pauses.clear();
  }
  return {tick,pick,dispose,ctx,get paused(){return !!pauses.size;}};
}
