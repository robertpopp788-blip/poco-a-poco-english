import {Object3D,Sphere,Vector3} from "three"
import {natureBatch} from "./natureArt.js"
const {sin,cos,abs,min,max}=Math
const clamp=x => min(1,max(0,x))
const words= {
	fruit:["A ripe apple!","¡Una manzana madura!"],
	coconut:["A coconut!","¡Un coco!"],crab:["A crab scuttled out!","¡Salió un cangrejo!"],
	shell:["A pink seashell!","¡Una concha rosa!"],

	flower:["In bloom!","¡Floreció!"],
	puddle:["Splish, splash!","¡Al agua!"]
};
// Local civil time gives every island the same brief shower.
export function forecast(date,clock) {
	const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
	const hour=Math.floor(clock.hour)
	const seed=((day*24+hour)*16807)%65521
	const age=(clock.hour-hour)*60-3-seed%46
	const shower=seed%4<2
	const rain=shower ? clamp(age*2)*clamp((4-age)*2): 0
	const wet=shower ? clamp(age)*clamp((9-age)/5): 0
	const rainbow=shower && !clock.isNight ? clamp((age-3.5)*2)*clamp((6-age)*2): 0
	return {rain,wet,rainbow}
}

const geoPalms=new Set([-9.24,-14.56,-16.97,-12.36,6.7,10.11,15.73,10.03,5.7,11.1,15.84,18.48,-9.78,17.82])
function orchard({island,layout,tier}) {
	const trees=[]
	for(const [x,z,r] of tier ? tier.colliders.slice(5): layout.trees) {
		if (island==="en" && r===1.55) {
			trees.push({x:x-1.38,z:z-.85,h:2.25})
			continue
		}
		if (r<.32 || r>.69)continue
		const palm=island==="es" ? r===.46: island==="geo" ? geoPalms.has(x):
			island==="home" && (x===7.95 || x===-12.92)
		const scale=tier ? r/(palm?.45:.55): island==="es" && !palm ? r/.52:
			island==="en" && r===.51 && abs(x)<4 && abs(z)<7 ? .76: 1
		const h=scale*(palm?3:island==="es"?2.85:2.36)
		trees.push({x,z,h,palm})
	}
	return trees
}

function picking(ctx,mesh,react) {
	const ball=new Sphere(),point=new Vector3(),targets=[]
	const buildings=Object.values(ctx.buildings).map(b=>b.mesh)
	if(ctx.tier)buildings.push(ctx.world.getObjectByName("cottage"))
	mesh.raycast=(caster,hits)=>{
		let nearest=Infinity,selected
		for(const obj of targets) {
			ball.center.set(obj.x,obj.y,obj.z)
			ball.radius=obj.radius
			if(!caster.ray.intersectSphere(ball,point))continue
			const distance=point.distanceTo(caster.ray.origin)
			if(distance<nearest) {nearest=distance; selected=obj; }
		}
		if(!selected)return
		for(const b of buildings)
			if(b?.visible && caster.intersectObject(b,true)[0]?.distance<nearest)return
		hits.push({object:mesh,distance:nearest,point:caster.ray.at(nearest,new Vector3()),target:selected})
	}
	ctx.tap(mesh,hit=>react(hit.target),ctx.two("Explore","Explorar"),{spots:targets,penalty:.6,near:1.2})
	return targets
}

