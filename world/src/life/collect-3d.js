import dataTable from "./data/collect-3d.json"
const {BUG,BEACH,T,views}=dataTable
export {BEACH}
import {view} from "./helpers.js"
import {mergeProps} from "./props.js"
import {villageRoutes} from "../routes.js"
import {
	Color,Group,InstancedMesh,Mesh,MeshBasicMaterial,MeshLambertMaterial,
	Object3D,SphereGeometry,Vector3
} from "three";
// Shared silhouettes, species paint and relative size. Eligibility, rarity,
export const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const white=0xffffff
const tool= {bug:"bug_net",fossil:"shovel"}
const owns=kind => !tool[kind] || window.POCO_LIFE_SHOPS?.has(tool[kind])
const help=(ctx,kind)=>kind==="bug"
	? ctx.two(...T.buyABug)
	: ctx.two(...T.buyAShovel);
// Reuse instance buffers. Only nearby sites submit instances. Hit targets are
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
	function insect(id,x,y,z,yaw,t,size=1,pitch=0) {
		const [shape,color,ratio]=BUG[id],s=ratio*size
		const wing=shape==="fly"?"wing":shape==="dart"?"blade":null
		draw(shape,wing?white:color,x,y,z,s,yaw,pitch)
		if (wing) {
			const flap=.66+.57*Math.sin(13*t);
			// Half-turn around the hinge mirrors a wing without negative scales.
			for (const side of [-1,1])draw(wing,color,x,y+.083*s,z,s,yaw,0,side===1?flap:Math.PI-flap)
		}
	}
	return {draw,insect,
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
	const {island,layout}=ctx,clock=ctx.timeOfDay(),table=catalog.spawnTable(island,clock)
	const list=[],used=[],small=island==="home"
	const paths=ctx.spots("street")
	const field=ctx.spots("field").filter(p=>p.length()>(small?2:3.65) && p.length()<ctx.map.radius-1
		&& paths.every(q=>p.distanceToSquared(q)>2.2))
	const beach=ctx.spots("shore").filter(p=>Math.abs(p.x-layout.dock[0][0])>1.6 || p.z<0);
	// Only small trunk colliders in the villages. Large colliders include buildings.
	const trees=(layout.trees || []).filter(([,,r])=>r>=.33 && r<=.59)
		.map(([x,z])=>new Vector3(x,0,z+.35)).filter(p=>ctx.clear(p.x,p.z+.89));
	// The camera always looks from +Z. A patch can be clear to walk on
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
	for (const [kind,count] of [["beach",small?4:9],["fossil",small?3:6],["bug",small?6:15]]) {
		const rng=random(day+island+kind+(kind==="bug"?clock.phase:""))
		const pool=table[kind].slice()
		if (!pool.length)continue
		for (let i=0;i<count;i++) {
			if (!pool.length)pool.push(...table[kind])
			let r=rng()*pool.reduce((sum,o)=>sum+o.weight,0)
			const [item]=pool.splice(pool.findIndex(o=>(r-=o.weight)<0),1)
			const shape=BUG[item.id]?.[0],flying=["fly","dart","fuzz"].includes(shape)
			let pos,base
			if (kind==="beach")pos=choose(beach,rng,small?2:4)
			else {
				if (i===0)pos=choose(near,rng,2)
				if (!pos && kind==="bug" && !flying && i%2) {
					pos=choose(trees,rng,2)
					if (pos)base="tree"
				}
				pos||=choose(open,rng,small?1.6:3.1) || choose(field,rng,small?1.6:3.1)
				if (kind==="bug")base||=flying || item.id==="ladybug"?"bloom":"stone"
			}
			const treasure=kind==="fossil" && i===count-1 && table.beach.find(o=>["bottle","pearl"].includes(o.id))
			if (pos)list.push({kind,id:treasure?treasure.id:item.id,reward:treasure?"beach":kind,
				key:kind+i,pos,base,flying,seed:rng()*6.28})
		}
	}
	return list
}

export const buttonStyle="border:0;border-radius:18px;background:#126866;color:#fff;padding:10px 15px;font:inherit;font-weight:700;cursor:pointer"
function netGame(ctx,done) {
	const box=ctx.card(view(views.net,ctx.two(...T.swingInThe),buttonStyle,ctx.two(...T.swing)),
		{swing:()=>{if (!box.open)return; box.close(); done(mark>=.32 && mark<=.68); }})
	const needle=box.querySelector("span")
	let mark=0,t=0
	const move=dt=>{
		t+=dt
		mark=ctx.reduce?.5:.5-.49*Math.cos(t*3.1)
		needle.style.left=mark*100+"%"
	}
	move(0)
	const stop=ctx.onTick(move)
	box.addEventListener("close",stop,{once:true})
}

