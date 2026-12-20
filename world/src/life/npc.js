import dataTable from "./data/npc.json"
const {T}=dataTable

const pair=([en,es]) => ({en,es})
export function schedule(lines,count=4) {
	const [morning,afternoon,evening,night=evening]=lines.slice(0,count).map(pair)
	return {morning:[morning],afternoon:[afternoon],evening:[evening],night:[night],greeting:lines.slice(count).map(pair)}
}
export function village(ctx) {

	function add(body,opts,role,personality,lines) {
		const {id,name}=opts
		if (role)window.POCO_LIFE_NPC?.register({id,name,island:ctx.island,role:pair(role),personality,lines})
		const object=ctx.npc(body,opts)

		return object
	}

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
	const speak=(text) => (who?.say ? who.say(prefix+text,ms): ctx.say(who,prefix+text,ms))
	if (!N) {
		const text=fallback || ctx.two(...T.helloNiceTo)
		return {id,text,card: "",hearts: 0,quest: null,dismiss: speak(text)}
	}
	const r=N.talk(id, {timeOfDay: timeTopic(ctx),weather})
	const dismiss=speak(r.text)
	const Q=quests && window.POCO_LIFE_QUESTS,q=Q && Q.forNpc?.(id)
	// A second deliberate press opens quests or friendship choices.
	if (card && who && r.card) {
		const quest=q && q.state!=="done"
		const more=who.followUp={label:quest ? ctx.two("View quest","Ver misión") : ctx.two("Friendship","Amistad"),
			run:()=>quest ? Q.open(id) : ctx.card(r.card)}
		setTimeout(()=>{if(who.followUp===more)delete who.followUp},ms+3000)
	}
	return {...r,quest: q || null,dismiss}
}
