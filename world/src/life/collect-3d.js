import dataTable from "./data/collect-3d.json"
const {BEACH,T,views}=dataTable
export {BEACH}
import {view} from "./helpers.js"
import {villageRoutes} from "../routes.js"
import {
	Color,Group,InstancedMesh,Mesh,MeshBasicMaterial,MeshLambertMaterial,
	Object3D,SphereGeometry,Vector3
} from "three";
export const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const white=0xffffff
const owns=kind=>kind!=="fossil" || window.POCO_LIFE_SHOPS?.has("shovel")

export function batches(parent,art) {
	const pools=new Map(),pose=new Object3D(),tint=new Color()
	function draw(name,color,x,y,z,scale=1,yaw=0,pitch=0,roll=0) {
		let mesh=pools.get(name)
		if (!mesh) {
			const source=art(name)
			mesh=new InstancedMesh(source.geometry,source.material,64)
			mesh.name="exhibit_"+name
			mesh.frustumCulled=false
			mesh.count=0
			pools.set(name,mesh)
			parent.add(mesh)
		}
		pose.position.set(x,y,z)
		pose.rotation.set(pitch,yaw,roll,"YXZ")
		pose.scale.setScalar(scale)
		pose.updateMatrix()
		mesh.setMatrixAt(mesh.count,pose.matrix)
		mesh.setColorAt(mesh.count++,tint.setHex(color))
	}
	return {draw,
		begin(){for (const o of pools.values())o.count=0;},
		end(){for (const o of pools.values()) {
			o.visible=!!o.count
			if (!o.visible)continue
			o.instanceMatrix.needsUpdate=true
			o.instanceColor.needsUpdate=true
		}},
		dispose(){for (const o of pools.values()) {o.removeFromParent(); o.dispose();}}
	}
}

function random(seed) {
	let n=17
	for (const ch of seed)n=Math.imul(n,31)+ch.charCodeAt(0)
	return ()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296
}

function sites(ctx,catalog,day) {
	const {island,layout}=ctx,table=catalog.spawnTable(island,ctx.timeOfDay())
	const list=[],used=[],small=island==="home"
	const paths=ctx.spots("street")
	const field=ctx.spots("field").filter(p=>p.length()>(small?2:3.65) && p.length()<ctx.map.radius-1
		&& paths.every(q=>p.distanceToSquared(q)>2.2))
	const beach=ctx.spots("shore").filter(p=>Math.abs(p.x-layout.dock[0][0])>1.6 || p.z<0);
	const open=field.filter(p=>ctx.colliders.every(o=>{
		const depth=o.z-p.z
		return depth<-.3 || depth>o.r+3.4 || Math.abs(o.x-p.x)>o.r+.82
	}))
	const near=open.filter(p=>p.length()<10)
	function choose(points,rng,gap) {
		if (!points.length)return
		const start=Math.floor(rng()*points.length)
		for (let i=0; i<points.length; i++) {
			const p=points[(start+i)%points.length]
			if (used.every(q=>p.distanceToSquared(q)>gap*gap)) {used.push(p);return p;}
		}
	}
	for (const [kind,count] of [["beach",small?4:9],["fossil",small?3:6]]) {
		const rng=random(day+island+kind)
		const pool=table[kind].slice()
		if (!pool.length)continue
		for (let i=0;i<count;i++) {
			if (!pool.length)pool.push(...table[kind])
			let r=rng()*pool.reduce((sum,o)=>sum+o.weight,0)
			const [item]=pool.splice(pool.findIndex(o=>(r-=o.weight)<0),1)
			let pos
			if (kind==="beach")pos=choose(beach,rng,small?2:4)
			else {
				if (i===0)pos=choose(near,rng,2)
				pos||=choose(open,rng,small?1.6:3.1) || choose(field,rng,small?1.6:3.1)
			}
			const treasure=kind==="fossil" && i===count-1 && table.beach.find(o=>["bottle","pearl"].includes(o.id))
			if (pos)list.push({kind,id:treasure?treasure.id:item.id,reward:treasure?"beach":kind,
				key:kind+i,pos,seed:rng()*6.28})
		}
	}
	return list
}

