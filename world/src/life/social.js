import dataTable from "./data/social.json"
const {ASKS,PEOPLE,T,views}=dataTable
import {view} from "./helpers.js"
import {Mesh,MeshLambertMaterial,CylinderGeometry,Vector3} from "three"
import {MOVES,ICONS,Fx,Poser} from "./socialMoves.js"
import {Toys} from "./socialToys.js"
import {escapeHtml} from "./helpers.js"
import {cottageDoor} from "../house.js"
const EV="soc"
const UID=/^[0-9a-f-]{36}$/i
const num=(v,lo,hi) => (typeof v==="number" && v>=lo && v<=hi ? v: null)
const keyOf=(loc) => (!loc?.w ? "": loc.w==="home" ? `home|${loc.o}|${loc.in ? 1: 0}`: loc.w)
const rid=() => Math.random().toString(36).slice(2,10)
const ICON=views.friendsIcon
const svg=(d,s=24) => view(views.symbol,s,s,d)
export function readSoc(d,me) {
	if (!d || typeof d!=="object" || typeof d.a!=="string" || typeof d.key!=="string" || d.key.length>120)return null
	const to=d.to==="*" ? "*": UID.test(String(d.to)) ? d.to: null
	const id=typeof d.id==="string" && /^[a-z0-9]{1,12}$/.test(d.id) ? d.id: ""
	const out= {a: d.a,key: d.key,to,id}
	if (to && to!=="*" && to!==me)return null
	switch(d.a) {
		case "act": if (d.k!=="stop" && !MOVES[d.k])return null; return {...out,k: d.k,bench: !!d.bench,with: UID.test(String(d.with)) ? d.with: null}
		case "ask": case "yes": case "no": if (!ASKS[d.w] || !id || !to)return null; return {...out,w: d.w}
		case "hands": return {...out,with: UID.test(String(d.with)) ? d.with: null}
		case "bench": {
			if (d.off)return {...out,off: true}
			const x=num(d.x,-80,80),z=num(d.z,-80,80),r=num(d.r,-10,10)
			if (x===null || z===null || r===null || !id)return null
			return {...out,x,z,r,p: !!d.p,with: UID.test(String(d.with)) ? d.with: null}
		}
		case "toss": {
			if (d.end)return {...out,end: true}
			if (!["ball","disc"].includes(d.k) || !UID.test(String(d.to)))return null
			return {...out,k: d.k,n: Math.max(0,Math.min(999,Number(d.n)|0))}
		}
		case "toy": if (!["ball","disc"].includes(d.k))return null; return {...out,k: d.k,with: UID.test(String(d.with)) ? d.with: null}
		case "fw": {
			const x=num(d.x,-80,80),z=num(d.z,-80,80)
			if (x===null || z===null)return null
			return {...out,x,z,s: Math.abs(Number(d.s)|0)%1000}
		}
		case "note": return ["guest","mail"].includes(d.k) ? {...out,k: d.k} : null
	}
	return null
}

