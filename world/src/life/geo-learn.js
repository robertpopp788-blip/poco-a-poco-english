import dataTable from "./data/geo-learn.json"
const {models,COL,ANCHOR,LANDS,views}=dataTable
import {view} from "./helpers.js"
import {paint,merge,box,cyl,ball,model} from "./props.js"
import {BoxGeometry,CanvasTexture,Color,CylinderGeometry,DoubleSide,Group,
	InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshLambertMaterial,Object3D,PlaneGeometry,
	SRGBColorSpace,SphereGeometry,TextureLoader,TorusGeometry,Vector3} from "three"
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js"
const WALK=[[-13.73,-9.44],[-18,-5],[-18,0],[-21,10],[-18,16],[-13,20],[-6,20],[2,21]]
const WALK2=[[-18,0],[-15,5],[-9,8],[-5,5]]
const TOUR=[[13,-7],[21,-7],[22,-12],[18.6,-17.78],[13.6,-19.15],[6,-19.42],[3,-14]]
const VIEW=22
function canvasTex(w,h,draw) {
	const cv=document.createElement("canvas"); cv.width=w; cv.height=h
	draw(cv.getContext("2d"),w,h)
	const t=new CanvasTexture(cv); t.colorSpace=SRGBColorSpace; t.anisotropy=4
	return t
}
const FONT=(px) => `800 ${px}px "Bricolage Grotesque", "Fredoka", system-ui, sans-serif`
function label(g,text,x,y,px,color,maxW) {
	g.font=FONT(px); g.fillStyle=color; g.textAlign="center"; g.textBaseline="middle"
	let size=px
	while (maxW && g.measureText(text).width>maxW && size>10) {size-=2; g.font=FONT(size); }
	g.fillText(text,x,y)
}

function signGeo(w=1.5,h=.7,post=1.25) {
	return merge([cyl(.05,.06,post,COL.wood,[-w/2+.1,post/2,0],[0,0,0],6),cyl(.05,.06,post,COL.wood,[w/2-.1,post/2,0],[0,0,0],6),
		box(w,h,.08,COL.plum,[0,post+h/2-.1,0]),box(w+.1,.06,.12,COL.gold,[0,post+h-.07,0])])
}

function kioskGeo() {
	return merge([cyl(.42,.55,.5,COL.wood,[0,.25,0],[0,0,0],8),cyl(.08,.1,.55,COL.navy,[0,.77,0],[0,0,0],8),
		paint(new TorusGeometry(.66,.025,6,32,Math.PI*1.2),COL.gold,[0,1.62,0],[0,Math.PI/2,-Math.PI*.1-.41])])
}

function postGeo(n) {
	const parts=[cyl(.06,.07,2.5,COL.wood,[0,1.25,0],[0,0,0],6),ball(.09,COL.gold,[0,2.55,0]),box(.4,.12,.4,COL.stone,[0,.06,0])]
	return {parts,top: 2.3,gap: .34,n}
}

function globeTex() {
	return canvasTex(512,256,(g,w,h) => {
		const sea=g.createLinearGradient(0,0,0,h); sea.addColorStop(0,"#5fb0e8"); sea.addColorStop(.5,COL.sea); sea.addColorStop(1,"#5fb0e8")
		g.fillStyle=sea; g.fillRect(0,0,w,h)
		g.strokeStyle="#ffffff30"; g.lineWidth=1
		for (let i=1; i<12; i++) {g.beginPath(); g.moveTo(i*w/12,0); g.lineTo(i*w/12,h); g.stroke(); }
		for (let i=1; i<6; i++) {g.beginPath(); g.moveTo(0,i*h/6); g.lineTo(w,i*h/6); g.stroke(); }
		LANDS.forEach((poly,k) => {
			g.beginPath()
			poly.forEach(([lon,lat],i) => g[i ? "lineTo": "moveTo"]((lon+180)/360*w,(90-lat)/180*h))
			g.closePath(); g.fillStyle=k===LANDS.length-1 ? "#f4fbff": [COL.land,"#9bd36a","#f2c45a","#ff9f6b","#f5b8d0"][k%5]; g.fill()
			g.strokeStyle="#2a0a2e55"; g.lineWidth=1.5; g.stroke()
		})
	})
}

