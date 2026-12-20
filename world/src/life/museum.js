import dataTable from "./data/museum.json"
const {SMALL_FOSSIL,views}=dataTable
import {view} from "./helpers.js"
import {Group,Plane,Raycaster,Vector3} from "three"
import {BEACH,batches,buttonStyle,clamp,white} from "./collect-3d.js";
// The four adjoining rooms share the island camera and renderer. A modal
// captures input while the island avatar stays parked at the entrance.
export function visitMuseum(ctx,catalog,art,onLeave) {
	const {camera,scene,world}=ctx,rooms=new Group(),visitor=ctx.player.clone(),owl=art("curator")
	const saved={visible:world.visible,position:camera.position.clone(),rotation:camera.rotation.clone()}
	const kinds=["beach","fossil","fish","deep"]
	const names=["Shore hall","Fossil hall","Aquarium","Deep-sea hall"]
	const fixtures=["shelves","shelves","tank","tank"]
	const TAP="Tap a specimen to read its label."
	const wanted=["Find something on the beach and donate it here.","Dig up a complete fossil and donate it here.","Catch a fish and donate it here.","Catch a fish on a deep-sea trip and donate it here."]
	const stride=7.5,last=stride*(names.length-1)
	const batch=batches(rooms,art)
	const panel=ctx.card(view(views.gallery,buttonStyle))
	panel.dataset.nautilus=""
	panel.querySelector(".isl-btn").remove()
	panel.style.cssText=views.overlay
	const note=panel.querySelector("[data-note]"),title=panel.querySelector("[data-title]"),list=panel.querySelector("[data-list]")
	let index=0,target=0,z=1.58,focus=0,stopped=false,menu="",halls
	const ray=new Raycaster(),plane=new Plane(new Vector3(0,1,0),-48),hit=new Vector3()
	const keys=new Set(),markers=[]
	rooms.name="nautilus"
	rooms.position.y=48
	visitor.visible=true
	visitor.name="museum_guest"
	visitor.position.set(0,0,z)
	visitor.rotation.y=Math.PI
	owl.position.set(-2.36,0,.82)
	rooms.add(visitor,owl)
	for(let i=0;i<names.length;i++) {
		for(const id of ["gallery",fixtures[i]].filter(Boolean)) {
			const room=art(id)
			room.position.x=i*stride
			rooms.add(room)
		}
	}
	scene.add(rooms)
	world.visible=false
	function header() {
		const h=halls[index]
		title.textContent=names[index]+" · "+h.donated+" / "+h.total
	}
	function refresh() {
		halls=catalog.museum()
		for(const h of halls)h.display=h.items.filter(item=>item.donated)
		header()
		displayCases()
	}
	refresh()
	function describe(kind,item) {
		note.textContent=item.en+" · "+catalog.info(kind,item.id).fact.en
	}
	function show(mode) {
		list.replaceChildren()
		menu=mode
		if (!mode)return
		const donating=mode==="give"
		note.textContent=donating?"Choose a specimen to donate.":"Choose a specimen to read its label."
		for (const h of halls) {
			if (!donating && h.kind!==kinds[index])continue
			for (const item of h.items) {
				if (donating ? item.donated || !item.have: !item.donated)continue
				const b=document.createElement("button")
				b.textContent=item.en
				b.dataset.specimen=h.kind+":"+item.id
				b.onclick=()=>{
					show("")
					if (!donating)return describe(h.kind,item)
					const result=catalog.donate(h.kind,item.id)
					if (result.ok) {
						go(kinds.indexOf(h.kind))
						refresh()
					}
					note.textContent=result.line.en
				}
				list.append(b)
			}
		}
		if (!list.children.length)note.textContent=donating
			?"Bring a beach find, a complete fossil or a fish."
			:wanted[index]
	}
	function go(i) {
		target=((i+names.length)%names.length)*stride
		z=1.58
		show("")
		hint(((i%names.length)+names.length)%names.length)
	}
	function hint(i) {
		note.textContent=halls[i].display.length?TAP:wanted[i]
	}
	panel.addEventListener("keydown",e=>{
		if (/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|a|d|w|s)$/.test(e.key)) {
			keys.add(e.key);e.preventDefault()
		}
	})
	panel.addEventListener("keyup",e=>keys.delete(e.key))
	panel.addEventListener("focusout",()=>keys.clear())
	panel.addEventListener("click",e=>{
		const b=e.target.closest("button")
		if (b) {
			if (b.dataset.dir)go(Math.round(target/stride)+Number(b.dataset.dir))
			if (b.hasAttribute("data-give"))show(menu==="give"?"":"give")
			if (b.hasAttribute("data-show"))show(menu==="show"?"":"show")
			return
		}
		if (e.target!==panel)return
		show("")
		const bounds=ctx.el.getBoundingClientRect()
		ray.setFromCamera({x:2*(e.clientX-bounds.left)/bounds.width-1,y:1-2*(e.clientY-bounds.top)/bounds.height},camera)
		if (ray.intersectObject(owl).length) {show("give"); return; }
		for(const m of markers) {
			if (ray.ray.distanceSqToPoint(m.pos)<m.radius**2) {
				describe(m.kind,m.item)
				return
			}
		}
		if (!ray.ray.intersectPlane(plane,hit))return
		if (hit.z<0) {
			go(clamp(Math.round(hit.x/stride),0,names.length-1))
			show("show")
		} else {
			target=clamp(hit.x,-3,last+3)
			z=clamp(hit.z,.54,3.3)
		}
	})
	function exhibit(h,i) {
		const {kind,display}=h,n=display.length
		const cols=kind==="fossil"?5:Math.max(1,Math.ceil(n/3))
		const rows=Math.ceil(n/cols)
		const colors=[0xff8450,0x8ffcd6,0xffcc2e,0xff9fb1,0x9fb9ff,0xe7e0ce]
		display.forEach((item,j)=>{
			const row=Math.floor(j/cols),column=j%cols
			const width=Math.min(6.08/cols,kind==="fossil"?2.6:1.7)
			let x=i*stride+width*(column-(Math.min(cols,n-row*cols)-1)/2)
			let y=1.85+(row-(rows-1)*.5)*.695,depth=-1.35
			if (kind==="beach") {
				y=.88+.67*row
				depth=-1.26-.78*row
				batch.draw(...BEACH[item.id],x,y,depth,1.32,0,item.id==="bottle"?0:.83)
			} else if (kind==="fossil") {
				const small=SMALL_FOSSIL[item.id]
				y=.81+row*.669
				depth=-1.26-row*.78
				if (small)batch.draw(...small,x,y+.12,depth,1.4,0,.66)
				else {
					const flying=["archaeopteryx","pteranodon"].includes(item.id)
					const skull={triceratops:"horn",trex:"rex",mammoth:"mammoth",sabertooth:"cat",glyptodon:"fin"}[item.id]
						|| (flying?"beak":"long")
					const s=Math.min(.72,width*.356)
					batch.draw(skull+"_skull",white,x,y,depth,s)
					batch.draw("long_ribs",white,x,y,depth,s)
					batch.draw(item.id==="plesiosaur"?"fin_legs":"long_legs",white,x,y,depth,s)
					if (!["mammoth","sabertooth"].includes(item.id))batch.draw("long_tail",0xffe7ba,x,y,depth,s)
					if (flying)batch.draw("fossil_wings",0xfff6dd,x,y,depth,s)
				}
			} else {
				const model=/marlin|sailfish|swordfish/.test(item.id)?"billfish"
					: /angel|puffer|moonfish/.test(item.id)?"roundfish":/clownfish|koi|mahi|wahoo/.test(item.id)?"stripe":"fish"
				batch.draw(model,colors[j%colors.length],x,y,depth,Math.min(1.48,width*1.04),.25*Math.cos(j))
			}
			markers.push({item,kind,pos:new Vector3(x,48+y+(kind==="fossil"?.29:0),depth),radius:Math.min(.54,width*.48)})
		})
	}
	function step(dt,t) {
		const p=visitor.position
		const dx=Number(keys.has("ArrowRight")||keys.has("d"))-Number(keys.has("ArrowLeft")||keys.has("a"))
		const dz=Number(keys.has("ArrowDown")||keys.has("s"))-Number(keys.has("ArrowUp")||keys.has("w"))
		if (dx || dz) {
			target=clamp(p.x+dx*dt*4.6,-3,last+3)
			z=clamp(p.z+dz*dt*4.6,.54,3.3)
		}
		const d=Math.hypot(target-p.x,z-p.z)
		if (d>.001) {
			const f=ctx.reduce?1:Math.min(1,dt*7/d)
			visitor.rotation.y=Math.atan2(target-p.x,z-p.z)
			p.x+=(target-p.x)*f
			p.z+=(z-p.z)*f
		} else visitor.rotation.y=Math.PI
		p.y=d>.01 && !ctx.reduce?.074*Math.abs(Math.sin(t*13)):0
		const current=clamp(Math.round(p.x/stride),0,names.length-1)
		if (index!==current) {index=current;header();if (!menu && (note.textContent===TAP || wanted.includes(note.textContent)))hint(index)}
		owl.position.x=p.x-2.25
		owl.rotation.y=.46
		focus+=(p.x-focus)*(ctx.reduce?1:Math.min(1,dt*12))
		const distance=clamp(11.2/Math.min(1,camera.aspect),10,22)
		camera.position.set(focus,49.28+distance*.316,distance*.949)
		camera.lookAt(focus,49.28,0)
		camera.updateMatrixWorld()
	}
	function displayCases() {
		batch.begin()
		markers.length=0
		for (let i=0;i<halls.length;i++)exhibit(halls[i],i)
		batch.end()
	}
	function leave() {
		if (stopped)return
		stopped=true
		if (panel.open)panel.close()
		batch.dispose()
		rooms.removeFromParent()
		world.visible=saved.visible
		camera.position.copy(saved.position)
		camera.rotation.copy(saved.rotation)
		onLeave()
	}
	panel.addEventListener("close",leave,{once:true})
	return {step,leave}
}
