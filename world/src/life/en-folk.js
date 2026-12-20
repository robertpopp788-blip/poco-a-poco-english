import dataTable from "./data/en-folk.json"
const {stories,routes,chats,T}=dataTable
import {standingPoint} from "./helpers.js"
import {Vector3} from "three"
import {chat,village,schedule} from "./npc.js"
const shift=(clock) => (clock.isNight ? 2: clock.hour<12 ? 0: 1)
const seats=["Pearl","Oak"]
const kids=["Pip","Dot"]
const seatFor=(name,period) => [
	[-21,21,10][period]+(name==="Pearl" ? -0.536: 0.536),
	[-2.57,-2.57,14.1][period],
]
const routeFor=(name,period) => (seats.includes(name) ? [seatFor(name,period)]: routes[name][period])
const distance=(a,b) => a.position.distanceTo(b.position)
const face=(a,b) => Math.atan2(b.position.x-a.position.x,b.position.z-a.position.z)
export async function install(ctx) {
	const resident=village(ctx)
	if (ctx.island!=="en")return
	const {scene}=await ctx.load("life/en-folk.glb")
	if (ctx.signal.aborted)return
	const {player,two,reduce}=ctx
	const material=ctx.vertexMaterial()
	function clone(name) {
		const model=scene.getObjectByName(name).clone()
		model.traverse((o) => {
			if (o.isMesh)o.material=material
		})
		return model
	}
	let period=shift(ctx.timeOfDay()),
		time=0,
		nextChat=6,
		reply,
		chatIndex=0,
		talking,
		follower
	const people= {},
		birds=[],
		target=new Vector3()
	const tray=clone("Tray")
	tray.position.set(6.35,0.03,-5.4)
	ctx.root.add(tray)
	ctx.tap(tray,() => talk(people.Bun))
	const homePoint=p => standingPoint(ctx,p).slice(0,2)
	function talk(c) {
		const {name,body,lines}=c
		if (talking)talking()
		reply=null
		nextChat=time+7
		c.wave=time+1.8
		c.wait=time+4
		body.stop()
		if (!c.seated)body.rotation.y=name==="Skiff" ? 0.65: face(body,player)
		const line=lines[c.count===0 ? period+1: 4+((c.count-1)%3)]
		c.count=(c.count+1)%4
		const job=two(...lines[0])
		talking=chat(ctx,body,c.id, {prefix: name+" · "+job+"\n",ms: 4300,fallback: two(...line)}).dismiss
		if (c.seated)c.feed=time
		if (!c.seated && name!=="Skiff" && name!=="Bun") {
			follower=c
			c.until=time+7.4
			c.nextStep=time+1.45
		}
		window.dispatchEvent(
			new CustomEvent("poco:npc-talk", {detail: {id: body.name,name,job,island: "en",object: body} }),
		)
	}
	for (const [name,lines] of Object.entries(stories)) {
		const kid=kids.includes(name),
			seated=seats.includes(name),
			model=clone(name)
		const c=(people[name]= {
			name,
			lines,
			kid,
			seated,
			model,
			arm: model.getObjectByName(name+"_anim"),
			path: routeFor(name,period),
			index: 0,
			count: 0,
			wave: 0,
			feed: -10,
			near: false,
			wait: kid ? 1.5: name==="Dash" ? 2: name==="Bun" ? 8: 11+Math.random()*8,
		})
		const id=(c.id="en-"+name.toLowerCase())
		const body=c.body=resident(model, {
			id,
			name,
			at: seated ? c.path[0]: homePoint(c.path[0]),
			height: kid ? 1.67: 2.17,
			range: kid ? 3.1: 4.5,
			onTap: () => talk(c),
		},lines[0],seated?"calm":name==="Dash"?"curious":"cheerful",schedule(lines.slice(1),3))
		body.userData.npc= {id,name,job: two(...lines[0])}
		if (kid)body.scale.setScalar(0.745)
		if (seated)body.position.y=0.278
		body.rotation.y=name==="Skiff" ? 1.12: seated ? (name==="Oak" ? -0.19: 0.19): 0
	}
	resident.markers()
	for (let i=0; i<3; i++) {
		const bird=clone("Crumb")
		birds.push(bird)
		ctx.root.add(bird)
		ctx.tap(bird,() => {
			people.Pearl.feed=time
			ctx.say(bird,two(...T.coo),1450)
		})
	}
	function chatter() {
		if (reply && time>=reply.when) {
			talking=reply.body.say(two(...reply.line),2450)
			reply=null
		}
		if (time<nextChat || ctx.busy || ctx.paused)return
		nextChat=time+1
		for (let i=0; i<chats.length; i++) {
			const index=(chatIndex+i)%chats.length,
				[one,twoName,question,answer]=chats[index]
			const a=people[one],
				b=people[twoName]
			if (distance(a.body,player)>5 || distance(a.body,b.body)>4.3)continue
			for (const c of [a,b]) {
				c.body.stop()
				c.wait=time+5.5
				if (!c.seated)c.body.rotation.y=face(c.body,c===a ? b.body: a.body)
			}
			talking=a.body.say(two(...question),2400)
			reply= {body: b.body,line: answer,when: time+2.55}
			nextChat=time+26
			chatIndex=index+1
			break
		}
	}
	function changeShift(next) {
		period=next
		for (const c of Object.values(people)) {
			c.path=routeFor(c.name,period)
			c.index=-1
			c.wait=time
			c.count=0
			c.body.stop()
			if (c.seated) {
				const [x,z]=c.path[0]
				c.body.position.set(x,0.278,z)
			}
		}
	}
	function update(c) {
		const {body,name,kid,seated,model,arm}=c
		const d=distance(body,player)
		body.visible=d<15
		if (body.visible && d<3 && !c.near && !ctx.busy) {
			c.wave=time+1.34
			c.near=true
		} else if (d>4.5)c.near=false
		if (follower===c && (time>c.until || d>9)) {
			follower=null
			body.stop()
		}
		if (!body.visible)return
		if (follower===c && time>c.nextStep && d>2) {
			target.copy(body.position).sub(player.position).setY(0).setLength(1.29).add(player.position)
			c.nextStep=time+0.51
			body.walk(target, {speed: kid ? 4.8: 3.3})
		} else if (!body.walking && !seated && follower!==c && time>=c.wait) {
			c.index=(c.index+1)%c.path.length
			const wait=kid
				? 0.24
				: name==="Dash"
					? 1.7
					: name==="Bun" && c.index===0
						? 19
						: 6+Math.random()*7
			c.wait=time+wait
			body.walk(homePoint(c.path[c.index]), {
				speed: kid ? (period===2 ? 1.45: c===chaser ? 4.4: 3.15): name==="Dash" ? 2.05: 1.24,
				onArrive: () => {
					c.wait=time+wait
					body.rotation.y=name==="Skiff" ? 1.12: 0
				},
			})
		}
		if (reduce || !ctx.inView(body.position,3))return
		const beat=Math.sin(time*3+c.index)
		const wave=c.wave>time
		if (wave && !seated && name!=="Skiff" && !body.walking)body.rotation.y=face(body,player)
		if (name==="Skiff" && !body.walking && !wave)body.rotation.y+=(1.12-body.rotation.y)*0.09
		if (seated && time-c.feed>6 && d<7)c.feed=time
		const toss=seated ? Math.max(0,1-Math.abs(time-c.feed-0.56)*1.9): 0
		arm.rotation.z=wave
			? 1.83+0.4*Math.sin(time*13)
			: name==="Lyric"
				? -0.55+0.26*Math.sin(time*11)
				: 0.085*beat
		arm.rotation.x=toss*-1.27+(body.walking ? 0.44*Math.sin(time*9): -0.11)
		model.rotation.z=body.walking ? 0.046*Math.sin(time*9): name==="Lyric" ? 0.075*beat: 0.024*beat
		model.rotation.x=name==="Fern" && !body.walking ? 0.18+0.14*beat: name==="Skiff" ? 0.06*beat: 0
		if (seated)model.position.y=0
	}
	let chaser=people.Pip,tagAfter=2
	function tag() {
		if (period===2 || time<tagAfter || follower?.kid)return
		const runner=chaser===people.Pip ? people.Dot: people.Pip
		if (distance(chaser.body,runner.body)>1.03 || !chaser.body.walking)return
		chaser.wave=time+0.65
		chaser=runner
		chaser.body.stop()
		chaser.index=(chaser.index+chaser.path.length-1)%chaser.path.length
		chaser.wait=time+0.72
		tagAfter=time+2.6
	}
	const residents=Object.values(people)
	return {
		tick(dt) {
			time+=dt
			const clock=ctx.timeOfDay(),
				next=shift(clock)
			if (next!==period)changeShift(next)
			tray.visible=
				period!==2 &&
				clock.hour>=6 &&
				clock.hour<17 &&
				tray.position.distanceToSquared(player.position)<210
			for (const c of residents)update(c)
			tag()
			const p=people.Pearl.body.position
			const feed=time-Math.max(people.Pearl.feed,people.Oak.feed)
			for (const [i,bird] of birds.entries()) {
				bird.visible=people.Pearl.body.visible
				if (!bird.visible || !ctx.inView(p,4))continue
				const a=reduce ? 0: time*4+i,
					hop=reduce ? 0: Math.max(0,Math.sin(a))**6
				const approach=reduce ? 0: Math.max(0,1-Math.abs(feed-2)*0.44)
				bird.position.set(
					p.x-0.35+i*0.88+0.13*Math.sin(a*0.27),
					0.046+0.133*hop,
					p.z+1.81-approach*0.71+0.29*Math.sin(a*0.31),
				)
				bird.rotation.set(reduce ? 0: 0.55*Math.max(0,Math.cos(a*2)),Math.PI+(i-1)*0.43,0)
			}
			chatter()
		},
		dispose() {
			for (const node of [tray,...birds])node.removeFromParent()
		},
	}
}