export const buttonStyle="border:0;border-radius:18px;background:#126866;color:#fff;padding:10px 15px;font:inherit;font-weight:700;cursor:pointer"
function outdoors(ctx,catalog,art,root) {
	const {player,two,island}=ctx,p=player.position,previous=new Vector3(Infinity,0,0)
	const hitShape=new SphereGeometry(1,8,6),invisible=new MeshBasicMaterial({visible:false})
	const batch=batches(root,art),hands=new Group()
	const furniture=ctx.furniture?.entries
	let firstItem=furniture?.[0]
	hands.name="collect_tools"
	root.add(hands)
	let day,phase,entries=[],timer=0,action,approach,refresh=true
	const calendar=()=>ctx.api.today()
	function ledger() {
		const state=window.POCO_APP.S
		const life=state.life||= {}
		const log=life["collect-3d"]||= {}
		if (log[island]?.day!==day)log[island]={day,spots:{}}
		return log[island].spots
	}
	function clear() {
		for(const e of entries) {e.untap();e.hit.removeFromParent();}
		approach=null
	}
	function populate() {
		clear()
		day=calendar()
		phase=ctx.timeOfDay().phase
		const log=ledger()
		entries=sites(ctx,catalog,day)
		for (const e of entries) {
			const {kind,key,pos}=e
			const hit=e.hit=new Mesh(hitShape,invisible)
			hit.name="collect_"+key
			hit.userData={kind,id:e.id}
			hit.position.copy(pos)
			hit.position.y=.17
			hit.scale.set(.52,.32,.52)
			root.add(hit)
			e.used=!!log[key]
			e.untap=ctx.tap(hit,()=>tap(e),kind==="fossil"?two("Dig","Cavar"):two(...T.pickUp),
				{height:.61,range:2.55})
			if (e.used) {
				e.untap()
				e.untap=kind==="fossil"?ctx.tap(hit,()=>tap(e),two("Check hole","Mirar hoyo")):()=>{}
			}
		}
		refresh=false
		previous.x=Infinity
	}
	function start(e) {
		if (ctx.signal.aborted || !entries.includes(e) || action || e.used)return
		const angle=Math.atan2(e.pos.x-p.x,e.pos.z-p.z)
		player.rotation.y=angle
		const prop=e.kind==="beach"?null:art("spade")
		if (prop)hands.add(prop)
		action={e,angle,prop,elapsed:0,release:ctx.pause()}
	}
	function tap(e) {
		if (ctx.busy || ctx.paused || action)return
		approach=null
		if (e.used) {
			if (e.kind==="fossil")ctx.say(player,two(...T.thisHoleFills))
			return
		}
		if (!owns(e.kind))return ctx.say(player,two(...T.buyAShovel))
		const d=dist(p,e.pos)
		if (d>2.38) {
			const to=p.clone().lerp(e.pos,1-1.23/d)
			ctx.goTo(to)
			approach=e
			return
		}
		start(e)
	}
	function animate(dt) {
		const a=action, {e,prop,angle}=a
		const f=clamp((a.elapsed+=dt)/(ctx.reduce?.17:.62),0,1)
		const arc=Math.sin(f*Math.PI)
		if (prop) {
			hands.position.copy(p)
			hands.position.y=.82
			hands.rotation.y=angle
			prop.position.set(.24,0,.17)
			prop.rotation.x=-1.16+arc*1.88
			prop.rotation.y=-.18
		}
		if (f<1)return
		hands.clear()
		a.release()
		action=null
		if (calendar()!==day || !owns(e.kind) || ledger()[e.key]) {refresh=true;return;}
		const log=ledger()
		log[e.key]=true
		const result=catalog.catch(e.reward,e.id)
		if (!result.ok) {delete log[e.key];return;}
		e.used=true
		e.untap()
		e.untap=e.kind==="fossil"?ctx.tap(e.hit,()=>tap(e),two("Check hole","Mirar hoyo")):()=>{}
		previous.x=Infinity
		ctx.save()
		ctx.say(player,result.text,4200)
	}
	function tick(dt) {
		if (firstItem!==furniture?.[0]) {
			firstItem=furniture?.[0]
			refresh=true
		}
		if (action)animate(dt)
		timer-=dt
		if (timer<=0) {
			timer=2
			if (calendar()!==day || phase!==ctx.timeOfDay().phase)refresh=true
		}
		if (refresh && !action && !ctx.paused)populate()
		if (ctx.busy || ctx.paused)approach=null
		if (approach && dist(p,approach.pos)<1.93)tap(approach)
		if (previous.distanceToSquared(p)<.25)return
		previous.copy(p)
		batch.begin()
		for (const {pos,kind,id,seed,hit,used} of entries) {
			hit.visible=dist(p,pos)<13 && !(used && kind==="beach")
			if (!hit.visible)continue
			if (kind==="beach")batch.draw(...BEACH[id],pos.x,.067,pos.z,1.28,seed)
			else batch.draw(used?"pit":"split",white,pos.x,.035,pos.z,1,seed)
		}
		batch.end()
	}
	window.addEventListener("poco:time-of-day",()=>refresh=true,{signal:ctx.signal})
	return {tick,dispose(){action?.release();clear();batch.dispose();hitShape.dispose();invisible.dispose();}}
}