function segDist(x,z,[ax,az],[bx,bz]) {
	const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)): 0
	return Math.hypot(x-ax-t*dx,z-az-t*dz)
}
function streetDist(layout,x,z) {
	let d=Infinity
	for (const road of layout?.streets || [])for (let i=1; i<road.length; i++)d=Math.min(d,segDist(x,z,road[i-1],road[i]))
	return d
}
function placer(ctx) {
	const used=[]
	const free=(x,z,r) => {
		if (!ctx.clear(x,z))return false
		for (let k=0; k<8; k++)if (!ctx.clear(x+r*Math.cos(k*Math.PI/4),z+r*Math.sin(k*Math.PI/4)))return false
		return used.every((u) => Math.hypot(u.x-x,u.z-z)>u.r+r+.2)
	}
	const ok=(x,z,r,minStreet) => free(x,z,r) && streetDist(ctx.layout,x,z)>=minStreet
	return {
		used,ok,
		take(x,z,r) {used.push({x,z,r}); return {x,z}; },
		find([ax,az],r,minStreet=1.2,reach=6) {
			for (let d=0; d<=reach; d+=.35) {
				const n=d ? Math.max(6,Math.round(d*6)): 1
				for (let k=0; k<n; k++) {
					const x=ax+d*Math.cos(k*2*Math.PI/n),z=az+d*Math.sin(k*2*Math.PI/n)
					if (ok(x,z,r,minStreet))return this.take(x,z,r)
				}
			}
			return null
		}
	}
}

function faceStreet(layout,x,z) {
	let best=Infinity,bx=0,bz=1
	for (const road of layout?.streets || [])for (let i=1; i<road.length; i++) {
		const [ax,az]=road[i-1],[cx,cz]=road[i],dx=cx-ax,dz=cz-az,l=dx*dx+dz*dz
		const t=l ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)): 0,px=ax+t*dx,pz=az+t*dz,d=Math.hypot(x-px,z-pz)
		if (d<best) {best=d; bx=px-x; bz=pz-z; }
	}
	return Math.atan2(bx,bz)
}

export function statueSpots(ctx,P,count) {
	const out=[]
	let since=9
	const tryAt=(x,z,nx,nz) => {
		for (const off of [1.55,1.95,2.4])for (const sd of [1,-1]) {
			const sx=x+nx*off*sd,sz=z+nz*off*sd
			if (P.ok(sx,sz,.4,1.1) && out.every((o) => Math.hypot(o.x-sx,o.z-sz)>.9))return {x: sx,z: sz}
		}
		return null
	}
	const legs=[]
	for (const path of [WALK,WALK2])for (let i=1; i<path.length; i++)legs.push([path[i-1],path[i],i===1])
	for (const [[ax,az],[bx,bz],first] of legs) {
		if (out.length>=count)break
		if (first)since=9
		const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L
		let nx=-uz,nz=ux
		if ((ax+bx)/2*nx+(az+bz)/2*nz>0) {nx=-nx; nz=-nz; }
		for (let d=0; d<L && out.length<count; d+=.3) {
			since+=.3
			if (since<.95)continue
			const s=tryAt(ax+ux*d,az+uz*d,nx,nz)
			if (s) {out.push(s); P.take(s.x,s.z,.4); since=0; }
		}
	}
	return out
}