function outdoors(ctx,catalog,art,root) {
	const {player,two,island}=ctx,p=player.position,previous=p.clone()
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
	let freeProps
	function clear() {
		freeProps?.()
		freeProps=null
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
			const {kind,key,pos,base}=e
			const hit=e.hit=new Mesh(hitShape,invisible)
			hit.name="collect_"+key
			hit.userData={kind,id:e.id}
			hit.position.copy(pos)
			hit.position.y=base==="tree"?.87:e.flying?.73:base?.39:.17
			hit.scale.set(.52,base?.56:.32,.52)
			root.add(hit)
			e.used=!!log[key]
			e.untap=ctx.tap(hit,()=>tap(e),kind==="bug"?two("Net","Red"):kind==="fossil"?two("Dig","Cavar"):two(...T.pickUp),
				{height:.61,range:2.55})
			if (e.used && kind==="fossil") {
				e.untap()
				e.untap=ctx.tap(hit,()=>tap(e))
			}
		}
		const props=[]
		for (const {base,pos,seed} of entries)if (base && base!=="tree") {
			const model=art(base)
			model.position.copy(pos).y=.045
			model.rotation.y=seed
			props.push(model)
		}
		if (props.length)freeProps=mergeProps(root,props)
		refresh=false
	}
	function flee(e) {
		if (approach===e)approach=null
		e.escape=.73
		e.cooldown=18
		ctx.say(player,two(...T.itGotAway))
	}
	function start(e,win) {
		if (ctx.signal.aborted || !entries.includes(e) || action || e.used || e.cooldown)return
		const angle=Math.atan2(e.pos.x-p.x,e.pos.z-p.z)
		player.rotation.y=angle
		const prop=e.kind==="beach"?null:art(e.kind==="bug"?"scoop":"spade")
		if (prop)hands.add(prop)
		action={e,win,angle,prop,elapsed:0,release:ctx.pause()}
	}
	function tap(e) {
		if (ctx.busy || ctx.paused || action || e.cooldown)return
		approach=null
		if (e.used) {
			if (e.kind==="fossil")ctx.say(player,two(...T.thisHoleFills))
			return
		}
		if (!owns(e.kind))return ctx.say(player,help(ctx,e.kind))
		const d=dist(p,e.pos)
		if (d>2.38) {
			const to=p.clone().lerp(e.pos,1-1.23/d)
			ctx.goTo(to)
			approach=e
			if (e.kind==="bug")ctx.say(player,two(...T.walkDonT),1700)
			return
		}
		if (e.kind==="bug")netGame(ctx,success=>start(e,success))
		else start(e,true)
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
			prop.rotation.x=-1.16+arc*(e.kind==="bug"?1.29:1.88)
			prop.rotation.y=-.18
		}
		if (f<1)return
		hands.clear()
		a.release()
		action=null
		if (!a.win)return flee(e)
		if (calendar()!==day || !owns(e.kind) || ledger()[e.key]) {refresh=true;return;}
		const log=ledger()
		if (e.kind!=="bug")log[e.key]=true
		const result=catalog.catch(e.reward,e.id)
		if (!result.ok) {delete log[e.key];return;}
		if (e.kind==="bug")e.cooldown=32
		else {
			e.used=true
			e.untap()
			e.untap=e.kind==="fossil"?ctx.tap(e.hit,()=>tap(e)):()=>{}
			ctx.save()
		}

		ctx.say(player,result.text,4200)
	}
	function tick(dt,t) {
		const speed=dist(previous,p)/Math.max(.001,dt)
		previous.copy(p)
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
		batch.begin()
		for (const e of entries) {
			const {pos,base,kind,id,seed,hit}=e,d=dist(p,pos)
			const time=ctx.reduce?seed:t+seed
			if (e.cooldown>0) {
				e.cooldown=Math.max(0,e.cooldown-dt)
				e.escape=Math.max(0,(e.escape||0)-dt)
			}
			hit.visible=d<13 && !e.cooldown && !(e.used && kind==="beach")
			if (d>13 || (e.used && kind==="beach"))continue
			const {x,z}=pos
			if (e.cooldown && !e.escape)continue
			if (kind==="bug" && !e.cooldown && !ctx.busy && !ctx.paused && d<2.75 && speed>8)flee(e)
			if (e===approach && d<1.93)tap(e)
			if (!ctx.inView(pos,e.escape ? 4: 1.6))continue
			if (kind==="bug") {
				const tree=base==="tree",fleeDist=e.escape?(.73-e.escape)*3:0
				const wiggle=e.flying?.29:.082
				batch.insect(id,x+wiggle*Math.sin(time*2)+fleeDist,
					(tree?.88:e.flying?.76:.393)+(e.flying || tree?.11*Math.cos(3*time):.01)+fleeDist,
					z+wiggle*.51*Math.cos(time*2),tree?0:seed+.52*Math.sin(time),time,1.24,tree?1.57:0)
			} else if (kind==="beach") {
				const [model,color]=BEACH[id]
				const lift=action?.e===e?action.elapsed:0
				batch.draw(model,color,x,.067+lift,z,1.28,seed+lift*5)
				batch.draw("glint",white,x+.14,.59+.07*Math.cos(time*3),z,.82+.39*Math.sin(time*5),0,-.51,time)
			} else batch.draw(e.used?"pit":"split",white,x,.035,z,1,seed)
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
	const light=new MeshBasicMaterial({color:0xfff5a7})
	root.name="collect_3d"
	ctx.root.add(root)
	function art(id) {
		const model=asset.scene.getObjectByName(id).clone()
		model.material=id==="glint"?light:model.geometry.hasAttribute("color")?paint:solid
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
		ctx.tap(museum,enter,"Museum",{range:13,height:4.18})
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
			field.tick(dt,t)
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
			light.dispose()
		}
	}
}
