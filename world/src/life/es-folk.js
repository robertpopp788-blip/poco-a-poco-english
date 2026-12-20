import dataTable from "./data/es-folk.json"
const {neighbors,replies,bench,roles,puzzle,T,views}=dataTable
import {view} from "./helpers.js"
import {standingPoint} from "./helpers.js"
import {
	Group,
	CircleGeometry,
	MeshBasicMaterial,
	MeshLambertMaterial,
	InstancedMesh,
	BoxGeometry,
	Object3D,
	Color,
} from "three"
import {chat,village,schedule} from "./npc.js"
const band=["guitar","trumpet","violin"]
const dogs=["dog0","dog1","dog2"]
const periods=(hour) => (hour<6 || hour>=21 ? 3: hour<12 ? 0: hour<17 ? 1: 2)
const distance=(a,b) => Math.hypot(a.x-b.x,a.z-b.z)
const paint=["#ffcc31","#ee5387","#18bb9d","#6395ef","#ff8951"]
function addresses(period) {
	const [mx,mz]=[
		[-7,0],
		[0,-7.45],
		[-5,13.35],
		[0,-4.33],
	][period]
	const [fx,fz]=[
		[10,-7.83],
		[-4,13.25],
		[11,0.02],
		[10,-7.83],
	][period]
	const [lx,lz]=[
		[-6,13],
		[5.85,4.33],
		[-7,0.09],
		[5.85,4.33],
	][period]
	const [dx,dz]=[
		[-2,8],
		[7,0.08],
		[-3,-7.35],
		[-1.3,9],
	][period]
	return {
		elote: [
			[4.72,4.14],
			[10.78,7.52],
			[5.18,4.4],
			[-7.74,0.28],
		][period],
		tamal: [
			[-5.46,5.09],
			[-7.26,0.28],
			[-8.89,13.32],
			[9.18,7.39],
		][period],
		guitar: [mx-1.26,mz+0.29,0.24],
		trumpet: [mx,mz],
		violin: [mx+1.26,mz+0.29,-0.24],
		keeper: [fx-1.62,fz,0.97],
		striker: [fx+1.62,fz,-0.97],
		caller: [lx-0.81,lz,0.61],
		player: [lx+0.81,lz,-0.61],
		knitter: bench[period%2 ? 0: 2],
		singer: bench[period%2 ? 2: 0],
		dog0: [dx,dz],
		dog1: [dx-0.79,dz+0.6],
		dog2: [dx+0.73,dz+0.78],
	}
}

// Never mutate the cached island shared with later visits.
function movingTrim(ctx,name,factor) {
	const node=ctx.world.getObjectByName(name)
	if (!node?.isMesh || ctx.reduce)return
	const original=node.geometry,
		geo=original.clone()
	const src=original.attributes.position,
		pos=geo.attributes.position,
		affected=[]
	for (let i=0; i<src.count; i++) {
		const x=src.getX(i),
			y=src.getY(i),
			z=src.getZ(i)
		const w=factor(x,y,z)
		if (w)affected.push([i,w*Math.cos(0.64*x),w*Math.sin(0.64*x)])
	}
	node.geometry=geo
	return {
		move(t,power) {
			const a=power*Math.sin(t),
				b=power*Math.cos(t)
			for (const [i,ca,sa] of affected)pos.setZ(i,src.getZ(i)+a*ca+b*sa)
			pos.needsUpdate=true
		},
		dispose() {
			node.geometry=original
			geo.dispose()
		},
	}
}