export function install(ctx) {
	const {island,player,root,layout,tier}=ctx
	if (!["en","geo","es","home"].includes(island))return
	const p=player.position,batch=natureBatch(root)
	const {draw,mesh}=batch
	const trees=orchard(ctx),spots=[]
	const speak=new Object3D()
	root.add(speak)
	const dock=layout.dock[0][1]
	const isPier=(x,z)=>abs(x-2)<1.15 && z>dock-(tier?6:1)
	const near=(x,z,r)=>(p.x-x)**2+(p.z-z)**2<r*r
	const shore=ctx.spots("shore")
	const trail=ctx.spots("street")
	const place=(type,x,z,y,radius)=>({type,x,z,y,radius})
	for(const tree of trees)Object.assign(tree,place("tree",tree.x,tree.z,tree.h,min(1.18,tree.h*.42)))
	for(let i=0;i<shore.length;i+=tier?11:5) {
		const {x,z}=shore[i]
		if(!isPier(x,z))spots.push(place("rock",x,z,.29,.52))
	}
	function patch(x,z,i) {
		if (!ctx.clear(x,z) || isPier(x,z) || spots.some(q=>(q.x-x)**2+(q.z-z)**2<1.35))return
		const s=place(i%5===0?"rock":"flower",x,z,.28,i%5===0?.48:.27)
		s.seed=i*2.4
		spots.push(s)
	}
	if(tier) {
		for(const [i,[x,z]] of [[-2.25,1.65],[2.64,2.35],[-2.9,-1.8],[1.7,-1.25],[-1.4,3.4],[3.65,-.6]].entries())
			patch(x,z,i)
	} else {
		for(const [i,[x,z]] of [[-2.08,5.93],[2.45,4.36],[3.42,-2.12],[-2.3,-4.8]].entries())
			patch(x,z,i)
		for(let i=0;i<trail.length;i++) {
			const {x,z}=trail[i],a=i*2.4
			const u=x+1.87*cos(a),v=z+1.87*sin(a)
			if(u*u+v*v<25 || trail.some(q=>(q.x-u)**2+(q.z-v)**2<2.3))continue
			patch(u,v,i)
		}
	}
	const pools=trail.filter(({x,z},i)=>i%4===0 && !isPier(x,z) && (island!=="es" || abs(z-17)>1.75))
		.map(({x,z})=>place("puddle",x,z,.08,.48))
	const targets=picking(ctx,mesh,react)
	let dismiss,prize,remaining=0,lastClock,month,weather,enabled
	const previous=new Vector3(Infinity,0,0)
	function react(s) {
		if(ctx.busy)return false
		s.turn=(s.turn || 0)+1
		const name=s.type==="tree" ? (s.palm?"coconut":"fruit") : s.type==="rock" ? (s.turn%2?"crab":"shell") : s.type
		prize={s,name}
		remaining=2.2
		previous.x=Infinity
		speak.position.set(s.x,s.y,s.z)
		speak.userData.lifeHeight=s.type==="tree"?1.55:1.08
		dismiss?.()
		dismiss=ctx.say(speak,ctx.two(...words[name]),2200)
		return s.type!=="puddle"
	}
	function redraw(clock) {
		targets.length=0
		previous.copy(p)
		if(lastClock!==clock) {
			const date=new Date()
			month=date.getMonth()+1
			weather=forecast(date,clock)
			lastClock=clock
		}
		for(const tree of trees)if(near(tree.x,tree.z,16))targets.push(tree)
		for(const s of spots) {
			const {x,z}=s
			if(!near(x,z,14))continue
			targets.push(s)
			if(s.type==="rock") {
				draw("shade",x,.094,z,1.45,1.1,0,.26,true)
				draw("rock",x,.36,z,1.18,1.05)
			} else {
				draw("grass",x,.29,z,.74,.63)
				draw(s.seed%3<1.5?"daisy":"blossom",x,.51,z,prize?.s===s ? .55 : month>=3 && month<=5 ? .34 : .23)
			}
		}
		if (prize && ["tree","rock"].includes(prize.s.type)) {
			const {s,name}=prize
			draw(name,s.x+.63,.37,s.z+(s.type==="tree"?1.15:.24),.88)
		}
		if(enabled) {
			if(weather.wet)for(const s of pools)if(near(s.x,s.z,13)) {
				targets.push(s)
				draw("pool",s.x,.109,s.z,1.92,1.14,s.x,.63*weather.wet,true)
			}
			if(weather.rainbow)draw("rainbow",p.x,5.6,p.z-6.6,10,6.2,0,.56*weather.rainbow)
		}
		batch.flush(clock.darkness)
	}
	return {
		tick(dt) {
			if (prize && (remaining-=dt)<=0) {prize=null;previous.x=Infinity;}
			const clock=ctx.timeOfDay()
			const weatherOn=window.POCO_APP?.S?.settings?.weather!==false
			if(lastClock!==clock || previous.distanceToSquared(p)>.25 || enabled!==weatherOn) {
				enabled=weatherOn
				redraw(clock)
			}
		},
		dispose() {
			dismiss?.()
			speak.removeFromParent()
			batch.dispose()
		}
	}
}