export function install(ctx) {
	if (ctx.island==="deep-sea")return
	const {scene,player,el,two}=ctx
	const RT=window.POCO_RT,store=window.POCO_LIFE_SOCIAL
	const me=RT?.on ? RT.me?.(): null
	const live=() => !!(me && RT?.on)
	const muted=(id) => !!window.POCO_CHAT?.blocked?.(id)
	const room=() => keyOf(RT?.where?.())
	const fx=new Fx(scene,ctx.reduce)
	const toys=new Toys(ctx,fx)
	const mine=new Poser(player,fx,ctx.reduce)
	const off=[]
	let clock=0
	let bucket=6,bucketAt=0
	function send(data) {
		if (!live())return false
		const now=performance.now()
		bucket=Math.min(6,bucket+((now-bucketAt)/1000)*4); bucketAt=now
		if (bucket<1)return false
		bucket--
		return RT.send(EV, {...data,key: room()})
	}

	const friends=new Map()
	function here() {
		if (!live())return []
		const key=room()
		return RT.online().filter((f) => keyOf(f.loc)===key && !muted(f.id) && friends.has(f.id)).map((f) => ({id: f.id,name: String(f.name || two(...T.friend)).slice(0,40)}))
	}
	const nameOf=(id) => String(RT?.online?.().find((f) => f.id===id)?.name || two(...T.friend)).slice(0,40)
	function scan() {
		const seen=new Set()
		for (const o of scene.children) {
			const m=/^friend_([0-9a-f-]{36})$/i.exec(o.name)
			if (!m)continue
			const id=m[1]
			seen.add(id)
			let f=friends.get(id)
			if (f && f.body!==o) {f.untap?.(); friends.delete(id); f=null; }
			if (!f) {
				f= {id,body: o,poser: new Poser(o,fx,ctx.reduce)}
				f.untap=ctx.tap(o,() => {menu(id); return true; })
				friends.set(id,f)
			}
		}
		for (const [id,f] of friends)if (!seen.has(id)) {f.untap?.(); friends.delete(id); gone(id); }
	}
	function gone(id) {
		if (hands?.with===id)letGo(false)
		if (game?.with===id)endGame(false)
		if (follow===id)follow=null
		if (asking?.to===id)asking=null
		if (prompt?.from ===id)clearPrompt()
		pairs.delete(id)
		for (const [k,b] of benches)if (b.from ===id) {toys.removeBench(k); benches.delete(k); }
	}

	function play(k,o= {}) {
		if (!MOVES[k] || ctx.busy)return false
		if (MOVES[k][3] && !o.with) {
			const f=nearest(4)
			if (!f) {toast(two(...T.findAFriend)); return false; }
			return ask(f.id,k==="high5" ? "hi5": "hug")
		}
		if (o.with)face(o.with)
		mine.play(k,o)
		send({a: "act",k,bench: o.bench ? 1: 0,with: o.with || undefined})
		store?.stat("moves")
		if (k==="high5")store?.stat("hi5")
		if (k==="hug")store?.stat("hugs")
		return true
	}
	function stopMine(tell=true) {
		if (!mine.busy)return
		mine.stop()
		if (tell)send({a: "act",k: "stop"})
	}
	function face(id) {
		const f=friends.get(id)
		if (!f)return
		const d=f.body.position.clone().sub(player.position)
		if (d.lengthSq()>0.0001)player.rotation.y=Math.atan2(d.x,d.z)
	}
	function nearest(max) {
		let best=null,bd=max
		for (const f of friends.values()) {const d=f.body.position.distanceTo(player.position); if (d<bd && !muted(f.id)) {bd=d; best=f; } }
		return best
	}

	let asking=null,prompt=null
	function ask(id,w) {
		if (!friends.has(id) || !live())return false
		if (w==="fw" && !night()) {toast(two(...T.fireworksComeOut)); return false; }
		asking= {id: rid(),to: id,w,until: clock+15}
		send({a: "ask",w,to: id,id: asking.id})
		pill(two(`Asking ${nameOf(id)}…`,`Preguntando a ${nameOf(id)}…`),[[two(...T.cancel),() => {asking=null; clearPills(); }]])
		return true
	}
	function askAll(w) {
		if (!live())return
		send({a: "ask",w,to: "*",id: rid()})
	}
	function onAsk(from,d) {
		if (busyWith() && d.w!=="photo")return send({a: "no",w: d.w,to: from,id: d.id})
		clearPrompt()
		const [en,es]=ASKS[d.w],n=nameOf(from)
		const text=d.w==="photo" ? two(`${n} is taking a group photo!`,`¡${n} está tomando una foto en grupo!`): two(`${n} wants ${en}!`,`¡${n} quiere ${es}!`)
		prompt= { from,d,until: clock+15}
		pill(text,[[two(ASKS[d.w][2],ASKS[d.w][3]),() => yes(from,d)],[two(...T.notNow),() => {send({a: "no",w: d.w,to: from,id: d.id}); clearPrompt(); }]],"ask")
	}
	function clearPrompt() {if (prompt) {prompt=null; clearPills(); } }
	function yes(from,d) {
		clearPrompt()
		if (!friends.has(from))return
		if (d.w!=="photo")send({a: "yes",w: d.w,to: from,id: d.id})
		start(from,d.w,false,d.id)
	}
	function onAnswer(from,d) {
		if (!asking || asking.id!==d.id || asking.to!== from)return
		asking=null; clearPills()
		if (d.a==="no")return toast(two(`${nameOf(from)} said not now`,`${nameOf(from)} dijo que ahora no`))
		start(from,d.w,true,d.id)
	}
	function start(id,w,lead,key) {
		stopMine()
		if (w==="hi5" || w==="hug")together(id,w==="hi5" ? "high5": "hug",lead)
		else if (w==="hands")lead ? holdHands(id,true): holdHands(id,false)
		else if (w==="sit") {if (lead)sitTogether(id,key); else waitBench= { from: id,until: clock+8}; }
		else if (w==="ball" || w==="disc")startGame(id,w,lead)
		else if (w==="fw")launch(true)
		else if (w==="photo")play("cheer")
	}
	function busyWith() {return !!(hands || game || asking || mine.looping); }

	let pending=null
	function together(id,k,lead) {
		const f=friends.get(id)
		if (!f)return
		const d=f.body.position.distanceTo(player.position)
		pending= {id,k,lead,until: clock+6}
		if (!lead && d>1.4) {
			const to=player.position.clone().sub(f.body.position).setY(0).normalize().multiplyScalar(1.05).add(f.body.position)
			ctx.goTo(to)
		}
	}
	function pendingTick() {
		if (!pending)return
		const f=friends.get(pending.id)
		if (!f || clock>pending.until) {if (f) {face(pending.id); play(pending.k, {with: pending.id}); } pending=null; return; }
		if (pending.lead)return
		if (f.body.position.distanceTo(player.position)<1.55 && !moving) {
			face(pending.id); play(pending.k, {with: pending.id}); pending=null
		}
	}

	let hands=null
	const pairs=new Map()
	function holdHands(id,lead) {
		hands= {with: id,lead,t: 0,far: 0}
		send({a: "hands",with: id})
		pill(two(`Holding hands with ${nameOf(id)}`,`De la mano con ${nameOf(id)}`),[[two(...T.letGo),() => letGo(true)]])
	}
	function letGo(tell=true) {
		if (!hands)return
		hands=null
		send({a: "hands",with: null})
		clearPills()
		if (tell)toast(two(...T.youLetGo))
	}
	const side=new Vector3(),want=new Vector3()
	function handsTick(dt) {
		if (!hands)return
		const f=friends.get(hands.with)
		if (!f)return letGo(false)
		const d=f.body.position.distanceTo(player.position)
		hands.far=d>7 ? hands.far+dt: 0
		if (hands.far>3)return letGo(true)
		if (hands.lead)return
		const y=f.body.rotation.y
		side.set(-Math.cos(y),0,Math.sin(y))
		want.copy(f.body.position).addScaledVector(side,-0.82)
		if ((hands.t-=dt)<=0 && want.distanceTo(player.position)>0.45) {hands.t=0.3; ctx.goTo(want.clone()); }
		else if (want.distanceTo(player.position)<=0.45 && !moving)player.rotation.y+=Math.atan2(Math.sin(y-player.rotation.y),Math.cos(y-player.rotation.y))*Math.min(1,dt*6)
	}
	const links=new Map()
	const linkGeo=new CylinderGeometry(0.035,0.035,1,6),linkMat=new MeshLambertMaterial({color: 0xff8fb6})
	const wanted=new Map(),leftHand=new Vector3(),rightHand=new Vector3(),up=new Vector3(0,1,0)
	function linksTick() {
		if (!hands && !pairs.size && !links.size)return
		const want=wanted
		want.clear()
		if (hands && friends.has(hands.with))want.set("me|"+hands.with,[player,friends.get(hands.with).body])
		for (const [a,b] of pairs)if (friends.has(a)) {
			const other=b===me ? player: friends.get(b)?.body
			if (other && !(b===me && hands?.with===a))want.set([a,b].sort().join("|"),[friends.get(a).body,other])
		}
		for (const [k,m] of links)if (!want.has(k)) {m.removeFromParent(); links.delete(k); }
		for (const [k,[a,b]] of want) {
			let m=links.get(k)
			if (!m) {m=new Mesh(linkGeo,linkMat); m.castShadow=true; scene.add(m); links.set(k,m); }
			const p=a.getWorldPosition(leftHand),q=b.getWorldPosition(rightHand),len=p.distanceTo(q)
			m.visible=len<1.6
			if (!m.visible)continue
			p.y=q.y=0.72
			m.position.lerpVectors(p,q,0.5)
			m.scale.set(1,Math.max(0.05,len-0.5),1)
			m.quaternion.setFromUnitVectors(up,q.sub(p).normalize())
		}
	}

	let follow=null,followT=0
	function startFollow(id) {follow=id; followT=0; toast(two(`Walking to ${nameOf(id)}`,`Caminando hacia ${nameOf(id)}`)); }
	function followTick(dt) {
		if (!follow)return
		const f=friends.get(follow)
		if (!f) {follow=null; return; }
		if ((followT-=dt)>0)return
		followT=0.6
		const d=f.body.position.distanceTo(player.position)
		if (d>1.7)ctx.goTo(player.position.clone().sub(f.body.position).setY(0).normalize().multiplyScalar(1.1).add(f.body.position))
	}

	const benches=new Map()
	let waitBench=null,seat=null
	function sitTogether(id,key) {
		const f=friends.get(id)
		if (!f)return
		const b=pickBench()
		send({a: "bench",id: key,x: +b.x.toFixed(2),z: +b.z.toFixed(2),r: +b.r.toFixed(3),p: b.portable ? 1: 0,with: id})
		if (b.portable) {toys.bench(key,b.x,b.z,b.r); benches.set(key, { from: me,mine: true,x: b.x,z: b.z,r: b.r,at: clock}); }
		goSit(b,-1,key)
	}
	function pickBench() {
		let best=null,bd=14
		for (const e of ctx.furniture?.entries || [])if (e.item?.id==="bench") {
			const d=Math.hypot(e.item.x-player.position.x,e.item.z-player.position.z)
			if (d<bd) {bd=d; best= {x: e.item.x,z: e.item.z,r: e.item.rot || 0,portable: false}; }
		}
		if (best)return best
		const f=new Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y))
		for (const a of [0,0.6,-0.6,1.2,-1.2,Math.PI])for (const dist of [1.6,2.4,1.1]) {
			const dir=f.clone().applyAxisAngle(new Vector3(0,1,0),a),x=player.position.x+dir.x*dist,z=player.position.z+dir.z*dist
			if ([-0.8,0,0.8].every((s) => ctx.clear(x+s,z)) && ctx.clear(x,z+0.9))return {x,z,r: 0,portable: true}
		}
		return {x: player.position.x,z: player.position.z-1.2,r: 0,portable: true}
	}
	function goSit(b,s,key) {
		const fw=new Vector3(Math.sin(b.r),0,Math.cos(b.r)),rt=new Vector3(Math.cos(b.r),0,-Math.sin(b.r))
		const spot=new Vector3(b.x,0,b.z).addScaledVector(rt,0.38*s)
		seat= {spot,front: spot.clone().addScaledVector(fw,0.8),r: b.r,until: clock+9,sat: false,key}
		ctx.goTo(seat.front)
	}
	function seatTick(dt) {
		if (!seat)return
		if (!seat.sat) {
			seat.still=moving ? 0: (seat.still || 0)+dt
			if ((seat.still>0.35 && player.position.distanceTo(seat.front)<1.4) || clock>seat.until) {
				seat.sat=true
				player.position.copy(seat.spot); player.rotation.y=seat.r
				mine.play("sit", {bench: true})
				send({a: "act",k: "sit",bench: 1})
			}
			return
		}
		if (!mine.busy) {
			const b=benches.get(seat.key)
			if (b?.mine) {toys.removeBench(seat.key); benches.delete(seat.key); send({a: "bench",id: seat.key,off: 1}); }
			seat=null
		}
	}

	let game=null
	function startGame(id,kind,lead) {
		game= {with: id,kind,n: 0,holder: lead ? "me": id,idle: 0}
		if (lead) {toys.hold(player,kind); send({a: "toy",k: kind,with: id}); }
		gamePill()
	}
	function gamePill() {
		if (!game)return
		const n=nameOf(game.with),mineNow=game.holder==="me"
		const count=!game.n ? "": " · "+(game.n===1 ? two(...T.n1Catch): two(`${game.n} catches`,`${game.n} atrapadas`))
		pill((mineNow ? two(`Your turn to throw to ${n}`,`Te toca lanzar a ${n}`): two(`${n} has it`,`${n} la tiene`))+count,
			[...(mineNow ? [[two(...T.throw),throwToy]]: []),[two(...T.stop),() => endGame(true)]],"game")
	}
	function throwToy() {
		if (!game || game.holder!=="me")return
		const f=friends.get(game.with)
		if (!f)return endGame(false)
		face(game.with)
		mine.play("point")
		game.holder="air"; game.idle=0
		send({a: "toss",k: game.kind,to: game.with,n: game.n})
		toys.toss(player,f.body,game.kind,() => {if (game) {game.holder=game.with; gamePill(); } })
		gamePill()
	}
	function endGame(tell) {
		if (!game)return
		if (tell)send({a: "toss",end: 1,to: game.with})
		toys.drop(player)
		const f=friends.get(game.with)
		if (f)toys.drop(f.body)
		if (game.n)store?.stat("catchBest",game.n,"max")
		game=null; clearPills()
	}
	function onToss(from,d) {
		const f=friends.get(from)
		if (!f)return
		if (d.end) {if (game?.with=== from) {toast(two(`${nameOf(from)} stopped playing`,`${nameOf(from)} dejó de jugar`)); endGame(false); } toys.drop(f.body); return; }
		const target=d.to===me ? player: friends.get(d.to)?.body
		if (!target)return
		toys.toss(f.body,target,d.k,() => {
			if (target===player && game?.with=== from) {
				game.n=d.n+1; game.holder="me"; game.idle=0
				toys.hold(player,game.kind)
				mine.play("cheer"); send({a: "act",k: "cheer"})
				if (game.n%5===0)toast(two(`${game.n} catches in a row!`,`¡${game.n} atrapadas seguidas!`))
				gamePill()
			} else if (target!==player)toys.hold(target,d.k)
		})
	}
	function gameTick(dt) {
		if (!game)return
		game.idle+=dt
		if (game.idle>45) {toast(two(...T.letSPlay)); endGame(true); }
	}

	const night=() => !!ctx.timeOfDay?.()?.isNight
	let lastLaunch=-9,recent=[],finaleAt=-99
	function launch(force) {
		if (!night()) {toast(two(...T.fireworksComeOut)); return false; }
		if (clock-lastLaunch<2.5)return false
		lastLaunch=clock
		const f=new Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y))
		const x=player.position.x+f.x*1.3,z=player.position.z+f.z*1.3,s=(Math.random()*1000)|0
		send({a: "fw",x: +x.toFixed(2),z: +z.toFixed(2),s})
		fire("me",x,z,s)
		store?.stat("fireworks")
		return true
	}
	function fire(who,x,z,s) {
		toys.launcher(x,z)
		toys.firework(x,z,s)
		recent=recent.filter((r) => clock-r.at<6)
		const other=recent.find((r) => r.who!==who)
		recent.push({who,at: clock,x,z})
		if (other && clock-finaleAt>10) {
			finaleAt=clock
			setTimeout(() => toys.firework((x+other.x)/2,(z+other.z)/2-1,s+7,true),1300)
			toast(two(...T.fireworksTogether))
		}
	}

	const flood=new Map()
	function receive({ from,ev,data}) {
		if (ev!==EV || !UID.test(String(from)) || muted(from))return
		const d=readSoc(data,me)
		if (!d || d.key!==room())return
		const now=clock,fl=flood.get(from) || {n: 0,at: now}
		if (now-fl.at>1) {fl.n=0; fl.at=now; }
		if (++fl.n>10)return
		flood.set(from,fl)
		scan()
		const f=friends.get(from)
		if (!f && d.a!=="bench")return
		const near=(x,z,r) => f && Math.hypot(f.body.position.x-x,f.body.position.z-z)<=r
		if (d.a==="bench" && !d.off && !near(d.x,d.z,8))return
		if (d.a==="fw" && !near(d.x,d.z,6))return
		switch(d.a) {
			case "act":
				if (d.k==="stop")f.poser.stop()
				else {
					f.poser.play(d.k, {bench: d.bench,with: d.with})
					if (pending?.lead && pending.id=== from && d.with===me) {face(from); play(pending.k, {with: from }); pending=null; }
				}
				break
			case "ask": onAsk(from,d); break
			case "yes": case "no": onAnswer(from,d); break
			case "hands":
				if (d.with)pairs.set(from,d.with); else pairs.delete(from)
				if (!d.with && hands?.with=== from) {toast(two(`${nameOf(from)} let go`,`${nameOf(from)} se soltó`)); letGo(false); }
				break
			case "bench":
				if (d.off) {if (benches.get(d.id)?.from === from) {toys.removeBench(d.id); benches.delete(d.id); } break; }
				if (d.p) {toys.bench(d.id,d.x,d.z,d.r); benches.set(d.id, { from,x: d.x,z: d.z,r: d.r,at: clock}); }
				if (waitBench?.from === from && d.with===me) {waitBench=null; goSit(d,1,d.id); }
				break
			case "toss": onToss(from,d); break
			case "toy": toys.hold(f.body,d.k); break
			case "fw": fire(from,d.x,d.z,d.s); break
			case "note": if (ctx.island==="home" && !ctx.visit)refreshMail(); break
		}
	}
	if (RT?.listen)off.push(RT.listen((e) => {if (e.type==="msg")receive(e); else if (e.type==="presence")scan(); }))
	function menu(id) {
		if (!friends.has(id) || ctx.busy)return
		const n=nameOf(id),b=(k,en,es,act) => `<button type="button" class="soc-act" data-action="${act}">${svg(PEOPLE[k] || "",26)}<span>${two(en,es)}</span></button>`
		const box=ctx.card(view(views.menu,b("follow","Follow","Seguir","follow"),b("hands","Hold hands","Tomarse de la mano","hands"),ICONS.high5,two(...T.highFive),ICONS.hug,two(...T.hug),b("sit","Sit together","Sentarse juntos","sit"),b("ball","Play catch","Jugar a la pelota","ball"),b("disc","Flying disc","Disco volador","disc"),b("photo","Group photo","Foto en grupo","photo"),night() ? b("fw","Fireworks together","Fuegos artificiales juntos","fw"): ""),Object.fromEntries(["follow","hands","hi5","hug","sit","ball","disc","photo","fw"].map((k) => [k,(btn,dlg) => {
			dlg.close()
			if (k==="follow")startFollow(id)
			else if (k==="photo") {camera.open(); }
			else ask(id,k)
		}])))
		box.classList.add("soc-card")
		box.querySelector(".soc-name").textContent=n
	}

	const bar=el.querySelector(".isle-tools")
	const open=document.createElement("button")
	open.type="button"; open.className="soc-open"
	open.setAttribute("aria-expanded","false"); open.setAttribute("aria-controls","socPanel")
	open.setAttribute("aria-label",two(...T.movesAndPhotos)); open.title=open.getAttribute("aria-label")
	open.innerHTML=ICON
	const panel=document.createElement("section")
	panel.className="soc-panel"; panel.id="socPanel"; panel.hidden=true
	panel.setAttribute("aria-label",two(...T.moves))
	panel.innerHTML=view(views.panel,two(...T.moves),two(...T.close),Object.keys(MOVES).map((k) => `<button type="button" data-move="${k}" title="${two(MOVES[k][0],MOVES[k][1])}">${ICONS[k]}<span>${two(MOVES[k][0],MOVES[k][1])}</span></button>`).join(""),svg(PEOPLE.photo),two(...T.photoMode),svg(PEOPLE.fw),two(...T.fireworks),two(...T.friendsHere));
	(bar || el).append(open)
	el.append(panel)
	function show(on) {
		panel.hidden=!on; open.setAttribute("aria-expanded",String(on))
		el.classList.toggle("soc-on",on)
		if (on) {
			const fw=panel.querySelector("[data-soc=fw]")
			fw.disabled=!night()
			fw.title=night() ? "": two(...T.afterSunset)
			const list=here(),who=panel.querySelector(".soc-who"),chips=who.querySelector(".soc-chips")
			who.hidden=!list.length; chips.innerHTML=""
			for (const f of list) {const c=document.createElement("button"); c.type="button"; c.dataset.friend=f.id; c.textContent=f.name; chips.append(c); }
		}
	}
	open.addEventListener("click",(e) => {e.stopPropagation(); show(panel.hidden); }, {signal: ctx.signal})
	panel.addEventListener("click",(e) => {
		const b=e.target.closest("button")
		if (!b)return
		if (b.classList.contains("soc-x"))return show(false)
		if (b.dataset.move) {show(false); return play(b.dataset.move); }
		if (b.dataset.friend) {show(false); return menu(b.dataset.friend); }
		if (b.dataset.soc==="photo") {show(false); return camera.open(); }
		if (b.dataset.soc==="fw") {show(false); return launch(); }
	}, {signal: ctx.signal})
	panel.addEventListener("keydown",(e) => {e.stopPropagation(); if (e.key==="Escape") {show(false); open.focus(); } }, {signal: ctx.signal})
	const pills=document.createElement("div")
	pills.className="soc-pills"; pills.setAttribute("aria-live","polite")
	el.append(pills)
	function pill(text,buttons=[],kind="") {
		pills.innerHTML=""
		const p=document.createElement("div"); p.className="soc-pill"+(kind ? " "+kind: "")
		const t=document.createElement("span"); t.textContent=text; p.append(t)
		for (const [label,fn] of buttons) {const b=document.createElement("button"); b.type="button"; b.textContent=label; b.onclick=(e) => {e.stopPropagation(); fn(); }; p.append(b); }
		pills.append(p)
	}
	function clearPills() {
		pills.innerHTML=""
		if (game)gamePill()
		else if (hands)pill(two(`Holding hands with ${nameOf(hands.with)}`,`De la mano con ${nameOf(hands.with)}`),[[two(...T.letGo),() => letGo(true)]])
	}
	const toast=t => ctx.api.toast?.(escapeHtml(t))
	let photo
	const camera= {
		async open() {
			const {photoMode}=await import("./socialPhoto.js")
			if (ctx.signal.aborted)return
			photo??=photoMode(ctx, {play,stop: stopMine,here,askAll,store})
			if (!photo.active)photo.open()
		},
		close() {photo?.close(); },
		get active() {return !!photo?.active; },
		get filter() {return photo?.filter; }
	}
	el.addEventListener("click",(e) => {
		const b=e.target.closest?.('[data-eco="camera"]')
		if (!b)return
		e.stopPropagation(); e.preventDefault()
		el.querySelector(".phone-hide")?.click()
		setTimeout(() => camera.open(),60)
	}, {capture: true,signal: ctx.signal})
	const owner=ctx.island==="home" ? (ctx.visit?.id || (window.POCO_CLOUD?.user?.()?.id??null)): null
	let stand=null,unread=0,mailTag=null
	const mailboxes=(ctx.furniture?.entries || []).filter((e) => e.item?.id==="mailbox")
	if (ctx.island==="home") {
		const spot=[[2.2,0.2],[-2.2,0.2],[2.7,1.3],[-2.7,1.3],[1.7,2.3],[-1.7,2.3]]
			.map(([x,z]) => [cottageDoor.x+x,cottageDoor.z+z]).find(([x,z]) => ctx.clear(x,z) && ctx.clear(x+0.5,z) && ctx.clear(x-0.5,z))
		if (spot) {
			toys.loading.then(() => {
				if (ctx.signal.aborted)return
				stand=toys.place("social_book",spot[0],spot[1],-0.5)
				const block= {x: spot[0],z: spot[1],r: 0.45}
				ctx.colliders?.push(block)
				off.push(() => {const i=ctx.colliders?.indexOf(block); if (i>=0)ctx.colliders.splice(i,1); stand?.removeFromParent(); })
				off.push(ctx.tap(stand,() => {guestbook(); return true; },two(...T.guestbook), {range: 4.5,height: 1.6}))
			})
		}
		for (const e of mailboxes)off.push(ctx.tap(e.root,() => mailbox(),"", {hidden: true}))
		ctx.mailbox=mailbox
		off.push(() => {if (ctx.mailbox===mailbox)delete ctx.mailbox; })
		if (!ctx.visit)refreshMail()
	}
	async function refreshMail() {
		if (!store?.notes.ready || ctx.visit)return
		try {unread=await store.notes.unread(); } catch (e) {unread=0; }
		if (ctx.signal.aborted)return
		mailTag?.(); mailTag=null
		const box=mailboxes[0]?.root
		if (unread && box)mailTag=ctx.tap(box,() => mailbox(),two(unread===1 ? "1 letter": `${unread} letters`,unread===1 ? "1 carta": `${unread} cartas`), {hidden: true,height: 1.5,range: 12})
	}
	off.push(() => mailTag?.())
	function mailbox() {
		if (!owner)return false
		if (ctx.visit) {write("mail"); return true; }
		if (!unread)return false
		letters()
		return true
	}
	function lines(list,empty) {
		const ol=document.createElement("ol"); ol.className="soc-notes"
		if (!list.length) {const li=document.createElement("li"); li.className="soc-empty"; li.textContent=empty; ol.append(li); }
		for (const n of list) {
			const li=document.createElement("li"),who=document.createElement("b"),body=document.createElement("span")
			who.textContent=n.mine ? two("You","Tú"): nameOf(n.author); body.textContent=n.body
			li.append(who,body)
			if (!ctx.visit || n.mine) {const x=document.createElement("button"); x.type="button"; x.className="soc-rm"; x.dataset.note=n.id; x.setAttribute("aria-label",two(...T.remove)); x.textContent="×"; li.append(x); }
			ol.append(li)
		}
		return ol
	}
	async function guestbook() {
		if (!owner)return
		const visiting=!!ctx.visit,name=visiting ? String(ctx.visit.name || "").slice(0,40): ""
		const box=ctx.card(`<div class="soc-book"><h3>${two(...T.guestbook)}</h3><p class="soc-sub"></p><div class="soc-list"><p class="soc-empty">${two(...T.loading)}</p></div>
      ${visiting ? view(views.write,store?.notes.GUEST || 120,two(...T.yourLine),two(...T.signTheGuestbook),two(...T.sign),two(...T.leaveALetter)): `<button type="button" class="btn small alt" data-action="letters">${two(...T.letters)}</button>`}</div>`,
			{letter: (b,d) => {d.close(); write("mail"); },letters: (b,d) => {d.close(); letters(); } })
		box.classList.add("soc-card")
		box.querySelector(".soc-sub").textContent=visiting ? two(`Leave a line for ${name}`,`Deja un mensaje para ${name}`): two(...T.linesYourFriends)
		hookForm(box,"guest")
		await fill(box,"guest")
	}
	async function fill(box,kind) {
		const list=box.querySelector(".soc-list")
		if (!store?.notes.ready) {list.innerHTML=""; list.append(lines([],two(...T.theGuestbookNeeds))); return; }
		try {
			const rows=await store.notes.list(owner,kind)
			if (!box.isConnected)return
			list.innerHTML=""
			list.append(lines(rows,kind==="guest" ? two(...T.noLinesYet): two(...T.noLetters)))
		} catch (e) {
			list.innerHTML=""; list.append(lines([],two(...T.couldnTLoad)))
		}
		list.onclick=async (e) => {
			const x=e.target.closest("[data-note]")
			if (!x || !confirm(two(...T.removeThis)))return
			try {await store.notes.remove(x.dataset.note); x.closest("li").remove(); } catch (er) {toast(two(...T.couldnTRemove)); }
		}
	}
	function hookForm(box,kind) {
		const form=box.querySelector("form.soc-write")
		if (!form)return
		const input=form.querySelector("input,textarea")
		form.addEventListener("keydown",(e) => e.stopPropagation())
		form.addEventListener("submit",async (e) => {
			e.preventDefault()
			if (!store?.notes.ready)return toast(two(...T.thatNeedsAn))
			const text=input.value,btn=form.querySelector("button")
			btn.disabled=true
			try {
				await store.notes.write(owner,kind,text)
				input.value=""
				send({a: "note",k: kind})
				toast(kind==="mail" ? two(...T.letterDelivered): two(...T.signed))
				if (kind==="mail")box.close(); else fill(box,kind)
			} catch (er) {
				toast(er.why==="empty" ? two(...T.writeSomethingFirst): er.why==="long" ? two(...T.thatSToo)
					: er.status===429 ? two(...T.slowDownWait): two(...T.couldnTSend))
			} finally {btn.disabled=false; }
		})
	}
	function write(kind) {
		const name=String(ctx.visit?.name || "").slice(0,40)
		const box=ctx.card(view(views.letters,two(...T.aLetter),store?.notes.MAIL || 280,two(...T.yourLetter),two(...T.writeYourLetter),two(...T.send)))
		box.classList.add("soc-card")
		box.querySelector(".soc-sub").textContent=two(`Only ${name} can read it.`,`Solo ${name} puede leerla.`)
		hookForm(box,kind)
	}
	async function letters() {
		const box=ctx.card(`<div class="soc-book"><h3>${two(...T.yourLetters)}</h3><div class="soc-list"><p class="soc-empty">${two(...T.loading)}</p></div></div>`)
		box.classList.add("soc-card")
		await fill(box,"mail")
		try {await store?.notes.markRead(); } catch {}
		unread=0; mailTag?.(); mailTag=null
	}

	// Three announces avatars as they enter and leave the scene, even if the
	// presence message preceded their GLB. No polling the entire scene while idle.
	const changed=({child}) => {if (child.name.startsWith("friend_"))scan(); }
	for (const event of ["childadded","childremoved"]) {
		scene.addEventListener(event,changed)
		off.push(() => scene.removeEventListener(event,changed))
	}
	scan()
	let moving=false
	const was=player.position.clone()
	function tick(dt) {
		clock+=dt
		if (!friends.size && !mine.busy && !mine.rest && !seat && !pending && !hands &&
				!follow && !game && !prompt && !asking && !waitBench && !links.size && !benches.size &&
				!toys.busy && !fx.count && panel.hidden)return
		moving=player.position.distanceToSquared(was)>.002**2
		was.copy(player.position)
		if (mine.looping && mine.at && player.position.distanceTo(mine.at)>0.08 && !(seat && !seat.sat))stopMine()
		if (mine.busy || mine.rest)mine.tick(dt)
		for (const f of friends.values()) {
			if (f.poser.looping && f.poser.at) {if (f.poser.t<1)f.poser.at.copy(f.body.position); else if (f.body.position.distanceTo(f.poser.at)>0.12)f.poser.stop(); }
			if (f.poser.busy || f.poser.rest)f.poser.tick(dt)
		}
		if (asking && clock>asking.until) {asking=null; clearPills(); toast(two(...T.noAnswerThis)); }
		if (prompt && clock>prompt.until)clearPrompt()
		if (waitBench && clock>waitBench.until)waitBench=null
		for (const [k,b] of benches)if (!b.mine && clock-b.at>180) {toys.removeBench(k); benches.delete(k); }
		if (pending)pendingTick()
		if (hands)handsTick(dt)
		if (follow)followTick(dt)
		if (seat)seatTick(dt)
		if (game)gameTick(dt)
		linksTick()
		if (toys.busy || toys.benches.size)toys.tick(dt)
		if (fx.count)fx.tick(dt)
		if (panel.hidden===false && ctx.busy)show(false)
	}

	function dispose() {
		if (hands)send({a: "hands",with: null})
		if (game)send({a: "toss",end: 1,to: game.with})
		if (mine.busy)send({a: "act",k: "stop"})
		mine.reset()
		for (const f of friends.values()) {f.untap?.(); f.poser.reset(); }
		friends.clear()
		camera.close()
		off.forEach((fn) => {try {fn(); } catch {} })
		for (const m of links.values())m.removeFromParent()
		linkGeo.dispose(); linkMat.dispose()
		toys.dispose(); fx.dispose()
		open.remove(); panel.remove(); pills.remove()
		el.classList.remove("soc-on","soc-photo")
		if (window.__soc?.ctx===ctx)delete window.__soc
	}

	window.__soc= {
		ctx,play,ask,launch,menu,camera,guestbook,letters,write,
		get mine() {return mine.k; },get friends() {return [...friends.values()].map((f) => ({id: f.id,move: f.poser.k,held: toys.holding(f.body)})); },
		get hands() {return hands && {...hands}; },get pairs() {return Object.fromEntries(pairs); },get game() {return game && {...game}; },
		get seat() {return seat && {sat: seat.sat,x: +seat.spot.x.toFixed(2),z: +seat.spot.z.toFixed(2)}; },get benches() {return benches.size; },
		get fx() {return fx.count; },get shows() {return toys.busy; },get links() {return [...links.values()].filter((m) => m.visible).length; },
		get prompt() {return pills.textContent; },get stand() {return !!stand; },get unread() {return unread; },get follow() {return follow; }
	}
	return {tick,dispose}
}