function festival(ctx,model,add,speak) {
	const {world,player,reduce}=ctx
	const chapel=world.getObjectByName("chunk_catedral"),
		paper=world.getObjectByName("chunk_papel")
	const bell=movingTrim(ctx,"chunk_catedral",(x,y,z) =>
		Math.abs(Math.abs(x)-3.31)<0.68 && Math.abs(z+11.32)<0.66 && y>5.84 && y<7.5 ? 7.5-y: 0,
	);
	// Keep the pennants attached to the cords and the posts stationary.
	const flags=movingTrim(ctx,"chunk_papel",(x,y,z) => {
		if (y<2.2 || y>=4)return 0
		const d=Math.abs(x)
		const u=
			z>10
				? (d-4.6)/5.05
				: z>3
					? (d-4.52)/7.22
					: z>-3
						? (d-12.5)/6.7
						: d<4
							? (x+3.68)/7.36
							: (d-5.55)/7.63
		if (u<0 || u>1)return 0
		const height=4-3.45*u*(1-u)-y
		return height>0.04 ? height: 0
	})
	let hour=Math.floor(ctx.timeOfDay().hour),
		chimes=0,
		timer=0,
		gust=0,
		wind=0
	function ring(count) {
		chimes=count
		timer=0
	}
	if (chapel)
		ctx.tap(chapel,(hit) => {
			if (hit && hit.point.y<3.8)return false
			ring(2)
			anchor.position.copy(hit?.point || chapel.position)
			anchor.userData.lifeHeight=0.2
			speak(anchor,T.dingDongThe)
		})
	if (paper)
		ctx.tap(paper,(hit) => {
			gust=2.2
			anchor.position.copy(hit?.point || paper.position)
			anchor.userData.lifeHeight=0.3
			speak(anchor,T.lookAtThe)
		})
	const anchor=add(new Group())
	const post=add(model("post"),3.64,0,-0.14)
	const star=add(model("pinata"),2.71,2.69,-0.14)
	star.userData.lifeHeight=0.24
	const confetti=new InstancedMesh(new BoxGeometry(0.081,0.123,0.048),new MeshLambertMaterial(),30)
	confetti.frustumCulled=false
	confetti.visible=false
	add(confetti,2.71,1.51,-0.14)
	for (let i=0; i<confetti.count; i++)confetti.setColorAt(i,new Color(paint[i%paint.length]))
	const mote=new Object3D()
	let hits=0,
		swing=0,
		burst=0
	function whack() {
		if (burst>0 || ctx.paused)return
		hits++
		swing=1
		if (hits===3) {
			hits=0
			burst=1.5
		}
		speak(
			star,
			[T.aShowerOf,T.hitItTwo,T.oneMoreTime][
				hits
			],
		)
	}
	ctx.tap(star,whack,"Piñata", {height: 0.2,range: 3.7})
	ctx.tap(post,whack)
	function tick(dt,t) {
		const next=Math.floor(ctx.timeOfDay().hour)
		if (next!==hour) {
			hour=next
			if (Math.hypot(player.position.x,player.position.z+11)<26 && !ctx.busy)ring(hour%12 || 12)
		}
		if (chimes || timer>0) {
			timer-=dt
			if (timer<=0 && chimes) {
				chimes--
				timer=1.05
			}
			bell?.move(13*t,Math.max(0,timer)*0.29)
		}
		// Nature handles idle wind on the GPU. Deform this mesh only during a tap gust.
		if (flags && gust>0) {
			gust=Math.max(0,gust-dt)
			if (!gust || t>wind) {
				wind=t+.067
				flags.move(t*2.5,gust*.21)
			}
		}
		if (reduce) {
			burst=Math.max(0,burst-dt)
			return
		}
		if ((distance(star.position,player.position)<14 && ctx.inView(star.position)) || swing || burst) {
			swing=Math.max(0,swing-dt)
			star.rotation.z=0.075*Math.sin(t*2)+0.66*swing*Math.sin((1-swing)*13)
			star.rotation.y=0.22*Math.sin(t*1.7)+swing*2
			if (burst>0) {
				burst=Math.max(0,burst-dt)
				star.scale.setScalar(Math.max(0.01,1-burst*2.8))
				confetti.visible=burst>0
				const u=1.5-burst
				for (let i=0; i<confetti.count; i++) {
					const a=i*2.4,
						d=(0.72+(i%5)*0.23)*u
					mote.position.set(Math.sin(a)*d,Math.max(-1.39,u*(2+(i%6)*0.44-5*u)),Math.cos(a)*d)
					mote.rotation.set(5*u,a,7*u)
					mote.scale.setScalar(Math.min(1,burst*4))
					mote.updateMatrix()
					confetti.setMatrixAt(i,mote.matrix)
				}
				confetti.instanceMatrix.needsUpdate=true
			}
		}
	}
	return {
		tick,
		dispose() {
			flags?.dispose()
			bell?.dispose()
			confetti.dispose()
			confetti.geometry.dispose()
			confetti.material.dispose()
		},
	}
}

