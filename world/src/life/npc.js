import dataTable from "./data/npc.json"
const {T}=dataTable
import {CanvasTexture,Sprite,SpriteMaterial,SRGBColorSpace} from "three"
const pair=([en,es]) => ({en,es})
export function schedule(lines,count=4) {
	const [morning,afternoon,evening,night=evening]=lines.slice(0,count).map(pair)
	return {morning:[morning],afternoon:[afternoon],evening:[evening],night:[night],greeting:lines.slice(count).map(pair)}
}
export function village(ctx) {
	const marks=[]
	function add(body,opts,role,personality,lines,height=2.1) {
		const {id,name}=opts
		if (role)window.POCO_LIFE_NPC?.register({id,name,island:ctx.island,role:pair(role),personality,lines})
		const object=ctx.npc(body,opts)
		if (role && height)marks.push({id,object,height})
		return object
	}
	add.markers=() => questMarkers(ctx,marks)
	return add
}

const PHASE= {dawn: "morning",day: null,golden: "afternoon",dusk: "evening",night: "night"}
export function timeTopic(ctx) {
	const t=ctx.timeOfDay?.()
	if (!t)return undefined
	return PHASE[t.phase]??(t.morning ? "morning": "afternoon")
}

export function chat(ctx,who,id, {weather,card=true,quests=true,fallback,prefix="",ms=3500}= {}) {
	const N=window.POCO_LIFE_NPC
	const bubble=(text) => (who?.say ? who.say(prefix+text,ms): ctx.say(who,prefix+text,ms))
	if (!N) {
		const text=fallback || ctx.two(...T.helloNiceTo)
		return {id,text,card: "",hearts: 0,quest: null,dismiss: bubble(text)}
	}
	const r=N.talk(id, {timeOfDay: timeTopic(ctx),weather})
	const dismiss=bubble(r.text)
	const Q=quests && window.POCO_LIFE_QUESTS,q=Q && Q.forNpc?.(id)
	if (card && q && q.state!=="done")Q.open(id)
	else if (card && r.card)ctx.card(r.card)
	return {...r,quest: q || null,dismiss}
}

const art=new Map()
function texture(state) {
	if (art.has(state))return art.get(state)
	const Q=window.POCO_LIFE_QUESTS,canvas=document.createElement("canvas")
	canvas.width=68; canvas.height=78
	const tex=new CanvasTexture(canvas)
	tex.colorSpace=SRGBColorSpace
	const svg=Q && Q.marker ? Q.marker(state,68): ""
	if (svg) {
		const img=new Image()
		img.onload=() => {canvas.getContext("2d").drawImage(img,0,0,68,78); tex.needsUpdate=true; }
		img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg.includes("xmlns") ? svg: svg.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"'))
	}
	art.set(state,tex)
	return tex
}
export function questMarkers(ctx,list) {
	if (!window.POCO_LIFE_QUESTS || !list?.length)return {refresh() {},dispose() {} }
	const marks=list.filter((v) => v && v.object).map((v) => {
		const sprite=new Sprite(new SpriteMaterial({transparent: true,depthWrite: false}))
		sprite.name="quest_marker_"+v.id
		sprite.scale.set(0.42,0.48,1)
		sprite.position.y=(v.height || 2.1)+0.42
		sprite.visible=false
		sprite.renderOrder=5
		v.object.add(sprite)
		return {...v,sprite,state: null}
	})
	function refresh() {
		const Q=window.POCO_LIFE_QUESTS
		for (const m of marks) {
			const q=Q && Q.forNpc(m.id),state=q && q.state!=="done" ? q.state: null
			if (state===m.state)continue
			m.state=state
			m.sprite.visible=!!state
			if (state) {m.sprite.material.map=texture(state); m.sprite.material.needsUpdate=true; }
		}
	}
	refresh()
	// Quest actions emit immediately. Check for midnight on long visits.
	const midnight=setInterval(refresh,60000)
	const off=ctx.reduce ? null : ctx.onTick((dt,t) => {
		for (const m of marks)if (m.sprite.visible && ctx.inView(m.object.position,3))
			m.sprite.position.y=(m.height || 2.1)+.42+Math.sin(t*2.4+m.id.length)*.05
	})
	addEventListener("poco:quests",refresh)
	function dispose() {
		clearInterval(midnight)
		off?.()
		removeEventListener("poco:quests",refresh)
		for (const m of marks) {m.sprite.removeFromParent(); m.sprite.material.dispose(); }
	}
	ctx.signal?.addEventListener("abort",dispose, {once: true})
	return {refresh,dispose}
}