export function install(ctx) {
	if (ctx.island!=="geo")return
	const G=window.POCO_LIFE_GEO_LEARN
	if (!G || !G.count())return
	const root=ctx.root,signal=ctx.signal,P=placer(ctx),disposables=[],groups=[]
	const mat=ctx.vertexMaterial()
	const keep=(o) => {disposables.push(o); return o; }
	const group=(name,x,z,yaw=0) => {const g=new Group(); g.name="geolearn_"+name; g.position.set(x,0,z); g.rotation.y=yaw; root.add(g); groups.push(g); return g; }
	const mesh=(geo,m=mat,shadow=true) => {const o=new Mesh(keep(geo),m); o.castShadow=shadow; o.receiveShadow=false; return o; }
	const player=ctx.player
	const state= {busy: false,hop: null,spin: 0,flagT: 1,flagFrom: 0,flagTo: 0,buzz: 0,wobble: new Map()}
	function sheet(html) {
		const actions= {},closers=[]
		const box=ctx.card(`<div class="gl-host">${html}</div>`,actions)
		let closed=false
		box.addEventListener("close",() => {closed=true; closers.splice(0).forEach((f) => f()); })
		return {box,actions,set(h) {const host=box.querySelector(".gl-host"); if (host)host.innerHTML=h; },on(k,f) {actions[k]=f; },
			onClose(f) {closers.push(f); },close() {if (!closed) {closed=true; closers.length=0; box.close(); } },get closed() {return closed; } }
	}
	function ask(sh,qn,i,n,chip,last) {
		sh.set(G.qHtml(qn,i,n,chip && chip()))
		const t0=performance.now()
		return new Promise((res) => {
			let done=false
			sh.onClose(() => res(null))
			sh.on("pick",(b) => {
				if (done)return
				done=true
				const k=+b.dataset.i,ok=G.answer(qn,k,performance.now()-t0)
				G.mark(sh.box,qn,k)
				const m=sh.box.querySelector(".gl-msg")
				if (m)m.insertAdjacentHTML("beforeend",`<span class="gl-row"><button type="button" class="gl-btn" data-action="next">${last ? "See the score": "Next"}</button></span>`)
				sh.on("next",() => res(ok))
			})
		})
	}
	async function round(activity,qs,o= {}) {
		if (state.busy)return
		state.busy=true
		const res=[]
		let sh=null
		try {
			for (let i=0; i<qs.length; i++) {
				if (o.before) {
					if (sh) {sh.close(); sh=null; }
					if ((await o.before(qs[i],i))===false || signal.aborted)return
				}
				if (!sh || sh.closed)sh=sheet("")
				const ok=await ask(sh,qs[i],i,qs.length,o.chip,i===qs.length-1)
				if (ok===null || signal.aborted)return
				res.push({q: qs[i],ok})
				o.after?.(qs[i],ok,i)
			}
			const out=G.finish(activity,res)
			if (!sh || sh.closed)sh=sheet("")
			sh.set(G.endHtml(o.title || "Round done",out,o.more?.(out)))
			const s2=sh
			s2.on("trouble",(b) => {const n=G.addTrouble(out.trouble); b.outerHTML=`<span class="gl-chip">${n} sent to your Trouble board</span>`; })
			s2.on("again",() => {s2.close(); setTimeout(() => o.again?.(),30); })
		} finally {state.busy=false; o.end?.(); }
	}
	function walkTo(p,near=1.5,ms=9000) {
		return new Promise((res) => {
			if (Math.hypot(player.position.x-p.x,player.position.z-p.z)<near)return res(true)
			ctx.goTo([p.x,p.z])
			const t0=performance.now()
			const off=ctx.onTick(() => {
				if (signal.aborted) {off(); return res(false); }
				if (Math.hypot(player.position.x-p.x,player.position.z-p.z)<near || performance.now()-t0>ms) {off(); res(true); }
			})
		})
	}
	const wait=(ms) => new Promise((r) => setTimeout(r,ms))
	const N=G.count(),spots=statueSpots(ctx,P,N)
	const walk=group("walk",0,0)
	const anchors=[],mats=[]
	if (spots.length) {
		const ped=new InstancedMesh(keep(model(models.pedestal)),mat,spots.length),fig=new InstancedMesh(keep(model(models.figure)),mat,spots.length)
		ped.name="geolearn_pedestals"; fig.name="geolearn_statues"; ped.castShadow=fig.castShadow=true
		const tints=[COL.bronze,COL.marble,COL.verdigris].map((c) => new Color(c)),m=new Matrix4(),plaques=[]
		spots.forEach((sp,i) => {
			const yaw=faceStreet(ctx.layout,sp.x,sp.z),sc=.96+((i*37)%11)/100
			m.makeRotationY(yaw).setPosition(sp.x,0,sp.z); ped.setMatrixAt(i,m)
			const fm=m.clone().scale(new Vector3(sc,sc,sc))
			fig.setMatrixAt(i,fm); fig.setColorAt(i,tints[i%3]); mats.push(fm)
			const a=new Object3D(); a.position.set(sp.x,0,sp.z); a.userData.lifeHeight=1.95; a.userData.yaw=yaw; walk.add(a); anchors.push(a)
			const pl=new PlaneGeometry(.3,.3),col=i%8,row=Math.floor(i/8),uv=pl.attributes.uv
			for (let k=0; k<uv.count; k++)uv.setXY(k,(col+uv.getX(k))/8,1-(row+1-uv.getY(k))/6)
			pl.applyMatrix4(m.clone().multiply(new Matrix4().makeTranslation(0,.24,.325)))
			plaques.push(pl)
		})
		walk.add(ped,fig)
		const atlas=keep(canvasTex(512,384,(g) => {
			for (let i=0; i<48; i++) {const x=(i%8)*64,y=Math.floor(i/8)*64; g.fillStyle=COL.plum; g.fillRect(x,y,64,64); g.strokeStyle=COL.gold; g.lineWidth=4; g.strokeRect(x+4,y+4,56,56); label(g,String(i+1),x+32,y+34,32,"#fff6dd"); }
		}))
		const plMat=keep(new MeshBasicMaterial({map: atlas}))
		walk.add(mesh(mergeGeometries(plaques),plMat,false)); plaques.forEach((p) => p.dispose())
		const ring=mesh(paint(new TorusGeometry(.5,.045,6,28),COL.gold,[0,.06,0],[Math.PI/2,0,0]),mat,false)
		ring.name="geolearn_ring"; ring.visible=false; walk.add(ring)
		walk.userData= {ped,fig,ring}
		const statueOf=(hit) => {
			if (hit && hit.instanceId!=null)return hit.instanceId
			let best=0,bd=Infinity
			anchors.forEach((a,i) => {const d=a.position.distanceToSquared(player.position); if (d<bd) {bd=d; best=i; } })
			return best
		}
		const showStatue=(i) => {
			const s=G.statue(i+1)
			if (!s)return
			hop(i); light(i)
			ctx.say(anchors[i],`${s.n}. ${s.name}`,2600)
			const sh=sheet(G.statueHtml(s))
			sh.on("prev",() => {if (i>0) {sh.close(); showStatue(i-1); } })
			sh.on("next",() => {if (i<anchors.length-1) {sh.close(); showStatue(i+1); } })
			sh.on("who",() => {sh.close(); whoGame(); })
		}
		for (const o of [ped,fig])ctx.tap(o,(hit) => {if (!state.busy)showStatue(statueOf(hit)); },"View statue",{spots:anchors})
		const st=P.find([spots[0].x+(WALK[0][0]-WALK[1][0])*.25,spots[0].z+(WALK[0][1]-WALK[1][1])*.25],.8,1.0,5)
		if (st) {
			const sg=group("walksign",st.x,st.z,faceStreet(ctx.layout,st.x,st.z))
			sg.add(mesh(signGeo(1.5,.72)))
			const tex=keep(canvasTex(512,240,(g,w,h) => {g.fillStyle=COL.plum; g.fillRect(0,0,w,h); label(g,"PRESIDENTS' WALK",w/2,78,56,COL.gold,w-30); label(g,`${N} statues · Who am I?`,w/2,168,40,"#fff6dd",w-30); }))
			const face=mesh(new PlaneGeometry(1.4,.62),keep(new MeshBasicMaterial({map: tex})),false)
			face.position.set(0,1.25+.36-.1,.045); sg.add(face)
			sg.userData.lifeHeight=2.4
			ctx.tap(sg,() => {if (state.busy)return false; wobble(sg); introWho(); },"Presidents' Walk", {height: 2.3,range: 9})
		}
	}
	function hop(i) {state.hop= {i,t: 0}; }
	function light(i) {const r=walk.userData.ring; if (!r)return; r.visible=true; r.position.set(anchors[i].position.x,0,anchors[i].position.z); r.userData.until=performance.now()+2500; }
	function introWho() {
		const sh=sheet(G.introHtml("Who am I?",["Walk the row: 5 statues tell you a clue about themselves.","Pick the president. Misses come back in your quick checks."],"Start walking"))
		sh.on("start",() => {sh.close(); whoGame(); })
	}
	function whoGame() {
		const qs=G.whoAmI().filter((qq) => anchors[qq.n-1])
		round("who",qs, {
			title: "Who am I? Presidents' Walk",
			chip: () => "Who am I?",
			before: async (qq) => {
				const i=qq.n-1,a=anchors[i],yaw=a.userData.yaw
				light(i); walk.userData.ring.userData.until=Infinity
				await walkTo({x: a.position.x+Math.sin(yaw)*1.4,z: a.position.z+Math.cos(yaw)*1.4},1.3)
				hop(i); ctx.say(a,"Who am I?",2200); await wait(450)
			},
			after: (qq,ok) => {const a=anchors[qq.n-1]; ctx.say(a,ok ? `Yes! I'm ${qq.say}.`: `I'm ${qq.say}.`,2600); },
			end: () => {if (walk.userData.ring)walk.userData.ring.userData.until=performance.now()+1500; },
			again: whoGame
		})
	}

	const poleAt=P.find(ANCHOR.pole,.55,1.3,6)
	let flag=null
	if (poleAt) {
		const pg=group("flagpole",poleAt.x,poleAt.z,faceStreet(ctx.layout,poleAt.x,poleAt.z))
		pg.add(mesh(model(models.pole)))
		const cloth=new PlaneGeometry(1.1,.72,10,1); cloth.translate(.55+.07,0,0); keep(cloth)
		const blank=keep(canvasTex(128,84,(g,w,h) => {g.fillStyle="#fff6dd"; g.fillRect(0,0,w,h); label(g,"?",w/2,h/2+3,54,COL.pink); }))
		const fm=keep(new MeshLambertMaterial({map: blank,side: DoubleSide}))
		flag=new Mesh(cloth,fm); flag.name="geolearn_flag"; flag.castShadow=true; pg.add(flag)
		const base=cloth.attributes.position.array.slice()
		flag.userData= {base,low: 1.1,high: 4.1}
		const loader=new TextureLoader()
		const setFlag=(img) => {
			if (!img)return
			loader.load(img,(t) => {if (signal.aborted)return t.dispose(); t.colorSpace=SRGBColorSpace; const old=fm.map; fm.map=t; fm.needsUpdate=true; if (old!==blank)old?.dispose(); keep(t); })
		}
		const tf=G.todayFlag(),up=tf && tf.raised
		flag.position.y=up ? flag.userData.high: flag.userData.low
		if (up)setFlag(tf.q.choices[tf.q.answer].img)
		pg.userData.lifeHeight=4.9
		const raise=() => {state.flagFrom=flag.position.y; state.flagTo=flag.userData.high; state.flagT=0; }
		ctx.tap(pg,() => {
			if (state.busy)return false
			const t=G.todayFlag()
			if (!t)return
			if (t.raised) {
				const c=t.q.choices[t.q.answer],cap=capitalOf(c.t)
				ctx.say(pg,`Today's flag: ${c.t}`,2400)
				const sh=sheet(view(views.badge,G.esc(c.img),G.esc(c.t),G.esc(c.t),cap ? `<p class="gl-sub">Capital: <b>${G.esc(cap)}</b></p>`: "",t.raised.ok ? "You raised it right this morning.": "Tomorrow brings a new flag."))
				void sh; wave(1.6); return
			}
			const sh=sheet(G.qHtml(t.q,0,1,"Flag of the day"))
			const t0=performance.now()
			sh.on("pick",(b) => {
				if (sh.box.querySelector(".gl-opt:disabled"))return
				const k=+b.dataset.i,ok=G.answer(t.q,k,performance.now()-t0),r=G.raiseFlag(t.q,k)
				G.mark(sh.box,t.q,k)
				setFlag(t.q.choices[t.q.answer].img); raise()
				ctx.say(pg,ok ? `Up goes ${t.q.say}!`: `This is ${t.q.say}'s flag.`,3000)
				const m=sh.box.querySelector(".gl-msg")
				if (m && r.reward)m.insertAdjacentHTML("beforeend",`<div class="gl-reward">${r.reward}</div>`)
			})
		},"Flag of the day", {height: 4.8,range: 9})
	}
	function wave(sec) {if (flag)flag.userData.boost=performance.now()+sec*1000; }
	function capitalOf(name) {for (const k of ["eu","af","us"]) {const c=G.country(k,name); if (c)return c.capital; } return ""; }

	const guideAt=P.find(ANCHOR.guide,.4,0,5)
	let guide=null
	if (guideAt) {
		const NPC=window.POCO_LIFE_NPC,ID="geo_guide_lena"
		try {NPC?.register?.({id: ID,name: "Lena",island: "geo",personality: "cheerful",role: {en: "Tour guide",es: "Guía de turistas"},
			lines: {greeting: ["Welcome to the World Capitals district! Fancy a tour?","Every street here is named for a capital. Well, in my head it is."],
				capitals: ["You've finished {capitals} capitals games. Teach me one!"]} }); } catch {}
		const body=mesh(model(models.guide))
		guide=ctx.npc(body, {name: "Lena the guide",id: "geolearn_guide",at: [guideAt.x,guideAt.z],yaw: faceStreet(ctx.layout,guideAt.x,guideAt.z),height: 1.4,range: 9,speed: 2.4,
			onTap: () => {if (!state.busy)introTour(); } })
		guide.userData.home= {x: guideAt.x,z: guideAt.z}
		const stops=TOUR.map(([x,z]) => (ctx.clear(x,z) ? {x,z} : null)).filter(Boolean)
		function introTour() {
			let hello="Hello! I'm Lena. Shall we tour the capitals?"
			try {if (NPC?.talk) {const r=NPC.talk(ID); if (r && r.text)hello=r.text; } } catch {}
			guide.say(hello,3200)
			const sh=sheet(G.introHtml("Tour of World Capitals",["Lena walks you round the old town. At each of 5 stops she asks a capital from Europe or Africa.","The ones you miss can go on your Trouble board."],"Start the tour"))
			sh.on("start",() => {sh.close(); tour(); })
		}
		function tour() {
			const qs=G.tour(),route=stops.length>=5 ? stops.slice(0,5): stops.concat(stops).slice(0,5)
			round("tour",qs, {
				title: "Tour of World Capitals",
				chip: () => "Tour stop",
				before: async (qq,i) => {
					const to=route[i%route.length]
					if (!to)return
					const there=new Promise((r) => {guide.walk([to.x,to.z], {speed: 2.4,onArrive: r}); setTimeout(r,12000); })
					await Promise.all([there,walkTo({x: to.x+1,z: to.z+.6},1.8,12000)])
					guide.say(`Stop ${i+1}! Here's one from ${qq.sub.replace(" Capitals","")}.`,2400); await wait(500)
				},
				after: (qq,ok) => guide.say(ok ? `Yes, ${qq.say}!`: `It's ${qq.say}. We'll see it again.`,2600),
				end: () => {const h=guide.userData.home; guide.walk([h.x,h.z], {speed: 2.4}); },
				again: tour
			})
		}
	}

	const globeAt=P.find(ANCHOR.globe,.7,1.2,6)
	let globe=null
	if (globeAt) {
		const kg=group("globe",globeAt.x,globeAt.z,faceStreet(ctx.layout,globeAt.x,globeAt.z))
		kg.add(mesh(kioskGeo()))
		const gt=keep(globeTex())
		globe=new Mesh(keep(new SphereGeometry(.6,32,16)),keep(new MeshLambertMaterial({map: gt})))
		globe.name="geolearn_globe"; globe.castShadow=true
		const spinner=new Group(); spinner.position.y=1.62; spinner.rotation.z=-.41; spinner.add(globe); kg.add(spinner)
		kg.userData.lifeHeight=2.5
		const showCountry=(c,sh) => {
			sh=sh && !sh.closed ? sh: sheet("")
			sh.set(G.countryHtml(c))
			sh.on("spin",() => {sh.close(); spinGlobe(); })
			sh.on("browse",() => {sh.set(G.browseHtml(c ? c.k: "eu")); })
			sh.on("region",(b) => sh.set(G.browseHtml(b.dataset.k)))
			sh.on("country",(b) => {state.spin=6; showCountry(G.country(b.dataset.k,b.dataset.c),sh); })
			sh.on("ask",(b) => {
				const cc=G.country(b.dataset.k,b.dataset.c)
				if (!cc)return
				const qq=G.capQ(cc.R,cc.row,Math.random),t0=performance.now()
				sh.set(G.qHtml(qq,0,1,"Globe"))
				sh.on("pick",(bb) => {if (sh.box.querySelector(".gl-opt:disabled"))return; const k=+bb.dataset.i; G.answer(qq,k,performance.now()-t0); G.mark(sh.box,qq,k)
					sh.box.querySelector(".gl-msg").insertAdjacentHTML("beforeend",`<span class="gl-row"><button type="button" class="gl-btn" data-action="spin">Spin again</button></span>`); })
			})
			return sh
		}
		function spinGlobe() {
			if (state.busy)return
			const c=G.spin()
			state.spin=14
			ctx.say(kg,"Round and round...",1500)
			setTimeout(() => {if (!signal.aborted) {ctx.say(kg,c ? `${c.name}!`: "",2400); showCountry(c); } },ctx.reduce ? 150: 1500)
		}
		ctx.tap(kg,() => {if (state.busy)return false; spinGlobe(); },"Spin the globe", {height: 2.5,range: 9})
	}

	const boothAt=P.find(ANCHOR.booth,1.2,1.4,6)
	let buzzer=null
	if (boothAt) {
		const yaw=Math.atan2(-boothAt.x,-boothAt.z)
		const bg=group("booth",boothAt.x,boothAt.z,yaw)
		bg.add(mesh(model(models.booth)))
		const tex=keep(canvasTex(512,256,(g,w,h) => {
			g.fillStyle=COL.cobalt; g.fillRect(0,0,w,h)
			for (let i=0; i<14; i++) {g.fillStyle=i%2 ? COL.gold: COL.pink; g.beginPath(); g.moveTo(i*w/14,0); g.lineTo((i+1)*w/14,0); g.lineTo((i+.5)*w/14,22); g.fill(); }
			label(g,"QUIZ SHOW",w/2,108,84,COL.gold,w-40); label(g,"5 quick questions",w/2,190,40,"#fff6dd",w-40)
		}))
		const face=mesh(new PlaneGeometry(1.9,.95),keep(new MeshBasicMaterial({map: tex})),false)
		face.position.set(0,1.12,-.55); bg.add(face)
		const bm=keep(new MeshLambertMaterial({color: COL.red,emissive: "#000000"}))
		buzzer=new Mesh(keep(paint(new SphereGeometry(.1,12,6,0,Math.PI*2,0,Math.PI/2),"#ffffff")),bm)
		buzzer.position.set(.55,1.02,.15); bg.add(buzzer)
		const b2=new Mesh(buzzer.geometry,bm); b2.position.set(-.55,1.02,.15); bg.add(b2)
		bg.userData.lifeHeight=2.3
		const quizStart=() => {
			const g=G.st(),sh=sheet(G.introHtml("Quiz Show",["5 quick questions: presidents, flags, and capitals of the US, Europe and Africa.",`Streak ${g.quiz.streak || 0} · best ${g.quiz.best || 0}`],"Play"))
			sh.on("start",() => {sh.close(); quizRound(); })
		}
		const quizRound=() => {
			let live=G.st().quiz.streak || 0
			round("quiz",G.quiz(), {
				title: "Quiz Show",
				chip: () => `Streak ${live}`,
				after: (qq,ok) => {live=ok ? live+1: 0; state.buzz=performance.now(); },
				more: () => `<p class="gl-sub">Streak ${G.st().quiz.streak} · best ${G.st().quiz.best}</p>`,
				again: quizRound
			})
		}
		ctx.tap(bg,() => {if (state.busy)return false; state.buzz=performance.now(); quizStart(); },"Quiz Show", {height: 2.3,range: 9})
	}

	const signs=G.signs()
	for (const sg of signs) {
		const at=P.find(ANCHOR[sg.k],.45,1.1,6)
		if (!at)continue
		const gp=group("sign_"+sg.k,at.x,at.z,0)
		const kit=postGeo(sg.rows.length),parts=kit.parts,texts=[]
		const tex=keep(canvasTex(512,64*sg.rows.length,(g,w) => {
			sg.rows.forEach((r,i) => {g.fillStyle=[COL.pink,COL.teal,COL.cobalt,COL.orange,COL.green,COL.plum][i%6]; g.fillRect(0,i*64,w,64); label(g,`${r.city}  ${r.km.toLocaleString("en-US")} km`,w/2,i*64+34,34,"#ffffff",w-24); })
		}))
		sg.rows.forEach((r,i) => {
			const th=(90-r.bearing)*Math.PI/180,y=kit.top-i*kit.gap,cs=[COL.pink,COL.teal,COL.cobalt,COL.orange,COL.green,COL.plum][i%6]
			const rot=new Matrix4().makeRotationY(th)
			const b=paint(new BoxGeometry(1.05,.24,.05),cs,[.6,y,0]); b.applyMatrix4(rot); parts.push(b)
			const tip=paint(new CylinderGeometry(.17,.17,.05,3),cs,[1.17,y,0],[Math.PI/2,0,-Math.PI/2]); tip.applyMatrix4(rot); parts.push(tip)
			for (const sd of [1,-1]) {
				const pl=new PlaneGeometry(1.0,.21),uv=pl.attributes.uv
				for (let k=0; k<uv.count; k++)uv.setY(k,1-(i+1-uv.getY(k))/sg.rows.length)
				if (sd<0)pl.rotateY(Math.PI)
				pl.translate(.6,y,.03*sd)
				pl.applyMatrix4(rot); texts.push(pl)
			}
		})
		gp.add(mesh(merge(parts)))
		const tm=mesh(mergeGeometries(texts),keep(new MeshBasicMaterial({map: tex})),false); texts.forEach((t) => t.dispose()); gp.add(tm)
		gp.userData.lifeHeight=2.9
		ctx.tap(gp,() => {
			if (state.busy)return false
			wobble(gp)
			const sh=sheet(G.signHtml(sg))
			sh.on("ask",() => {
				const qq=G.signQ(sg.k)
				if (!qq)return
				const t0=performance.now()
				sh.set(G.qHtml(qq,0,1,sg.title))
				sh.on("pick",(b) => {if (sh.box.querySelector(".gl-opt:disabled"))return; const k=+b.dataset.i; G.answer(qq,k,performance.now()-t0); G.mark(sh.box,qq,k)
					sh.box.querySelector(".gl-msg").insertAdjacentHTML("beforeend",`<span class="gl-row"><button type="button" class="gl-btn" data-action="ask">Another</button></span>`); })
			})
		},sg.title==="US states" ? "US capitals": `${sg.title} capitals`, {height: 2.9,range: 7})
	}
	function wobble(o) {state.wobble.set(o, {t: 0,yaw: o.rotation.y}); }

	window.__geoLearn= {get statues() {return spots.length; },spots,groups,anchors,guide,flag,globe,get busy() {return state.busy; } }
	const tmpM=new Matrix4()
	let lastX,lastZ
	function updateVisibility() {
		const px=player.position.x,pz=player.position.z
		if (px===lastX && pz===lastZ)return
		lastX=px; lastZ=pz
		for (const g of groups) {
			if (g===walk)continue
			g.visible=Math.hypot(g.position.x-px,g.position.z-pz)<VIEW
		}
		if (spots.length)walk.visible=spots.some((s,i) => i%4===0 && Math.hypot(s.x-px,s.z-pz)<VIEW)
	}
	function tick(dt,now) {
		updateVisibility()
		const red=ctx.reduce
		if (state.hop && walk.userData.fig) {
			const h=state.hop; h.t+=dt
			const y=h.t<.5 && !red ? Math.sin(Math.PI*h.t/.5)*.16: 0
			tmpM.copy(mats[h.i]); tmpM.elements[13]+=y
			walk.userData.fig.setMatrixAt(h.i,tmpM); walk.userData.fig.instanceMatrix.needsUpdate=true
			if (h.t>=.5)state.hop=null
		}
		const ring=walk.userData.ring
		if (ring && ring.visible) {ring.position.y=.02; if (performance.now()>ring.userData.until)ring.visible=false; }
		if (flag && flag.parent.visible && ctx.inView(flag.parent.position,6)) {
			if (state.flagT<1) {state.flagT=Math.min(1,state.flagT+dt/(red ? .2: 2.6)); const k=state.flagT,ease=k*k*(3-2*k); flag.position.y=state.flagFrom+(state.flagTo-state.flagFrom)*ease; }
			if (!red && flag.userData.boost) {
				const pos=flag.geometry.attributes.position,base=flag.userData.base,amp=(flag.userData.boost>performance.now() ? .16: 0)
				if (!amp)flag.userData.boost=0
				for (let i=0; i<pos.count; i++) {const x=base[i*3]-.07; pos.array[i*3+2]=Math.sin(x*5-now*4.2)*amp*x; }
				pos.needsUpdate=true
			}
		}
		if (state.spin && globe && globe.parent.parent.visible && ctx.inView(globe.parent.parent.position,4)) {
			state.spin=state.spin<.02 ? 0: state.spin*Math.exp(-dt*1.6)
			if (!red)globe.rotation.y+=dt*state.spin
		}
		if (buzzer && state.buzz) {
			const elapsed=performance.now()-state.buzz
			if (elapsed>=1200)state.buzz=0
			buzzer.material.emissive.set(state.buzz && Math.floor(elapsed/150)%2===0 ? "#ff4040": "#000000")
		}
		for (const [o,w] of state.wobble) {
			w.t+=dt; o.rotation.y=w.yaw+(red ? 0: Math.sin(w.t*18)*.06*Math.max(0,1-w.t/.6))
			if (w.t>.6) {o.rotation.y=w.yaw; state.wobble.delete(o); }
		}
	}
	function dispose() {
		for (const g of groups)g.removeFromParent()
		for (const d of disposables)d.dispose?.()
		if (window.__geoLearn && window.__geoLearn.groups===groups)delete window.__geoLearn
	}
	return {tick,dispose}
}