function canal(ctx,model,add,speak,greet) {
	const {player,pet,world}=ctx
	const boats=[0,2,3].map((i) => world.getObjectByName("idle_trajinera_"+i))
	const reaches=[
		[-19.68,-14.93],
		[5.93,9.06],
		[16.93,19.64],
	]
	const skipper=add(model("boatman"))
	skipper.scale.setScalar(0.82)
	skipper.userData.lifeHeight=1.67
	const home=() => boats[[0,1,2,1][periods(ctx.timeOfDay().hour)]]
	let ride,
		current=home()
	function finish() {
		if (!ride)return
		const {boat,start,at,petAt,yaw,petYaw,petSize,release}=ride
		boat.position.copy(start)
		boat.rotation.y=ride.heading
		player.position.copy(at)
		player.rotation.y=yaw
		pet.position.copy(petAt)
		pet.rotation.y=petYaw
		pet.scale.copy(petSize)
		ride=null
		release()
	}
	function invite(boat) {
		if (ride || ctx.paused)return
		current=boat
		const text=greet("boatman",skipper)
		ctx.card(
			view(views.boat,text,ctx.two(...T.theLongTour)),
			{
				tour(_,dialog) {
					dialog.close()
					dispatchEvent(new CustomEvent("poco:ride", {detail: {kind: "trajinera"} }))
				},
				ride(_,dialog) {
					const release=ctx.pause()
					ride= {
						boat,
						release,
						start: boat.position.clone(),
						heading: boat.rotation.y,
						at: player.position.clone(),
						petAt: pet.position.clone(),
						yaw: player.rotation.y,
						petYaw: pet.rotation.y,
						petSize: pet.scale.clone(),
						elapsed: 0,
					}
					pet.scale.multiplyScalar(0.52)
					dialog.close()
				},
			},
		)
	}
	for (const boat of boats)ctx.tap(boat,() => invite(boat))
	ctx.tap(skipper,() => invite(current),"Chuy", {height: 1.69,range: 4.2})
	let period=periods(ctx.timeOfDay().hour)
	function tick(dt,t) {
		const next=periods(ctx.timeOfDay().hour)
		if (!ride && next!==period) {
			period=next
			current=home()
		}
		const b=current
		if (ride && ctx.busy)finish()
		if (ride) {
			ride.elapsed+=dt
			const u=Math.min(1,ride.elapsed/8),
				[left,right]=reaches[boats.indexOf(b)]
			const start=ride.start.x,
				points=[start,right,left,start]
			const i=Math.min(2,Math.floor(u*3)),
				f=0.5-0.5*Math.cos((3*u-i)*Math.PI)
			const x=points[i]+(points[i+1]-points[i])*f
			b.position.set(x,0.068+0.025*Math.sin(t*3),17.15-0.55*Math.sin(0.23*x+0.33))
			b.rotation.y=0.075*Math.cos(0.23*x+0.33)
			player.position.set(1.8,0.264,0).applyQuaternion(b.quaternion).add(b.position)
			player.rotation.y=b.rotation.y-0.14
			pet.position.set(0.32,0.54,0.53).applyQuaternion(b.quaternion).add(b.position)
			pet.rotation.y=b.rotation.y
			if (u===1) {
				finish()
				speak(skipper,T.weReBack)
			}
		}
		skipper.visible=!!b.visible && distance(b.position,player.position)<19
		if (!skipper.visible)return
		skipper.position.set(-1.81,0.261,0.02).applyQuaternion(b.quaternion).add(b.position)
		skipper.rotation.y=b.rotation.y+0.55
		skipper.rotation.z=ctx.reduce ? 0: 0.047*Math.sin(t*3)
	}
	return {tick,dispose: finish}
}

