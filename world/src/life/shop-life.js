import dataTable from "./data/shop-life.json"
const {T}=dataTable
export function shopLife(ctx,doors,loadRoom,dispose) {
	const engine=window.POCO_LIFE_SHOPS,es=ctx.island==="es"
	let room,release,check=0
	function refresh() {
		for (const info of engine.list(ctx.island))doors.get(info.id)?.update(info)
		if (es && room && !engine.isOpen(room.id)) {
			leave()
			ctx.api.toast?.(ctx.two(...T.closingTimeSee))
		}
	}
	function leave() {
		room?.dispose()
		room=null
		release?.()
		release=null
	}
	async function select(id,door) {
		if (room || ctx.busy || ctx.paused)return
		if (!engine.isOpen(id))return engine.open(id)
		release=ctx.pause()
		const dismiss=ctx.say(door,ctx.two(...T.opening),8000)
		try {
			const [asset, {interior}]=await Promise.all([ctx.load(es ? "life/es-shops.glb": "life/en-shops.glb"),loadRoom()])
			if (ctx.signal.aborted)return
			if (!engine.isOpen(id))return engine.open(id)
			room=interior(ctx,asset.scene,engine.view(id),leave)
		} catch (error) {
			console.error("Shop interior",error)
			ctx.api.toast?.(ctx.two(...T.couldnTOpen))
		} finally {
			dismiss()
			if (!room)leave()
		}
	}
	window.addEventListener("poco:time-of-day",refresh, {signal: ctx.signal})
	return {
		select,refresh,
		tick(dt,now) {
			if (now>=check) {check=now+(es ? 5: 10); refresh(); }
			if (room)return room.tick(dt,now)

		},
		dispose() {
			leave()
			for (const door of doors.values())door.dispose()
			dispose?.()
		}
	}
}
