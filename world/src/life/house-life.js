import dataTable from "./data/house-life.json"
const {fixtures,books,T,views}=dataTable
import {view} from "./helpers.js"
import {Group,Vector3} from "three"
import {paint} from "../jobArt.js"
const gold=0xffce47,cream=0xfff5d7
const blue=0x83e3ef,rose=0xe5576b
const drawRows=rows=>kit=>{for(const [key,...args] of rows)kit[key](...args); }
function curtain(parent,x,y,z,width,height,side) {
	const cloth=paint(parent,"house_curtain",({box,oval})=>{
		for(let i=0;i<7;i++) {
			const u=side*(i+.5)*width/7
			const c=i%2 ? 0xf77f82: rose
			box(c,u,0,i%2*.024,width/7+.01,height,.07)
			oval(c,u,-height/2,.01,width/12,.09,.063)
			oval(cream,u,height*.34,.06,.046,.046,.024)
			box(gold,u,-height*.4,.068,width/7+.01,.045,.016)
		}
	})
	cloth.position.set(x,y,z)
	return cloth
}

const cardStyle=views.style
function menu(ctx,onDismiss) {
	const {two,api}=ctx,catalog=window.ISLAND_CATALOG
	const guest={}
	const state=()=>ctx.visit?guest:((window.POCO_APP.S.life??= {})["house-life"]??= {})
	const button=(id,label)=>`<button type="button" data-action="${id}">${label}</button>`
	let dialog,cleanup
	function show(title,body,actions={},onClose) {
		cleanup?.()
		cleanup=onClose
		const box=dialog=ctx.card(`<style>${cardStyle}</style><section class="hl"><h3>${title}</h3>${body}</section>`,actions,()=>{
			if(dialog===box){cleanup?.(); cleanup=null; dialog=null; onDismiss();}
		})
		return box
	}
	const row=(...buttons)=>'<div class="row">'+buttons.join("")+'</div>'
	function story(i=state().story || 0) {
		const [title,text]=books[i%books.length]
		const turn=dir=>{
			const next=(i+dir+books.length)%books.length
			state().story=next
			if(!ctx.visit)ctx.save()
			story(next)
		}
		show(two(...title),`<div class="paper"><p>${text[0]}</p>${ctx.lang==="bi" ? '<p lang="es">'+text[1]+'</p>': ""}</div>`+
			row(button("back",two(...T.previous)),button("next",two(...T.nextStory))),
			{back:()=>turn(-1),next:()=>turn(1)})
	}
	function pantry() {
		const items=catalog.items,stock=api.eco.inv
		const ingredients=new Set(items.flatMap(it=>Object.keys(it.recipe || {})))
		const list=filter=>items.filter(it=>stock[it.id]>0 && filter(it)).map(it=>
			`<div class="stock"><img alt="" src="art/items/${it.id}.png">${two(it.en,it.es)} <b>×${Number(stock[it.id])}</b></div>`).join("")
		const dishes=list(it=>it.cat==="dish"),produce=list(it=>it.cat==="produce" || ingredients.has(it.id))
		show(two(...T.pantry),`<b>${two(...T.dishes)}</b>${dishes || '<p>'+two(...T.nothingCookedYet)+'</p>'}
      <b>${two(...T.ingredients)}</b>${produce || '<p>'+two(...T.bringInA)+'</p>'}`+
			row(button("cook",two(...T.cook))),{cook:(_,box)=>{box.close(); api.kitchen();}})
	}
	function keyboard(guitar=false) {
		const names=guitar ? ["Am","C","Dm","F","G","Em"]: ["Do","Re","Mi","Fa","Sol","La","Si","Do’"]
		const keys=names.map((name,n)=>`<button class="note" data-action="key" data-n="${n}">${name}</button>`).join("")
		const played=[]
		show(guitar?two(...T.guitar):two(...T.piano),
			'<output>'+two(...T.playATune)+'</output>'+row(keys)+
			row(button("again",two(...T.replay)),button("swap",guitar?two(...T.piano):two(...T.guitar))),{
				key:(b,box)=>{
					const n=Number(b.dataset.n)
					if(played.length===8)played.shift()
					played.push(n)
					box.querySelector("output").textContent=played.map(n=>names[n]).join(" · ")
				},
				again:(_,box)=>{
					const keys=box.querySelectorAll(".note");
					(played.length ? played: [0,2,4,2,0]).forEach((n,i)=>
						keys[n].animate([{background:"#ffc153"}, {background:"#ffe0b0"}],{delay:i*300,duration:300}))
				},
				swap:()=>keyboard(!guitar)
			})
	}
	function radio(jukebox=false) {
		const actions={}
		const music=window.POCO_LIFE_SOUND?.music
		const choices=(music?.stations?.() || []).map(({id,name,es},i)=>{
			actions["track"+i]=(_,box)=>{
				music.play(id)
				box.querySelector("output").textContent=two(name,es)
				for (const end of ["x1","x2"])box.querySelector(".dial").setAttribute(end,46+i*69)
			}
			return button("track"+i,two(name,es))
		})
		show(jukebox?two(...T.jukebox):two(...T.islandRadio),
			view(views.radio,two(...T.pickARecord))+row(...choices),actions)
	}
	function tv(i=0) {
		const scenes=[
			[two(...T.harborNews),two(...T.theFerryIs),
				views.ship],
			[two(...T.moonPatrol),two(...T.aLittleWhale),
				views.fish]
		]
		const [title,line,art]=scenes[i]
		show(title,view(views.tv,i?"#322b68":"#96ddeb",art,line)+
			row(button("channel",two(...T.nextShow)),button("radio",two(...T.radio))),{
				channel:()=>tv(1-i),radio:()=>radio()
			})
	}
	function photos(i=0) {
		const e=api.eco
		const gallery=(window.POCO_LIFE_SOCIAL?.album?.list?.() || [])
			.filter(p=>/^data:image\/jpeg;base64,/.test(p?.thumb))
		const fish=catalog.offshore.filter(f=>e.offshore?.records?.[f.id])
		const total=fish.length+gallery.length,snapshot=gallery[i-fish.length]
		const f=fish[i],record=f && e.offshore.records[f.id]
		const photo=f ? view(views.album,record.night?"#252950":"#67caca",f.back,f.flank,f.back,two(f.en,f.es),Number(record.kg)):
			'<p>'+two(...T.bringACatch)+'</p>'
		const frame=snapshot ? views.snapshot+
			'<output>'+(snapshot.with?.length ? two(...T.withFriends):two(...T.islandPhoto))+'</output>': photo
		const box=show(two(...T.islandMemories),frame+row(
			total>1 ? button("next",two(...T.nextPicture)): "",
			button("album",two(...T.album)),button("friends",two(...T.friends))),{
				next:()=>photos((i+1)%total),album:(_,box)=>{
					box.close()
					if(snapshot && window.POCO_LIFE_SOCIAL?.page)window.POCO_LIFE_SOCIAL.page()
					else window.POCO_SHOP.album()
				},
				friends:(_,box)=>{box.close();api.friends();}
			})
		if(snapshot)box.querySelector(".snapshot").src=snapshot.thumb
	}

	function sketch() {
		const box=show(two(...T.drawingDesk),
			'<canvas width="630" height="295" style="background:#ffefcd;touch-action:none;width:100%"></canvas>'+
			row(button("ink",two(...T.changeColor)),button("clear",two(...T.erase))),{
				ink:b=>{pen.strokeStyle=colors[++i%colors.length]; b.style.background=pen.strokeStyle;},
				clear:()=>pen.clearRect(0,0,630,295)
			})
		const canvas=box.querySelector("canvas"),pen=canvas.getContext("2d"),colors=["#11676b","#bc3654","#764da2","#97510c"]
		let i=0
		pen.lineWidth=9; pen.lineCap="round"; pen.strokeStyle=colors[i]
		function point(e) {
			const r=canvas.getBoundingClientRect()
			return [(e.clientX-r.left)*630/r.width,(e.clientY-r.top)*295/r.height]
		}
		canvas.onpointerdown=e=>{
			canvas.setPointerCapture(e.pointerId)
			pen.beginPath(); pen.moveTo(...point(e)); pen.lineTo(...point(e)); pen.stroke()
		}
		canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)) {pen.lineTo(...point(e)); pen.stroke();} }
	}

	function game(pool) {
		let total=0,throws=0,frame=0
		const title=pool?two(...T.cornerPocket):two(...T.threeDarts)
		const help=pool?two(...T.tapTheFar):
			two(...T.tapTheBullseye)
		const art=pool?views.pool:
			`<rect width="300" height="154" rx="18" fill="#1b5859"/>
      ${[69,54,40,27,14].map((r,i)=>`<circle cx="150" cy="77" r="${r}" fill="${i%2?"#ffefce":"#ce4252"}"/>`).join("")}
      <path d="M150 9V145M82 77H218" stroke="#5f273777"/>`
		show(title,view(views.scoreboard,help,title,art,pool?1:30)+row(button("reset",two(...T.playAgain)),button("return",two(...T.tavern))),
			{reset:()=>game(pool),return:tavern,aim:(b,box,e)=>{
				const svg=b.querySelector("svg"),out=box.querySelector("output")
				const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
				if(!e.detail) {p.x=pool?280:150; p.y=pool?41:77;}
				if(!pool) {
					const d=Math.hypot(p.x-150,p.y-77)
					total+=d>69?0:Math.max(2,10-2*Math.floor(d/14))
					svg.insertAdjacentHTML("beforeend",view(views.target,p.x,p.y))
					out.textContent=++throws+" / 3 · "+total+" / 30"
					b.disabled=throws===3
					return
				}
				const a=Math.atan2(p.y-109,Math.max(1,p.x-30)),dx=Math.cos(a),dy=Math.sin(a)
				const along=125*dx-34*dy,cross=125*dy+34*dx
				const hit=along>0 && Math.abs(cross)<20
				const dist=hit?along-Math.sqrt(400-cross*cross):Math.min(248/dx,dy>0?22/dy:-88/dy)
				const x=30+dist*dx,y=109+dist*dy
				const ux=(155-x)/20,uy=(75-y)/20
				const travel=hit?Math.min(ux>0?126/ux:-133/ux,uy>0?57/uy:-53/uy):0
				const win=hit && Math.hypot(155+travel*ux-281,75+travel*uy-22)<19
				b.disabled=true
				const start=performance.now()
				function roll(now) {
					const t=ctx.reduce?2:Math.min(2,(now-start)/380)
					for(const [selector,cx,cy] of [[".cue",30+(x-30)*Math.min(t,1),109+(y-109)*Math.min(t,1)],
						[".red",155+ux*travel*Math.max(0,t-1),75+uy*travel*Math.max(0,t-1)]]) {
						const ball=svg.querySelector(selector)
						ball.setAttribute("cx",cx);ball.setAttribute("cy",cy)
					}
					if(t<2)frame=requestAnimationFrame(roll)
					else {
						if(win)svg.querySelector(".red").remove()
						out.textContent=win?two(...T.inThePocket):two(...T.tryADifferent)
					}
				}
				roll(start)
			}},()=>cancelAnimationFrame(frame))
	}
	function tavern() {
		show(two(...T.moonriseTavern),row(
			button("juke",two(...T.jukebox)),button("darts",two(...T.darts)),button("pool",two(...T.pool)),
			button("crew",two(...T.crewOutings))),{
				juke:()=>radio(true),darts:()=>game(false),pool:()=>game(true),
				crew:(_,box)=>{box.close();window.POCO_JOBS.page();}
			})
	}
	return {show,row,button,story,sketch,tv,keyboard,radio,pantry,photos,tavern,state,dispose(){cleanup?.();cleanup=null;}}
}

import {savePose as restorePose} from "./helpers.js"
export function install(ctx) {
	const {island,root,api,player,pet,reduce,two}=ctx
	if(!["home","tavern","house","bunkhouse"].includes(island))return
	let seat
	function stand() {seat?.();seat=null;}
	const ui=menu(ctx,stand)
	const {show,button,row}=ui
	const dispose=ui.dispose
	if(island==="home" || island==="tavern") {
		const buildings=root.getObjectByName("crew_buildings")
		if(!buildings)return
		let bar,off
		function sync(){
			const next=buildings.getObjectByName("tavern")
			if(next===bar)return
			off?.(); bar=next
			if(bar)off=ctx.tap(bar,ui.tavern,two("Tavern","Taberna"))
		}
		sync()
		buildings.addEventListener("childadded",sync)
		buildings.addEventListener("childremoved",sync)
		return {dispose(){
			buildings.removeEventListener("childadded",sync)
			buildings.removeEventListener("childremoved",sync)
			off?.(); dispose()
		}}
	}

	const art=new Group(),curtains=[],registrations=[]
	art.name="house_life"
	root.add(art)
	const bunks=island==="bunkhouse"
	const entries=bunks?[]:ctx.furniture.entries
	let clockNight=ctx.timeOfDay().isNight,shut=clockNight,action
	let lastEntries=[],lastBeds,lamp,counter,unregisterCounter,hush,checkCounter=0
	const labels={house_tv:two("Watch TV","Ver tele"),house_vanity:two("Wash","Lavarse"),house_petbed:two("Pet care","Cuidar"),
		house_music:two("Play music","Tocar música"),window:two("Curtains","Cortinas"),house_curtain:two("Curtains","Cortinas"),woodwork:two("House","Casa")}
	const tap=(obj,fn,hidden=false,label=labels[obj.name],reach)=>registrations.push(ctx.tap(obj,(hit)=>{action?.stop();return fn(hit);},label,{hidden,reach,
		accept:obj.name==="woodwork" ? ({point:p})=>p.y>=1.08 && !(p.x<-4.6 && Math.abs(p.z-2.25)<1.1):null,
		near:obj.name==="woodwork" || obj.name==="pine_panelling" ? -1 : 1.65}))
	function forItem(e) {
		const {id,use,hang,en,es}=e.def
		const labels={floorlamp:["Switch light","Cambiar luz"],bookshelf:["Read","Leer"],fridge:["Pantry","Despensa"],
			stove:["Cook","Cocinar"],dresser:["Wardrobe","Armario"],clock:["Check time","Ver la hora"],
			picture:["Photos","Fotos"],desk:["Draw","Dibujar"],plantpot:["Water","Regar"],sit:["Sit","Sentarse"],sleep:["Nap","Dormir"]}
		const name=labels[id] || labels[use] || ["Use "+en,"Usar "+es]
		tap(e.root,()=>useItem(e),true,two(...name),hang ? 3.9 : 3.2)
	}
	function speaker(obj,en,es) {
		hush?.()
		hush=ctx.say(obj,two(en,es),2100)
	}
	const roomLight=root.children.find(c=>c.isPointLight)
	const noLightsOff={}
	const lights=()=> (ctx.visit?ui.state():window.POCO_APP.S.life?.["house-life"])?.off || noLightsOff
	function switchLight(id,obj) {
		const saved=ui.state(),off=saved.off??= {}
		if(off[id])delete off[id]; else off[id]=true
		if(!ctx.visit)ctx.save()
		speaker(obj,...(off[id]?["Lights out","Luces apagadas"]:["Lights on","Luces encendidas"]))
	}
	function chime(obj) {
		const hour=Math.round(ctx.timeOfDay().hour*60)%1440
		hush?.()
		hush=ctx.say(obj,Math.floor(hour/60)+":"+String(hour%60).padStart(2,"0")+" · "+two(...T.dingDong))
	}
	function tidy() {
		for(const off of registrations.splice(0))off()
		for(const m of art.children){m.geometry.dispose();m.material.dispose();}
		art.clear(); curtains.length=0
	}
	function hold(obj,duration,animate,finish) {
		action?.stop()
		const release=ctx.pause(),restore=restorePose(obj)
		const parent=obj.parent
		let elapsed=0
		function stop(){
			const p=obj.parent!==parent && obj.position.clone()
			restore(); if(p)obj.position.copy(p)
			finish?.();release();action=null
		}
		action={stop,tick(dt,t){
			elapsed+=dt
			if(elapsed>=duration || ctx.busy)return stop()
			animate(elapsed,t)
		}}
	}
	function rest(obj,def) {
		const sleep=def.use==="sleep",height=sleep?1.19:def.seat
		const release=ctx.pause(),restore=restorePose(player)
		player.position.copy(obj.localToWorld(new Vector3(0,height,sleep?.62:.16)))
		player.rotation.set(sleep?-Math.PI/2:-.13,obj.rotation.y,0,"YXZ")
		player.scale.y*=sleep?.85:.77
		seat=()=>{restore();release();}
		if(!sleep) {
			show(two(...T.makeYourselfAt),
				row(button("tv",two(...T.watchTV)),button("radio",two(...T.listenToThe)),button("read",two("Read","Leer"))),
				{tv:()=>ui.tv(),radio:()=>ui.radio(),read:()=>ui.story()})
		} else {
			const box=show(two(...T.aLittleNap),row(button("wake",two(...T.wakeUp))),{wake:(_,b)=>b.close()})
			const fade=document.createElement("div")
			fade.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:2;background:#241a59;opacity:.2"
			ctx.el.append(fade)
			if(!reduce)fade.animate([{opacity:0},{opacity:.58},{opacity:0}],{duration:3400})
			const start=performance.now(),off=ctx.onTick((dt,t)=>{
				if(performance.now()-start>3500)box.close()
			})
			box.addEventListener("close",()=>{off();fade.remove();},{once:true})
		}
	}
	function burst(at,color) {
		if(reduce)return
		const splash=paint(art,"house_splash",({oval})=>{
			for(let i=0;i<9;i++)oval(i%3?color:cream,Math.sin(i*2.4)*.46,.3+Math.cos(i)*.21,Math.cos(i*2.4)*.43,.055,.091,.055)
		})
		splash.position.copy(at)
		let age=0
		const off=ctx.onTick(dt=>{
			age+=dt
			if(age>.9 || !splash.parent) {
				off()
				if(splash.parent){splash.removeFromParent();splash.geometry.dispose();splash.material.dispose();}
				return
			}
			splash.scale.set(age*1.6,1-age,age*1.6)
			splash.position.y=at.y+Math.sin(age*3.5)*.74
		})
	}
	function petTime(obj,sleep=false) {
		if(!pet.visible)return speaker(obj,"Your companion is with the crew.","Tu compañero está con el equipo.")
		const end=obj.position.clone().setY(0)
		if(!sleep) {
			const best=ctx.map.route(pet.position,end)[0]
			if(best)end.copy(best)
			else end.copy(pet.position)
		}
		const ball=!sleep && paint(art,"toy_ball",({oval,loop})=>{
			oval(rose,0,0,0,.17);loop(gold,0,0,0,.168,.028,Math.PI/2)
		})
		const cancel=reduce ? null: ctx.walk(pet,end,{speed:4})
		let landing,landedAt
		const hidden=ctx.room.book?.visible
		if(hidden)ctx.room.book.visible=false
		speaker(obj,...(sleep?["Time to curl up.","Hora de acurrucarse."]:["Catch!","¡Atrápala!"]))
		hold(pet,6,(age,t)=>{
			const moving=ctx.walking(pet)
			if(reduce)pet.position.copy(end)
			if(moving)pet.position.y=reduce?0:.13*Math.abs(Math.sin(t*12))
			else if(sleep) {
				if(!landing) {landing=pet.position.clone();landedAt=age;}
				const progress=reduce?1:Math.min(1,(age-landedAt)/.42)
				pet.position.lerpVectors(landing,end,progress)
				if(progress<1) {
					pet.position.y+=.28*progress+.66*Math.sin(Math.PI*progress)
					return
				}
				pet.position.y=.28;pet.scale.y=.68
				pet.rotation.set(.18,.45,-.28,"YXZ")
			} else {
				pet.rotation.set(.05,.59,reduce?0:.12*Math.sin(t*8),"YXZ")
				pet.position.y=reduce?0:.32*Math.abs(Math.cos(t*4))
			}
			if(ball)ball.position.set(pet.position.x+.31,.54+(reduce?.26:.88*Math.abs(Math.sin(t*4))),pet.position.z+.32)
		},()=>{
			cancel?.()
			if(hidden && pet.parent===root)ctx.room.book.visible=true
			if(ball){ball.removeFromParent();ball.geometry.dispose();ball.material.dispose();}
		})
	}
	function wash(obj,mirror=false) {
		if(mirror)return window.POCO_SHOP.wardrobe()
		const splash=()=>{burst(obj.localToWorld(new Vector3(0,-.2,.49)),blue);}
		splash()
		show(two(...T.washstand),row(button("splash",two(...T.splash)),button("mirror",two(...T.mirror)),button("bath",two(...T.bubbleBath))),{
			mirror:(_,box)=>{box.close();window.POCO_SHOP.wardrobe();},
			splash,bath:(_,box)=>{
				box.close()
				for(let i=0;i<4;i++)burst(player.position.clone().add(new Vector3(Math.sin(i)*.35,i*.25,.14)),i%2?cream:blue)
				speaker(player,"So many bubbles!","¡Cuántas burbujas!")
			}
		})
	}
	function useItem(e) {
		const {root:obj,def,item}=e
		if(def.use==="sleep" || def.use==="sit")return rest(obj,def)
		switch(def.id) {
			case "floorlamp": return switchLight("lamp-"+item.uid,obj)
			case "bookshelf": return ui.story()
			case "fridge": return ui.pantry()
			case "stove": return api.kitchen?.()
			case "dresser": return window.POCO_SHOP.wardrobe()
			case "toybox": return petTime(obj)
			case "clock": return chime(obj)
			case "picture": case "portrait_flower": return ui.photos()
			case "desk": return ui.sketch()
			case "aquarium":
				burst(obj.position.clone().setY(1.1),blue)
				return ui.photos()
			case "plantpot":
				burst(obj.position.clone().setY(.6),blue)
				return speaker(obj,"A drink for my fern.","Agüita para mi helecho.")
			case "rug": case "pondrug":
				speaker(obj,"Dance break!","¡A bailar!")
				return hold(player,2.3,(s)=>{
					player.position.copy(obj.position)
					player.position.y=reduce?.05:.05+.23*Math.abs(Math.sin(s*9))
					if(!reduce)player.rotation.y=s*5
				})
			case "table":
				return show(two(...T.teaForTwo),row(button("tea",two(...T.pourTea)),
					button("food",two(...T.pantry)),button("read",two(...T.readTogether))),{
					tea:(_,b)=>{b.close();burst(obj.position.clone().setY(.8),cream);speaker(obj,"Careful, it’s hot!","¡Cuidado, está caliente!");},
					food:ui.pantry,read:()=>ui.story()
				})
			default: return ctx.say(obj,two(def.en,def.es))
		}
	}

	function windowTap() {
		shut=!shut
		speaker(player,...(shut?["Curtains closed","Cortinas cerradas"]:["Curtains open","Cortinas abiertas"]))
	}
	function addDrapes(x,y,z,w,h) {
		for(const side of [-1,1]){
			const mesh=curtain(art,x-side*w,y,z,w,h,side)
			curtains.push(mesh)
			mesh.scale.x=shut?1:.08
			tap(mesh,windowTap)
		}
	}
	function extras() {
		const occupied=entries.filter(e=>e.def.hang)
		const walls=[[2.15,-4.5],[3.96,-4.5],[-5,-1.46],[-5,.29],[-5,-3.46],[-3.91,-4.5]]
		for(const name of ["tv","vanity","music"]) {
			const at=walls.findIndex(([x,z])=>occupied.every(e=>Math.hypot(x-e.item.x,z-e.item.z)>e.def.r+.86) &&
				entries.every(e=>!["bookshelf","fridge"].includes(e.def.id) || Math.hypot(x-e.item.x,z-e.item.z)>1.48))
			if(at===-1)break
			const [x,z]=walls.splice(at,1)[0]
			const mesh=paint(art,"house_"+name,drawRows(fixtures[name]))
			mesh.position.set(x,2.48,z)
			mesh.rotation.y=x===-5?Math.PI/2:0
			if(name==="tv")tap(mesh,hit=>mesh.worldToLocal(hit.point.clone()).x>.47?ui.radio():ui.tv())
			else if(name==="vanity")tap(mesh,hit=>wash(mesh,hit.point.y>2.38))
			else tap(mesh,hit=>ui.keyboard(hit.point.y>2.46))
		}
		const spot=[[3.73,-3.27],[3.81,3.47],[-2.05,-.84],[-1.31,3.34],[2.23,3.48],[-3.92,-.52],[-.36,-3.42],[3.92,-.64],[-2.96,.65]]
			.find(([x,z])=>ctx.map.allowed(x,z,{r:.77}) && entries.every(e=>!e.def.rug || Math.hypot(x-e.item.x,z-e.item.z)>e.def.r+.5))
		if(spot) {
			const mat=paint(art,"house_petbed",drawRows(fixtures.petbed))
			mat.position.set(spot[0],.012,spot[1])
			tap(mat,()=>petTime(mat,true))
		}
	}
	function houseMenu() {
		show(two(...T.inTheCottage),row(
			button("light",two(...T.lights)),button("curtains",two(...T.curtains)),button("wash",two(...T.washUp)),
			button("tv",two("TV","Tele")),button("radio",two(...T.radio)),button("music",two(...T.playMusic)),
			button("fridge",two(...T.pantry)),button("frame",two(...T.photos)),button("book",two(...T.stories))),{
			light:(_,box)=>{box.close();switchLight("room",player);},
			curtains:(_,box)=>{box.close();windowTap();},
			wash:()=>wash(art.getObjectByName("house_vanity") || player),tv:()=>ui.tv(),radio:()=>ui.radio(),music:()=>ui.keyboard(),
			fridge:ui.pantry,frame:()=>ui.photos(),book:()=>ui.story()
		})
	}
	function refresh(){
		action?.stop(); tidy()
		if(bunks) {
			addDrapes(-3.127,2.53,-3.09,.94,1.62)
			addDrapes(3.127,2.53,-3.09,.94,1.62)
			const wall=root.getObjectByName("pine_panelling")
			lamp=root.getObjectByName("lanterns")
			tap(wall,({point:p})=>{
				if(Math.abs(p.x)>4.35 && p.z>-1) {burst(p,blue);return speaker(player,"Fresh water for the plants.","Agua fresca para las plantas.");}
				if(Math.abs(p.x)>1.38)return windowTap()
				if(p.y>2.25)return chime(player)
				if(p.y>1.25)return switchLight("bunks",player)
				return window.POCO_SHOP.wardrobe()
			})
			tap(lamp,({point:p})=>Math.abs(p.x)>1.4?windowTap():switchLight("bunks",player))
			lastBeds=ctx.room.beds.children[0]
			tap(ctx.room.beds,hit=>{
				let bed=hit.object
				while(bed.parent && bed.parent!==ctx.room.beds)bed=bed.parent
				const n=ctx.room.beds.children.indexOf(bed)
				const occupant=window.POCO_JOBS.beds().find(c=>c.bed===n)
				const type=window.POCO_PETS.types.get(occupant?.pet)
				const title=type?two(type.en,type.es):two(...T.freeBed)
				show(title,row(button("lullaby",two(...T.lullaby)),button("jobs",two(...T.roomAndBoard))),{
					lullaby:(_,b)=>{b.close();window.POCO_LIFE_SOUND?.music?.play("lullaby");burst(bed.position.clone().setY(.9),gold);},
					jobs:(_,b)=>{b.close();window.POCO_JOBS.page();}
				})
			})
		} else {
			lastEntries=entries.slice()
			for (const e of entries)forItem(e)
			syncCounter()
			addDrapes(-.85,2.44,-3.99,1.48,1.95)
			tap(root.getObjectByName("window"),hit=>{
				if(hit.point.y<1.9 && hit.point.x<-1.36)return ui.story()
				windowTap()
			})
			tap(root.getObjectByName("woodwork"),hit=>{
				if(hit.point.y>3.68)return switchLight("room",player)
				if(hit.point.y<1.08 || hit.point.x<-4.6 && Math.abs(hit.point.z-2.25)<1.1)return false
				houseMenu()
			})
			extras()
		}
	}
	function syncCounter() {
		if(ctx.visit || !api.kitchen || counter?.parent)return
		const next=root.getObjectByName("kitchen_counter")
		if(next!==counter) {
			unregisterCounter?.()
			counter=next
			unregisterCounter=next && ctx.tap(next,()=>api.kitchen(),two("Cook","Cocinar"))
		}
	}
	refresh()
	const bulbs=[]
	root.getObjectByName("woodwork")?.traverse(o=>{
		if(o.material?.name==="m#fff2ade")bulbs.push(o.material)
	})
	let wasDim
	function lighting() {
		const off=lights(),dim=off[bunks?"bunks":"room"]
		if(roomLight) {
			const d=ctx.timeOfDay().darkness
			roomLight.intensity=dim?0:bunks?6+5*d:5.5-4.6*d
		}
		if(wasDim!==!!dim) {
			wasDim=!!dim
			if(lamp)lamp.visible=!dim
			for(const m of bulbs)m.emissiveIntensity=dim?0:1
		}
		for(const e of entries)if(e.lights.length && off["lamp-"+e.item.uid]) {
			for(const m of e.lights)m.emissiveIntensity=0
		}
	}
	return {
		tick(dt,t){
			action?.tick(dt,t)
			if(ctx.busy){art.visible=false; return;}
			art.visible=true
			if(bunks ? lastBeds!==ctx.room.beds.children[0]:
				entries.length!==lastEntries.length || entries.some((e,i)=>e!==lastEntries[i]))refresh()
			if(!bunks && !counter?.parent && (checkCounter-=dt)<=0) {syncCounter();checkCounter=.5;}
			const night=ctx.timeOfDay().isNight
			if(clockNight!==night)shut=clockNight=night
			lighting()
			const target=shut?1:.08
			if(curtains.length && curtains[0].scale.x!==target) {
				const x=curtains[0].scale.x,next=reduce || Math.abs(x-target)<.001?target:target+(x-target)*Math.exp(-9*dt)
				for(const c of curtains)c.scale.x=next
			}
		},
		dispose(){
			action?.stop(); stand(); tidy(); art.removeFromParent(); dispose()
		}
	}
}