export async function install(ctx) {
	const resident=village(ctx)
	if (ctx.island!=="es")return
	const asset=await ctx.load("life/es-folk.glb")
	if (ctx.signal.aborted)return
	const {player,reduce}=ctx
	const material=ctx.vertexMaterial()
	const owned=new Group()
	owned.name="es_folk"
	ctx.root.add(owned)
	function model(key) {
		const part=asset.scene.getObjectByName(key).clone()
		part.name="es_"+key
		part.material=material
		return part
	}
	function add(obj,x=0,y=0,z=0) {
		owned.add(obj)
		obj.position.set(x,y,z)
		return obj
	}
	function text(line) {
		const [en,es]=line
		return ctx.lang==="bi" ? ctx.two(en,es): es+" · "+en
	}
	const speak=(who,line) => ctx.say(who,text(line),3900)
	const folks= {},
		turns= {},
		jumps= {},
		homes=addresses(periods(ctx.timeOfDay().hour))
	let now=0,
		period=periods(ctx.timeOfDay().hour),
		reply,
		banter=11,
		walkPack=4,
		circuit=0
	const friendship=window.POCO_LIFE_NPC
	const BUSY=["boatman","caller","player","elote","tamal"]
	function greet(id,who=folks[id]) {
		const [name,...lines]=neighbors[id],
			count=turns[id] || 0
		turns[id]=count+1
		const turn=count%(lines.length-3)
		const line=lines[turn===0 ? period: turn+3]
		jumps[id]=now+0.58
		if (replies[id])reply= {at: now+2.75,pair: replies[id]}
		if (roles[id] && friendship)return chat(ctx,who,"es_"+id, {prefix: name+" · ",ms: 3850,fallback: text(line),card: !BUSY.includes(id)}).text
		ctx.say(who,name+" · "+text(line),3850)
		return text(line)
	}

	let songEnd=0
	const ball=add(model("balon")),
		board=add(model("loteria"))
	const carts= {elote: add(model("corn_cart")),tamal: add(model("steamer"))}
	let kick=0,
		call=0
	function loteria() {
		if (ctx.paused)return
		const [clue,correct]=puzzle[call%4]
		const actions= {}
		const buttons=puzzle.map(([,label],i) => {
			actions["pick"+i]=(b,dialog) => {
				if (label!==correct) {
					b.disabled=true
					b.style.opacity=".45"
					dialog.querySelector("[role=status]").textContent=text(T.almostTryAgain)
				} else {
					call++
					dialog.close()
					jumps.player=now+0.6
					speak(folks.player,T.loterAYou)
				}
			}
			return `<button class="isl-btn" data-action="pick${i}">${label}</button>`
		})
		ctx.card(
			`<h3>Lotería</h3><p>${text(clue)}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${buttons.join("")}</div><p role="status"></p>`,
			actions,
		)
	}
	function volley() {
		kick=now+1.5
		jumps.striker=now+0.54
	}
	ctx.tap(ball,() => {
		volley()
		speak(folks.striker,T.whatAGoal)
	})
	ctx.tap(board,loteria)
	const cartEntries=Object.entries(carts)
	for (const [id,cart] of cartEntries)
		ctx.tap(cart,() => {
			if (ctx.paused)return
			const corn=id==="elote"
			const choices=corn
				? [T.withEverything,T.noChile]
				: [T.greenSalsa,T.sweet]
			const serve=(button,box) => {
				box.close()
				jumps[id]=now+0.6
				const choice=Number(button.dataset.action==="serve1")
				const [en,es]=choices[choice]
				speak(folks[id],[en+". Enjoy your free sample!",es+". ¡Provechito!"])
			}
			ctx.card(
				`<h3>${neighbors[id][0]} · ${corn ? "Elotes": "Tamales"}</h3>
      <p>${greet(id)}</p><div style="display:flex;gap:8px">
      ${choices.map((s,i) => `<button class="isl-btn" data-action="serve${i}">${text(s)}</button>`).join("")}</div>`,
				{serve0: serve,serve1: serve},
			)
		})
	function react(id) {
		if (ctx.paused)return
		greet(id)
		if (band.includes(id))songEnd=now+5.5
		else if (dogs.includes(id)) {
			const p=player.position
			if (distance(p,folks[id].position)<9)folks[id].walk([p.x+0.74,p.z+0.54], {speed: 2.9})
		} else if (id==="keeper" || id==="striker")volley()
		else if (id==="caller" || id==="player")loteria()
	}

	const stand=(p,seated) => standingPoint(ctx,p,seated)
	const seated=(id) => id==="knitter" || id==="singer"
	const kids=["keeper","striker","player","caller"]
	const people=Object.keys(homes)
	for (const id of people) {
		const dog=dogs.includes(id),
			[x,z,yaw]=stand(homes[id],seated(id))
		const size=kids.includes(id) ? 0.78: seated(id) ? 0.95: dog ? [1,0.9,0.83][dogs.indexOf(id)]: 1
		const body=model(id)
		body.name="es_body_"+id
		body.scale.setScalar(size)
		const npc=resident(body, {
			id: "es_"+id,
			name: neighbors[id][0],
			label: dog || id==="trumpet" || carts[id] ? neighbors[id][0]: "",
			range: dog ? 1.67: 2.3,
			at: [x,z],
			yaw,
			height: dog ? 0.62: kids.includes(id) ? 1.1: 1.53,
			onTap: () => react(id),
		},roles[id],band.includes(id)?"cheerful":id==="knitter"?"calm":"curious",
			roles[id] && schedule(neighbors[id].slice(1)),BUSY.includes(id)?0:kids.includes(id)?1.15:seated(id)?1.45:1.6)
		npc.position.y=seated(id) ? 0.118: 0.047
		folks[id]=npc
	}
	resident.markers();
	// One batch of contact shadows. No second pass through the shadow camera.
	const disks=add(
		new InstancedMesh(
			new CircleGeometry(1,12),
			new MeshBasicMaterial({color: 0x6c4134,transparent: true,opacity: 0.22,depthWrite: false}),
			people.length+3,
		),
	)
	const spot=new Object3D()
	spot.rotation.x=-Math.PI/2
	disks.frustumCulled=false
	function contact(obj,w,d) {
		spot.position.set(obj.position.x,0.063,obj.position.z)
		spot.scale.set(w,d,1)
		spot.updateMatrix()
		disks.setMatrixAt(disks.count++,spot.matrix)
	}

	const guitar=model("vihuela"),
		horn=model("horn"),
		fiddle=model("fiddle"),
		bow=model("bow")
	folks.guitar.children[0].add(guitar)
	guitar.position.set(0,0.636,0.318)
	folks.trumpet.children[0].add(horn)
	horn.position.set(0.168,0.728,0.338)
	folks.violin.children[0].add(fiddle,bow)
	fiddle.position.set(-0.028,0.758,0.305)
	bow.position.set(0.037,0.727,0.389)
	const party=festival(ctx,model,add,speak)
	const boats=canal(ctx,model,add,speak,greet)
	function routine(next) {
		period=next
		const places=addresses(period)
		for (const id of people) {
			const [x,z,yaw]=stand(places[id],seated(id)),
				npc=folks[id]
			turns[id]=0
			npc.stop()
			if (seated(id) || distance(player.position,npc.position)>16) {
				npc.position.set(x,npc.position.y,z)
				npc.rotation.y=yaw
			} else
				npc.walk([x,z], {
					speed: dogs.includes(id) ? 2.6: 1.64,
					onArrive() {
						npc.rotation.y=yaw
					},
				})
			homes[id]=places[id]
		}
	}
	function tick(dt,t) {
		now=t
		const next=periods(ctx.timeOfDay().hour)
		if (period!==next)routine(next)
		party.tick(dt,t)
		boats.tick(dt,t)
		const playing=t<songEnd
		const p=player.position
		disks.count=0
		for (const id of people) {
			const npc=folks[id],
				dog=dogs.includes(id)
			npc.visible=distance(p,npc.position)<(dog ? 12: 15)
			if (!npc.visible || !ctx.inView(npc.position,3))continue
			if (!seated(id))contact(npc,dog ? 0.243: kids.includes(id) ? 0.283: 0.359,dog ? 0.258: 0.212)
			if (reduce)continue
			const body=npc.children[0],
				jump=Math.max(0,(jumps[id] || 0)-t)
			const close=distance(p,npc.position)<2.45
			const look=close && !npc.walking && !seated(id) && !band.includes(id)
			const yaw=look ? Math.atan2(p.x-npc.position.x,p.z-npc.position.z)-npc.rotation.y: 0
			body.rotation.y+=Math.sin(yaw-body.rotation.y)*Math.min(1,dt*5)
			body.rotation.z=jump
				? 0.16*Math.sin(jump*12)
				: dog
					? 0.088*Math.sin(t*8)
					: npc.walking
						? 0.058*Math.sin(t*9)
						: 0
			if (jump)body.position.y+=Math.sin(jump*5.33)*(seated(id) ? 0.052: 0.18)
		}
		for (const [id,cart] of cartEntries) {
			const vendor=folks[id]
			cart.visible=vendor.visible
			if (!cart.visible || !ctx.inView(vendor.position,3))continue
			cart.position.copy(vendor.position)
			cart.rotation.y=vendor.rotation.y
			cart.translateX(0.999)
			contact(cart,0.649,0.389)
		}
		if (!reduce && band.some(id => folks[id].visible && ctx.inView(folks[id].position,3))) {
			const beat=playing ? Math.sin(t*14.28): 0
			guitar.rotation.z=0.27+0.152*beat
			fiddle.rotation.z=0.19-0.105*beat
			horn.rotation.z=playing ? 0.19+0.079*beat: -0.2
			horn.rotation.y=-0.89
			horn.position.y=playing ? 0.912: 0.713
			bow.rotation.z=-0.26+0.19*beat
			bow.position.y=0.727+0.19*beat
		}
		board.visible=folks.caller.visible && !folks.caller.walking && !folks.player.walking
		if (board.visible)board.position.lerpVectors(folks.caller.position,folks.player.position,0.5).z+=0.28
		const a=folks.keeper,
			b=folks.striker
		ball.visible=a.visible && !a.walking && !b.walking
		if (ball.visible) {
			const active=kick>t
			const f=reduce ? 0.5: 0.5+0.372*Math.cos(active ? (kick-t)*8.38: t*1.87)
			ball.position.lerpVectors(a.position,b.position,f)
			ball.position.z+=0.218
			ball.position.y=0.26+(active && !reduce ? 0.86: 0.19)*(1-((f-0.5)/0.372)**2)
			ball.rotation.z=-f*10
			contact(ball,0.214,0.136)
		}
		disks.instanceMatrix.needsUpdate=true
		if (!ctx.paused && !ctx.busy && !reduce && t>walkPack && dogs.some((id) => folks[id].visible)) {
			walkPack=t+6
			circuit++
			for (const [i,id] of dogs.entries()) {
				const [x,z]=homes[id],
					angle=circuit*1.6+i*0.44
				const [u,v]=stand([x+Math.cos(angle)*2.49,z+Math.sin(angle)*1.45])
				folks[id].walk([u,v], {speed: 1.45+i*0.27})
			}
		}
		if (ctx.busy || ctx.paused)return
		if (reply && t>reply.at) {
			const [id,line]=reply.pair
			if (distance(folks[id].position,p)<8)speak(folks[id],line)
			reply=null
		}
		if (t>banter && !reply) {
			banter=t+24
			const near=people.find((id) => replies[id] && distance(p,folks[id].position)<4.8)
			if (near) {
				speak(folks[near],neighbors[near][1+period])
				reply= {at: t+3,pair: replies[near]}
			}
		}
	}
	tick(0,0)
	return {
		tick,
		dispose() {
			boats.dispose()
			party.dispose()
			disks.dispose()
			disks.geometry.dispose()
			disks.material.dispose()
			owned.removeFromParent()
		},
	}
}