export async function install(ctx) {
	const catalog=window.POCO_LIFE_COLLECT
	if (!catalog || ctx.visit || !["en","geo","es","home"].includes(ctx.island))return
	const asset=await ctx.load("life/collect-3d.glb")
	if (ctx.signal.aborted)return
	const root=new Group(),paint=new MeshLambertMaterial({vertexColors:true,fog:false})
	const solid=new MeshLambertMaterial({fog:false})
	root.name="collect_3d"
	ctx.root.add(root)
	function art(id) {
		const model=asset.scene.getObjectByName(id).clone()
		model.material=model.geometry.hasAttribute("color")?paint:solid
		return model
	}
	let tour,door,approach,collider,route
	async function walkIn() {
		approach=false
		const release=ctx.pause()
		try {
			const {visitMuseum}=await import("./museum.js")
			if (!ctx.signal.aborted)tour=visitMuseum(ctx,catalog,art,()=>{tour=null;})
		} finally {release(); }
	}
	if (ctx.island==="geo") {
		const museum=art("museum")
		museum.position.set(-2.5,0,8.5)
		root.add(museum)
		collider={x:-2.5,z:8.5,r:2.42}
		ctx.colliders.push(collider)
		// The village grid predates the museum. Otherwise the Capitol-to-dock path crosses it.
		const {map}=ctx
		route=map.route
		map.route=villageRoutes(ctx.layout,ctx.colliders,map.shore,map.clear)
		door=new Vector3(-1.8,0,11.08)
		function enter() {
			if (tour || ctx.busy || ctx.paused)return
			if (dist(ctx.player.position,door)>2.35) {
				ctx.goTo(door)
				approach=true
				return
			}
			walkIn()
		}
		ctx.tap(museum,enter,"Museum",{door:true,step:door,reach:2.35,height:3})
		ctx.npc(art("curator"),{name:"Alba",id:"owl_curator",at:[-.61,10.43],height:1.51,range:4,
			yaw:-.4,onTap(npc) {
				npc.say("I’m Alba. Come see the collection!")
				if (dist(ctx.player.position,door)>2.35) {enter();return;}
				ctx.card(view(views.curator,buttonStyle),
					{visit:(_,box)=>{box.addEventListener("close",enter,{once:true});box.close();}})
			}})
	}
	const field=outdoors(ctx,catalog,art,root)
	return {
		tick(dt,t) {
			if (tour) {tour.step(dt,t);return;}
			if (approach && !ctx.paused && !ctx.busy && dist(ctx.player.position,door)<.54) {
				walkIn()
				return
			}
			field.tick(dt)
		},
		dispose() {
			tour?.leave()
			if (collider) {
				ctx.map.route=route
				const i=ctx.colliders.indexOf(collider)
				if (i!==-1)ctx.colliders.splice(i,1)
			}
			field.dispose()
			root.removeFromParent()
			paint.dispose()
			solid.dispose()
		}
	}
}
