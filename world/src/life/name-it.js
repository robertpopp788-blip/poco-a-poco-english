import dataTable from "./data/name-it.json"
const {T,views}=dataTable
import {view} from "./helpers.js"
import {DoubleSide,Mesh,MeshBasicMaterial,Object3D,RingGeometry,Vector3} from "three"
import SPOTS from "./name-it-spots.json"
const NEAR=14,QUIZ_NEAR=9,SKIP=new Set(["sea","cloud","island","star","ground","prop","grass","sand"])
const css=views.style
const TAG_ICON=views.tag
const SAY_ICON=views.sound
import {escapeHtml as esc,visible} from "./helpers.js"
export function install(ctx) {
	const N=window.POCO_LIFE_NAME_IT
	if (!N || !ctx.el || !ctx.scene || ctx.island==="deep-sea")return
	const {el,scene,signal}=ctx
	const island=ctx.island,learn=N.learning(ctx.side)
	const two=(en,es) => ctx.two ? ctx.two(en,es): en
	const st=() => N.state() || {}
	if (!document.getElementById("ni-css")) {
		const style=document.createElement("style")
		style.id="ni-css"; style.textContent=css
		document.head.append(style)
	}

	const btn=document.createElement("button")
	btn.type="button"; btn.className="ni-btn"
	btn.innerHTML=TAG_ICON+`<span>Name it${ctx.lang==="bi" ? "<small>Nómbralo</small>": ""}</span>`
	const bar=document.createElement("div")
	bar.className="ni-bar"; bar.hidden=true
	const layer=document.createElement("div")
	layer.className="ni-layer"
	const tagEl=document.createElement("div")
	tagEl.className="ni-tag"; tagEl.hidden=true
	layer.append(tagEl)
	el.append(layer,bar,btn)
	let on=false,tagAt=null,tagEnd=0,shown=null
	function setOn(v) {
		on=!!v
		const s=st()
		if (s) {s.on=on; ctx.save?.(); }
		btn.setAttribute("aria-pressed",String(on))
		btn.title=on ? two(...T.turnOffName): two(...T.nameEverythingYou)
		if (!on) {stopGame(); hideTag(); }
		drawBar()
		place?.()
	}
	btn.addEventListener("click",e => {e.stopPropagation(); setOn(!on); }, {signal})
	function drawBar(extra) {
		if (!on) {bar.hidden=true; return; }
		bar.hidden=false
		if (game) {
			const goal=N.label(game.key,learn)
			const ask=game.mode==="quiz" ? esc(two(...T.whatSThis))
				: learn==="en" ? `Find the <b lang="en">${esc(goal.big)}</b>${ctx.lang==="bi" ? ` <small>· ${esc("Búscalo")}</small>`: ""}`: `Find: <b lang="es">${esc(goal.big)}</b>`
			bar.innerHTML=view(views.goal,ask,game.hint && game.mode==="find" ? ` <small>(${esc(goal.small)})</small>`: "",game.n+1,game.round.size,extra ? `<span>${extra}</span>`: "",game.mode==="find" ? `<button type="button" class="ni-alt" data-ni="hear">${esc(two(...T.hearIt))}</button>
        <button type="button" class="ni-alt" data-ni="hint">${esc(two(...T.hint))}</button>`: "",esc(two(...T.skip)),esc(two(...T.stop)))
			return
		}
		bar.innerHTML=view(views.prompt,esc(two(...T.tapAnythingTo)),esc(two(...T.findIt)),esc(two(...T.whatSThis)),esc(two(...T.myWords)))
	}
	bar.addEventListener("click",e => {
		const b=e.target.closest("[data-ni]")
		if (!b)return
		e.stopPropagation()
		const k=b.dataset.ni
		if (k==="find")startGame("find")
		else if (k==="quiz")startGame("quiz")
		else if (k==="list")showList()
		else if (k==="stop")stopGame(true)
		else if (k==="skip")skip()
		else if (k==="hear" && game)speakKey(game.key)
		else if (k==="hint" && game)hint()
	}, {signal})
	function speakKey(key,slow) {
		const l=N.label(key,learn)
		if (l)N.speak(l.say,l.lang,slow)
	}
	function showTag(key,point) {
		const l=N.label(key,learn)
		if (!l)return
		const link=N.link(key,learn)
		const from =link.board ? two(...T.onYourWord): link.lesson ? two(...T.fromYourLessons): ""
		tagEl.className="ni-tag"+(l.g ? " ni-"+l.g: "")
		tagEl.innerHTML=`${l.g ? `<span class="ni-g">${l.g==="f" ? "femenino": "masculino"}</span>`: ""}
      <span class="ni-w"><b lang="${learn}">${esc(l.big)}</b><button type="button" class="ni-say" aria-label="${esc(two(...T.sayItAgain))}">${SAY_ICON}</button></span><small>${esc(l.small)}</small>${from ? `<i>${esc(from)}</i>`: ""}`
		tagEl.querySelector(".ni-say").onclick=e => {e.stopPropagation(); speakKey(key,true); }
		tagAt=point.clone(); tagEnd=performance.now()+5200; shown=key
		tagEl.hidden=false
		speakKey(key)
	}
	function hideTag() {tagEl.hidden=true; tagAt=null; shown=null; }

	const probe=new Object3D()
	probe.name="name_it_probe";
	(ctx.root || scene).add(probe)
	const mine=o => o===probe || o===ring
	let casting=false
	probe.raycast=(ray,out) => {
		if (!on || casting || ctx.busy)return
		casting=true
		try {
			const hit=ray.intersectObjects(scene.children,true).find(h => !mine(h.object) && visible(h.object,scene))
			if (hit)out.push({...hit,distance: Math.max(0,hit.distance-1e-3)})
		} finally {casting=false; }
	}
	const local=new Vector3()
	const toRoot=p => (ctx.root ? ctx.root.worldToLocal(local.copy(p)): local.copy(p))
	function petWord(o) {
		const pk=o?.userData?.look?.pk || (o===ctx.pet ? window.POCO_APP?.look?.().pk: null)
		return N.fromId(pk) || "rabbit"
	}
	let cropSizes=null,cropLoad=null
	function loadCrops() {
		cropLoad||=ctx.load?.("farms.glb").then(m => {
			if (signal.aborted || !m?.scene)return
			const seen=new Map()
			m.scene.traverse(o => {
				if (!o.isMesh || !o.geometry?.index)return
				const k=N.fromName(o.name) || N.fromId(o.name),sig=o.geometry.attributes.position.count+":"+o.geometry.index.count
				if (k)seen.set(sig,seen.has(sig) && seen.get(sig)!==k ? null: k)
			})
			cropSizes=seen
		}).catch(() => {})
	}
	function plotWord(hit) {
		if (!cropSizes)loadCrops()
		try {
			const gid=hit.object.getGeometryIdAt(hit.batchId),range=hit.object.getGeometryRangeAt(gid)
			return cropSizes?.get(range.vertexCount+":"+range.indexCount) || null
		} catch (e) {return null; }
	}
	const props=(SPOTS[island] || []).map(([k,x,z,r]) => ({key: N.fromProp(SPOTS.kinds[k]),kind: SPOTS.kinds[k],x,z,r})).filter(p => p.key)
	// A tap high up (above 1.6 m) is never on something low, and a tree's crown reaches about a metre past its trunk:
	// a crown hit counts for the tree, even with a string of flags or a bench under it.
	const CROWN=new Set(["tree","palm","pine","blossom"]),LOW=new Set(["agave","bench","bush","flowers","rock","duck","pond","pool","canal","lake","rowboat"])
	function propAt(p) {
		const high=p.y>1.6
		let best=null,score=1.25
		for (const s of props) {
			if (high && LOW.has(s.kind))continue
			const crown=high && CROWN.has(s.kind)
			const d=Math.hypot(s.x-p.x,s.z-p.z)/(s.r+(crown ? 1.2: .45))*(crown ? .6: 1)
			if (d<score) {score=d; best=s; }
		}
		return best?.key || null
	}
	function furnitureAt(p) {
		let best=null,d0=1e9
		for (const e of ctx.furniture?.entries || []) {
			const d=Math.hypot(e.root.position.x-p.x,e.root.position.z-p.z)
			if (d<(e.def?.r || .6)+.6 && d<d0) {d0=d; best=e; }
		}
		return best ? N.fromId(best.def?.id): null
	}
	const GUIDE= {en: "rabbit",geo: "parrot",es: "axolotl"}
	function wordOf(hit) {
		const p=toRoot(hit.point)
		for (let o=hit.object; o && o!==scene; o=o.parent) {
			if (o===ctx.player)return window.POCO_APP?.me?.()==="boy" ? "boy": "girl"
			if (o===ctx.pet || o.name==="visit_host_pet" || /^friend_pet_/.test(o.name))return petWord(o)
			if (o.name==="guide")return GUIDE[island] || "rabbit"
			if (o.name==="farm_plots" && o.isBatchedMesh)return plotWord(hit) || "soil"
			if (o.userData?.farm && !o.userData.place)return N.fromId(o.userData.farm)
			const k=N.resolve([{name: o.name,place: o.userData?.place}],island)
			if (k==="prop")return propAt(p)
			if (k)return k
			if (o.isInstancedMesh)return furnitureAt(p)
		}
		const big=hit.object.geometry?.boundingSphere?.radius>40
		return big && hit.point.y<.3 ? "sea": null
	}
	const untap=ctx.tap(probe,hit => {
		if (!on || !hit)return false
		const key=wordOf(hit)
		if (!key || key==="ground")return false
		N.tapped(key)
		if (game?.mode==="find")return found(key,hit.point),true
		showTag(key,hit.point)
		return true
	},"", {hidden: true,direct:true})
	function nearby(range) {
		const me=ctx.player.position,out=[]
		const add=(key,x,z,r=.6) => {
			if (!key || SKIP.has(key) || !N.word(key))return
			const d=Math.hypot(x-me.x,z-me.z)
			if (d<range && d>.5)out.push({key,x,z,r,d})
		}
		for (const s of props)add(s.key,s.x,s.z,s.r)
		for (const e of ctx.furniture?.entries || [])add(N.fromId(e.def?.id),e.root.position.x,e.root.position.z,e.def?.r || .6)
		const root=ctx.root || scene,w=new Vector3()
		const what=o => o && N.resolve([{name: o.name,place: o.userData?.place}],island)
		const real=k => k && k!=="prop" && k!=="ground"
		root.traverse(o => {
			if (o===ctx.player || o===ctx.pet || o===probe || !o.visible)return
			const k=what(o);
			// Only the outermost node of a thing: a building's meshes all carry its place.
			if (!real(k) || (o.parent!==root && real(what(o.parent))))return
			o.getWorldPosition(w); root.worldToLocal(w)
			add(k,w.x,w.z,o.userData?.place ? 2: .7)
		})
		return out
	}

	let ring=null
	function markAt(spot) {
		if (!ring) {
			ring=new Mesh(new RingGeometry(.82,1,40),new MeshBasicMaterial({color: 0xffc300,transparent: true,opacity: .9,side: DoubleSide,depthWrite: false}))
			ring.rotation.x=-Math.PI/2; ring.renderOrder=2

			ring.name="name_it_marker";
			(ctx.root || scene).add(ring)
		}

		ring.visible=!!spot
		if (!spot)return
		const r=Math.min(3.2,spot.r+.35)
		ring.scale.setScalar(r)
		ring.position.set(spot.x,.07,spot.z)

	}

	let game=null
	function pickSpot(range,avoid) {
		let list=nearby(range)
		if (!list.length)list=nearby(range*2)
		if (!list.length)return null
		const keys=[...new Set(list.map(s => s.key))]
		const fresh=keys.filter(k => !avoid.includes(k))
		const pool=fresh.length ? fresh: keys
		const right=st().right || {}
		const unseen=pool.filter(k => !right[learn+":"+k])
		const from =unseen.length && Math.random()<.7 ? unseen: pool
		const key= from[Math.floor(Math.random()* from.length)]
		return list.filter(s => s.key===key).sort((a,b) => a.d-b.d)[0]
	}
	function startGame(mode) {
		stopGame()
		game= {mode,round: N.round(learn,ctx.side),n: 0,asked: []}
		next()
	}
	function next() {
		if (!game)return
		const spot=pickSpot(game.mode==="find" ? NEAR: QUIZ_NEAR,game.asked)
		if (!spot) {
			stopGame()
			ctx.api?.toast?.(two(...T.walkSomewhereWith))
			return
		}
		Object.assign(game, {key: spot.key,spot,tries: 0,hint: false,t0: performance.now()})
		game.asked.push(spot.key)
		hideTag()
		if (game.mode==="find") {
			markAt(null)
			drawBar()
			const l=N.label(spot.key,learn)
			if (ctx.pet)ctx.say(ctx.pet,learn==="en" ? `Find the ${l.big}!`: `¡Busca ${l.big}!`,3500)
			speakKey(spot.key)
		} else {
			markAt(spot)
			drawBar()
			ask()
		}
	}
	function stopGame(finish) {
		if (finish && game?.round.asked)return endRound()
		game=null
		markAt(null)
		drawBar()
	}
	function skip() {
		if (!game)return
		record(false)
		after()
	}
	function hint() {
		if (!game)return
		game.hint=true
		if (game.mode==="find")markAt(game.spot)
		drawBar()
	}
	function record(ok) {
		const quiz=game.mode==="quiz"
		const {fresh}=N.answer(game.key,learn,ok, {ms: quiz ? performance.now()-game.t0: 0,hint: game.hint,easy: !quiz})
		game.round.add(ok,ok && fresh)
	}
	function after() {
		if (!game)return
		game.n++
		if (game.round.asked>=game.round.size)return endRound()
		next()
	}
	function found(key,point) {
		if (!game)return
		if (key===game.key) {
			record(game.tries===0)
			showTag(key,point)
			drawBar(two("Yes!","¡Sí!"))
			game.busy=true
			setTimeout(() => {if (game && !signal.aborted) {game.busy=false; after(); } },1600)
			return
		}
		if (game.busy)return
		game.tries++
		showTag(key,point)
		const goal=N.label(game.key,learn),that=N.label(key,learn)
		if (ctx.pet)ctx.say(ctx.pet,learn==="en" ? `That's the ${that.big}. Find the ${goal.big}.`: `That's ${that.big}. Find ${goal.big}.`,3500)
		if (game.tries>=2 && !game.hint)hint()
	}
	function ask() {
		const l=N.label(game.key,learn)
		const question=game.question= {},live=(dialog) => dialog.open && game?.question===question
		const box=ctx.card(view(views.quiz,esc(two(...T.whatSThis)),esc(learn==="en" ? two(...T.typeItsName): "Type its name in Spanish. Add el or la if you know it."),learn,esc(two(...T.yourAnswer)),esc(two(...T.check)),esc(two(...T.hint)),esc(two(...T.iDonT)),game.n+1,game.round.size), {
			check: (b,dialog) => live(dialog) && check(dialog,l),
			hint: (b,dialog) => {
				if (!live(dialog))return
				game.hint=true
				const w=learn==="en" ? l.big: N.word(game.key).bare
				dialog.querySelector(".ni-fb").textContent=two(`It starts with "${w.slice(0,2)}"`,`Empieza con "${w.slice(0,2)}"`)+` (${l.small})`
				dialog.querySelector("input").focus()
			},
			pass: (b,dialog) => live(dialog) && reveal(dialog,l,false),
			next: (b,dialog) => {if (!live(dialog))return; dialog.close(); after(); }
		})
		if (!box)return
		const input=box.querySelector("input")
		input.addEventListener("keydown",e => {if (e.key==="Enter") {e.preventDefault(); box.querySelector("[data-action=check],[data-action=next]")?.click(); } })
		box.addEventListener("close",() => {if (game?.question===question && !game.answered)stopGame(); }, {once: true})
		game.answered=false
		setTimeout(() => input.focus(),50)
	}
	function check(dialog,l) {
		const input=dialog.querySelector("input"),r=N.check(input.value,game.key,learn)
		const fb=dialog.querySelector(".ni-fb")
		if (r==="empty") {fb.textContent=two(...T.typeAnAnswer); return; }
		if (r==="close" && !game.tries) {
			game.tries++
			fb.className="ni-fb ni-no"
			fb.textContent=two(...T.soCloseCheck)
			return
		}
		const ok=N.counts(r) && !game.tries
		if (!N.counts(r) && !game.tries && r!=="article") {
			game.tries++
			fb.className="ni-fb ni-no"
			fb.textContent=two(...T.notThatOne)
			return
		}
		reveal(dialog,l,N.counts(r),ok,r)
	}
	function reveal(dialog,l,right,first=right,r) {
		if (game.answered)return
		game.answered=true
		record(!!first)
		speakKey(game.key)
		const note=r==="accent" ? "Watch the accent:": r==="article" ? (l.g==="f" ? "It's la, not el:": "It's el, not la:"): right ? two("Yes!","¡Sí!"): two("It's","Es")
		const q=dialog.querySelector(".ni-q")
		q.querySelector(".ni-row").innerHTML=`<button type="button" data-action="next">${esc(two(...T.next))}</button>`
		const fb=q.querySelector(".ni-fb")
		fb.className="ni-fb ni-ans "+(right ? "ni-ok": "ni-no")
		fb.innerHTML=`${esc(note)} <b lang="${learn}">${esc(l.big)}</b> <small>${esc(l.small)}</small>`
		q.querySelector("input").disabled=true
		q.querySelector("[data-action=next]").focus()
	}
	function endRound() {
		const g=game
		game=null
		markAt(null); drawBar()
		if (!g)return
		const html=g.round.finish()
		ctx.card(view(views.answer,esc(two(...T.roundDone)),esc(two(`${g.round.right} of ${g.round.asked} right on the first try`,`${g.round.right} de ${g.round.asked} bien al primer intento`)),html || (ctx.side==="en" && g.round.asked<g.round.size ? `<small>${esc(two(`Finish all ${g.round.size} to earn carrots.`,`Termina las ${g.round.size} para ganar zanahorias.`))}</small>`: ""),esc(two(...T.playAgain)),esc(two(...T.done))),
		{again: (b,dialog) => {dialog.close(); startGame(g.mode); } })
		window.POCO_APP?.save?.()
	}
	function showList() {
		const list=N.listHtml(learn)
		ctx.card(`<div class="ni-q"><b style="font-size:1.15rem">${esc(two(...T.myWords))}</b>
      ${list || `<span>${esc(two(...T.tapThingsOn))}</span>`}</div>`)
	}

	const P=new Vector3()
	function place() {
		const box=el.getBoundingClientRect(),ui=el.querySelector(".isl-ui"),tools=el.querySelector(".isle-tools")
		const top=ui ? ui.getBoundingClientRect().bottom-box.top: 56
		const bottom=tools && tools.offsetHeight ? box.bottom-tools.getBoundingClientRect().top: 70
		btn.style.top=Math.round(top+8)+"px"
		bar.style.bottom=Math.round(bottom+10)+"px"
		el.querySelector(".isl-help")?.classList.toggle("gone",on || el.querySelector(".isl-help").classList.contains("gone"))
	}
	setOn(!!st().on)
	const resize=new ResizeObserver(place)
	for (const node of [el,...el.querySelectorAll(".isl-ui,.isle-tools")])resize.observe(node)
	place()
	window.__nameIt= {get on() {return on; },get shown() {return shown; },nearby,
		get game() {return game && {mode: game.mode,key: game.key,n: game.n,x: game.spot.x,z: game.spot.z,r: game.spot.r}; } }
	return {
		tick() {
			const busy=ctx.busy
			if (btn.hidden!==busy) {
				btn.hidden=layer.hidden=busy
				bar.hidden=busy || !on
			}
			if (busy)return
			if (!tagAt || tagEl.hidden)return
			if (performance.now()>tagEnd && !(game && shown===game.key && game.busy))return hideTag()
			P.copy(tagAt); P.y+=.5; P.project(ctx.camera)
			if (Math.abs(P.x)>1.1 || Math.abs(P.y)>1.1 || P.z>1) {tagEl.style.visibility="hidden"; return; }
			tagEl.style.visibility=""
			const w=el.clientWidth,h=el.clientHeight,half=tagEl.offsetWidth/2+8,tall=tagEl.offsetHeight
			let top=(1-P.y)/2*h-6
			// No room above (a treetop near the top of the screen): the card hangs under the thing, from its foot, not over it.
			const below=top-tall<70
			if (below) {P.copy(tagAt); P.y=0; P.project(ctx.camera); top=Math.min(h-tall-150,(1-P.y)/2*h+14); }
			tagEl.classList.toggle("ni-below",below)
			tagEl.style.left=Math.round(Math.max(half,Math.min(w-half,(P.x+1)/2*w)))+"px"
			tagEl.style.top=Math.round(Math.max(below ? 70: tall+70,top))+"px"
		},
		dispose() {
			resize.disconnect()
			untap?.()
			btn.remove(); bar.remove(); layer.remove()
			probe.removeFromParent()
			if (ring) {ring.removeFromParent(); ring.geometry.dispose(); ring.material.dispose(); }
			window.speechSynthesis?.cancel?.()
			if (window.__nameIt?.nearby===nearby)delete window.__nameIt
		}
	}
}
