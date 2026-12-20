import {Frustum,Group,MeshLambertMaterial,Matrix4,Sphere,Vector3} from "three"
import {loadScene} from "./index.js"
import {visible} from "./helpers.js"
import {spots} from "./spots.js"
import G from "../../../util.js"
const point=(p) => (Array.isArray(p) ? new Vector3(p[0],0,p.at(-1)): new Vector3(p.x,0,p.z))
export function mountLife(base) {
	const {scene,camera,player,map,api,el,root,island,reduce}=base
	const abort=new AbortController(),
		signal=abort.signal
	const handlers=new Map(),ticks=new Set(),cleanup=[],moves=new Map(),pauses=new Set()
	let dialog,
		busy=false
	function pause() {
		const token= {}
		pauses.add(token)
		base.halt()
		return () => {
			if (pauses.delete(token) && !pauses.size && !signal.aborted)base.restore()
		}
	}
	function card(html,actions= {},onClose) {
		dialog?.close()
		const box=document.createElement("dialog"),
			release=pause()
		box.className="life-card"
		box.style.cssText=
			"position:absolute;inset:auto 0 max(12px,env(safe-area-inset-bottom));margin:auto;width:min(92%,440px);max-height:75%;box-sizing:border-box;padding:18px;border:none;border-radius:24px;background:#fffaf0;color:#14374c;font:inherit;box-shadow:0 6px 32px #1236"
		box.innerHTML='<button type="button" class="isl-btn" style="float:right" data-life-close>×</button>'+G.gx(html)
		if (island==="deep-sea")box.style.setProperty("display","block","important")
		el.append(box)
		dialog=box
		const close=() => {
			if (dialog===box)dialog=null
			box.remove()
			release()
			onClose?.()
		}
		box.onclose=close
		box.onclick=(e) => {
			const b=e.target.closest("[data-life-close],[data-action],[data-act],[data-life]")
			if (!b)return
			e.stopPropagation()
			if (b.hasAttribute("data-life-close"))return box.close()
			const id=b.dataset.action || b.dataset.act || b.dataset.life
			if (Object.hasOwn(actions,id))actions[id](b,box,e)
		}
		box.showModal()
		return box
	}
	function say(obj,text,ms=3000) {
		return base.speak(text,ms)
	}
	function tap(obj,fn,label="",options={}) {
		const {door,step,height,hidden,includeHidden,direct,accept,person,spots}=options
		const item={fn,hidden:hidden || includeHidden,direct,accept}
		if (!handlers.has(obj))handlers.set(obj,new Set())
		const list=handlers.get(obj)
		list.add(item)
		const valid=()=>list.has(item) && (item.hidden ? !!obj.parent : visible(obj,scene))
		const key=obj.name || "object"
		const name=label.split(" · ")[0]
		const text=person ? api.two("Talk to "+person,"Hablar con "+person)
			: options.closed ? api.two("Hours: "+name,"Horario: "+name)
			: door ? api.two("Enter "+name,"Entrar a "+name)
			: label || api.two("Look closer","Examinar")
		const center=new Vector3(),offset=new Vector3()
		if (obj.geometry && !spots) {
			if (!obj.geometry.boundingBox)obj.geometry.computeBoundingBox()
			obj.geometry.boundingBox.getCenter(offset)
		}
		function point() {
			if (step)return step
			return root.worldToLocal(center.copy(offset).applyMatrix4(obj.matrixWorld))
		}
		item.action={
			key,door,step,marker:options.closed ? name+" · "+api.two("Closed","Cerrado") : name,height,point,mark:door && obj.position,
			range:options.reach || (door ? 2.6 : 2.35),
			near:options.near ?? (door ? options.reach || 2.6 : person ? 2.2 : 1.65),
			penalty:options.penalty ?? (door ? -.55 : person || label ? 0 : 1.4),mobile:!!person,valid,
			label:()=>obj.followUp?.label || text,
			run(hit) {
				if (obj.followUp) {
					const next=obj.followUp
					delete obj.followUp
					return next.run()
				}
				if (!hit)hit={point:root.localToWorld(point().clone()),object:obj}
				return fn(hit,obj)
			}
		}
		item.spots=spots
		return () => {
			list.delete(item)
			if (!list.size)handlers.delete(obj)
		}
	}
	function atHit(a,hit) {
		const pos=hit.target || root.worldToLocal(hit.point.clone())
		return {...a,point:a.step || a.mobile ? a.point : null,pos,run:()=>a.run(hit)}
	}
	function nearby(add) {
		if (busy || dialog || pauses.size)return
		for (const items of handlers.values())for (const item of items) {
			const a=item.action
			if (item.direct || !a.valid())continue
			if (!item.spots) { add(a); continue }
			for (const [i,s] of item.spots.entries()) {
				const pos=s.position || s
				if (Math.abs(pos.x-player.position.x)>2 || Math.abs(pos.z-player.position.z)>2)continue
				add(atHit(a,{target:pos,instanceId:i,point:new Vector3(pos.x,pos.y,pos.z)}))
			}
		}
	}
	function pick(ray) {
		if (busy || dialog || !handlers.size)return false
		const hits=[]
		for (const [obj,items] of handlers) {
			const hidden=[...items].some(h => h.hidden)
			if (!hidden && !visible(obj,scene))continue
			const hit=ray.intersectObject(obj,true).find(h => hidden || visible(h.object,scene))
			if (hit)hits.push({obj,hit,items})
		}
		for (const {obj,hit,items} of hits.sort((a,b) => a.hit.distance-b.hit.distance)) {
			for (const item of items) {
				if (!item.hidden && !visible(hit.object,scene) || item.accept && !item.accept(hit))continue
				// A running minigame owns its own controls (steering, word finding).
				if (item.direct || island==="deep-sea") {
					if (item.fn(hit,obj)!==false)return true
				} else if (!pauses.size)return atHit(item.action,hit)
			}
		}
		return false
	}
	function walk(obj,to,opts= {}) {
		if (!to) {
			moves.delete(obj)
			return
		}
		const path=map.route(point(obj.position),point(to))
		const move= {path,speed: typeof opts==="number" ? opts: (opts.speed??1.7),done: opts.onArrive}
		moves.set(obj,move)
		return () => {
			if (moves.get(obj)===move)moves.delete(obj)
		}
	}
	function onTick(fn) {
		ticks.add(fn)
		return () => ticks.delete(fn)
	}
	function npc(model,opts= {}) {
		const group=new Group()
		group.name=opts.id || opts.name || "npc"
		group.add(model)
		group.position.copy(point(opts.at || opts.position || opts))
		group.rotation.y=opts.yaw || 0
		group.userData.lifeHeight=(opts.height??2)+0.6
		root.add(group)
		const y=model.position.y,
			phase=Math.random()*6
		const off=onTick((dt,now) => {
			if (!reduce && group.visible && group.position.distanceToSquared(player.position)<225 && inView(group.position,3))
				model.position.y=
					y+
					(moves.has(group) ? 0.082*Math.abs(Math.sin(now*9+phase)): 0)
		})
		const fn=opts.onTap || opts.tap
		const untap=fn && tap(group,(hit) => fn(group,hit),opts.label??opts.name,{...opts,person:opts.name})
		group.walk=(to,o) => walk(group,to,o??opts)
		group.stop=() => moves.delete(group)
		group.say=(text,ms) => say(group,text,ms)
		Object.defineProperty(group,"walking", {get: () => moves.has(group)})
		group.dispose=() => {
			off()
			untap?.()
			moves.delete(group)
			group.removeFromParent()
		}
		cleanup.push(group.dispose)
		return group
	}
	const side=window.POCO_APP?.side?.() || api.world,
		lang=api.lang || (api.bilingual ? "bi": "en")
	let settle
	const settled=new Promise((r) => (settle=r));
	// One camera test per frame, shared by all nearby animations (world coordinates).
	const frustum=new Frustum(),matrix=new Matrix4(),bounds=new Sphere()
	let stale=true
	function inView(p,radius=2) {
		if (stale) {
			camera.updateMatrixWorld()
			frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
			stale=false
		}
		bounds.center.set(p.x,p.y??0,p.z)
		bounds.radius=radius
		return frustum.intersectsSphere(bounds)
	}
	const paints=new Map()
	cleanup.push(()=>{for (const m of paints.values())m.dispose(); })
	const ctx= {
		vertexMaterial(side=0) {
			if(!paints.has(side)) {
				const m=new MeshLambertMaterial({vertexColors:true,side})
				m.userData.shared=true
				paints.set(side,m)
			}
			return paints.get(side)
		},
		...base,
		load: base.load && ((path) => settled.then(() => base.load(path))),
		id: island,
		side,
		lang,
		api: {...api,side,lang},
		two: api.two,
		save: api.save,
		timeOfDay: api.timeOfDay,
		signal,
		ground: base.ground,
		obstacles: base.colliders,
		spots: (kind) => spots(base,kind),
		tap,
		say,
		card,
		walk,
		npc,
		onTick,
		pause,
		walking: (obj) => moves.has(obj),
		clear: map.clear,
		route: (from,to) => map.route(point(from),point(to)).reverse(),
		goTo: (to) => base.navigate(point(to)),
		inView,
		get busy() {
			return busy
		},
		get paused() {
			return !!pauses.size
		},
	}
	function register(result) {
		if (!result)return
		if (signal.aborted)return result.dispose?.()
		if (result.dispose)cleanup.push(() => result.dispose())
		if (result.tick)onTick((dt,t) => result.tick(dt,t))
	}
	const seen=new Set(),ownBefore=new Set(root.children),culled=new Set(),sphere=new Sphere(),at=new Vector3()
	const FAR= {en: 15,geo: 15,es: 15,home: 15}[island] || 0
	let cullWait=0
	function cull(dt) {
		if ((cullWait-=dt)>0)return
		cullWait=0.4
		const far=FAR
		player.getWorldPosition(at)
		seen.clear()
		const walk=(o) => {
			if (o===player || o===base.pet || o.userData?.lifeKeep)return
			if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.geometry && !o.geometry.isInstancedBufferGeometry) {
				if (!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
				sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
				const hide=sphere.radius<far/2 && (sphere.center.x-at.x)**2+(sphere.center.z-at.z)**2>(far+sphere.radius)**2
				if (hide) {seen.add(o); if (!culled.has(o)) {o.layers.disable(0); o.layers.enable(31); culled.add(o); } }
			}
			for (const c of o.children)walk(c)
		}
		for (const c of root.children)if (!ownBefore.has(c))walk(c)
		for (const o of culled)if (!seen.has(o)) {o.layers.enable(0); o.layers.disable(31); culled.delete(o); }
	}
	function uncull() {for (const o of culled) {o.layers.enable(0); o.layers.disable(31); } culled.clear(); }
	cleanup.push(uncull)
	const only=Array.isArray(window.__lifeOnly) ? window.__lifeOnly: null;
	// Resolves once scene handlers are registered. Models may still be loading.
	ctx.ready=loadScene(island).then(features => {
		if (signal.aborted)return
		for (const [name,feature] of Object.entries(features)) {
			if (only && !only.includes(name))continue
			try {
				const result=feature.install(ctx)
				if (result?.then)result.then(register).catch(e => console.error(name,e))
				else register(result)
			} catch (e) {console.error(name,e); }
		}
	}).catch(e => console.error("life scene",island,e))
	function tick(dt,now,blocked=false) {
		stale=true
		busy=!!blocked
		if (settle) {
			const go=settle
			settle=null
			if (window.requestIdleCallback)requestIdleCallback(() => go(), {timeout: 1500})
			else setTimeout(go,600)
		}
		for (const [obj,m] of moves) {
			let d=dt*m.speed
			const p=obj.position
			while (d>0 && m.path.length) {
				const q=m.path.at(-1),
					x=q.x-p.x,
					z=q.z-p.z,
					r=Math.hypot(x,z)
				if (r<0.001) {
					m.path.pop()
					continue
				}
				const k=Math.min(1,d/r),
					a=p.x+x*k,
					b=p.z+z*k
				if (!map.clear(a,b)) {
					moves.delete(obj)
					break
				}
				p.x=a
				p.z=b
				obj.rotation.y=Math.atan2(x,z)
				d-=r
				if (k===1)m.path.pop()
			}
			if (!m.path.length && moves.delete(obj)) {
				try {
					m.done?.(obj)
				} catch (e) {
					console.error("life arrival",e)
				}
			}
		}
		if (FAR)cull(dt)
		for (const fn of ticks) {
			try {
				fn(dt,now)
			} catch (e) {
				ticks.delete(fn)
				console.error("life tick",e)
			}
		}
	}
	function dispose() {
		if (signal.aborted)return
		abort.abort()
		dialog?.close()
		dialog?.remove()
		for (const fn of cleanup.reverse())
			try {
				fn()
			} catch (e) {
				console.error("life dispose",e)
			}
		handlers.clear()
		moves.clear()
		ticks.clear()
		pauses.clear()
	}
	return {
		tick,
		pick,
		dispose,
		ctx,
		nearby,
		get paused() {
			return !!pauses.size
		},
	}
}
