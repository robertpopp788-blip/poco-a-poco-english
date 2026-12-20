import dataTable from "./data/socialMoves.json"
const {paths,MOVES}=dataTable
export {MOVES}
import {CanvasTexture,Group,Quaternion,Sprite,SpriteMaterial,SRGBColorSpace,Vector3} from "three"
const I=(d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
export const ICONS=Object.fromEntries(Object.entries(paths).map(([k,path])=>[k,I(path)]))
const ease=(x) => x*x*(3-2*x)
const bump=(t,a,b) => (t<=a || t>=b ? 0: Math.sin(((t-a)/(b-a))*Math.PI))
const DRAW= {
	drop(c) {c.fillStyle="#8fd3ff"; c.strokeStyle="#3d8fd1"; c.lineWidth=5; c.beginPath(); c.moveTo(32,6); c.bezierCurveTo(44,26,52,36,50,44); c.arc(32,42,18,0.1,Math.PI-0.1); c.bezierCurveTo(12,36,20,26,32,6); c.fill(); c.stroke(); },
	z(c) {text(c,"Z","#6a7fd8",50); },
	ha(c) {text(c,"Ha","#ff7a2f",34); },
	q(c) {text(c,"?","#6b5bd6",52); },
	note(c) {c.fillStyle="#e4007c"; c.beginPath(); c.ellipse(22,46,11,8,-0.4,0,7); c.fill(); c.fillRect(30,10,6,37); c.beginPath(); c.moveTo(33,10); c.quadraticCurveTo(50,16,48,32); c.quadraticCurveTo(46,22,36,22); c.fill(); },
	heart(c) {c.fillStyle="#ff5c93"; c.strokeStyle="#c4245c"; c.lineWidth=4; c.beginPath(); c.moveTo(32,54); c.bezierCurveTo(4,36,6,10,22,10); c.bezierCurveTo(28,10,32,16,32,20); c.bezierCurveTo(32,16,36,10,42,10); c.bezierCurveTo(58,10,60,36,32,54); c.fill(); c.stroke(); },
	star(c) {c.fillStyle="#ffd34d"; c.strokeStyle="#d99a00"; c.lineWidth=4; c.beginPath(); for (let i=0; i<10; i++) {const r=i%2 ? 11: 26,a=(i*Math.PI)/5-Math.PI/2; c.lineTo(32+r*Math.cos(a),33+r*Math.sin(a)); } c.closePath(); c.fill(); c.stroke(); },
	spark(c) {c.fillStyle="#fff6b0"; c.strokeStyle="#ffbf3f"; c.lineWidth=3; c.beginPath(); c.moveTo(32,4); c.quadraticCurveTo(36,28,60,32); c.quadraticCurveTo(36,36,32,60); c.quadraticCurveTo(28,36,4,32); c.quadraticCurveTo(28,28,32,4); c.fill(); c.stroke(); },
	bit(c) {c.fillStyle="#ffffff"; c.fillRect(18,10,28,44); }
}
function text(c,s,color,size) {
	c.font=`800 ${size}px Fredoka, "Bricolage Grotesque", system-ui, sans-serif`; c.textAlign="center"; c.textBaseline="middle"
	c.lineWidth=8; c.strokeStyle="#ffffff"; c.strokeText(s,32,34); c.fillStyle=color; c.fillText(s,32,34)
}
const CONFETTI=[0xff5c93,0xffc94d,0x5bc8f5,0x7bd88f,0xb48cff]
export class Fx {
	constructor(parent,reduce) {this.parent=parent; this.reduce=reduce; this.live=[]; this.free=[]; this.tex=new Map(); }
	texture(kind) {
		if (!this.tex.has(kind)) {
			const cv=document.createElement("canvas"); cv.width=cv.height=64
			DRAW[kind](cv.getContext("2d"))
			const t=new CanvasTexture(cv); t.colorSpace=SRGBColorSpace
			this.tex.set(kind,t)
		}
		return this.tex.get(kind)
	}
	emit(kind,at,o= {}) {
		if (this.reduce && this.live.length>6)return
		let p=this.free.pop()
		if (!p) {if (this.live.length>=90)p=this.live.shift(); else p= {s: new Sprite(),v: new Vector3()}; }
		if (!p.m) {p.m=new SpriteMaterial({transparent: true,depthWrite: false}); p.s.material=p.m; }
		p.m.map=this.texture(kind); p.m.color.set(o.color??0xffffff); p.m.opacity=1; p.m.needsUpdate=true
		p.s.position.copy(at); p.v.copy(o.vel || new Vector3(0,0.6,0))
		p.life=0; p.max=o.life??1.2; p.size=o.size??0.32; p.grav=o.grav??0; p.grow=o.grow??0.3; p.spin=o.spin??0
		p.m.rotation=0; p.s.scale.setScalar(p.size); p.s.renderOrder=5
		if (!p.s.parent)this.parent.add(p.s)
		p.s.visible=true
		this.live.push(p)
	}
	burst(kind,at,n,speed,o= {}) {
		for (let i=0; i<(this.reduce ? Math.min(2,n): n); i++) {
			const a=Math.random()*Math.PI*2,up=0.4+Math.random()*0.8
			const color=kind==="bit" ? CONFETTI[i%CONFETTI.length]: o.color
			this.emit(kind,at, {...o,color,vel: new Vector3(Math.cos(a)*speed,up*speed*1.4,Math.sin(a)*speed),spin: (Math.random()-0.5)*8})
		}
	}
	tick(dt) {
		for (let i=this.live.length-1; i>=0; i--) {
			const p=this.live[i]
			p.life+=dt
			if (p.life>=p.max) {p.s.visible=false; this.live.splice(i,1); this.free.push(p); continue; }
			p.v.y-=p.grav*dt
			p.s.position.addScaledVector(p.v,dt)
			const k=p.life/p.max
			p.s.scale.setScalar(p.size*(1+p.grow*k)*Math.min(1,p.life*8))
			p.m.opacity=k>0.7 ? 1-(k-0.7)/0.3: 1
			if (p.spin)p.m.rotation+=p.spin*dt
		}
	}
	get count() {return this.live.length; }
	dispose() {
		for (const p of [...this.live,...this.free]) {p.s.removeFromParent(); p.m?.dispose(); }
		this.live.length=this.free.length=0
		this.tex.forEach((t) => t.dispose()); this.tex.clear()
	}
}

export function wrapper(root) {
	if (root.userData.socWrap)return root.userData.socWrap
	const w=new Group()
	w.userData.socWrap=true
	for (const c of root.children.slice())w.add(c)
	root.add(w)
	root.userData.socWrap=w
	return w
}

const tmp=new Vector3(),fwd=new Vector3(),up=new Vector3(0,1,0),quat=new Quaternion()
export class Poser {
	constructor(root,fx,reduce) {this.root=root; this.w=wrapper(root); this.fx=fx; this.r=reduce ? 0.2: 1; this.k=null; this.t=0; this.rest=0; }
	play(k,o= {}) {
		if (!MOVES[k])return false
		this.k=k; this.t=0; this.o=o; this.dur=MOVES[k][2]; this.next=0
		this.at=this.root.position.clone()
		return true
	}
	stop() {if (this.k) {this.k=null; this.rest=0.25; } }
	get busy() {return !!this.k; }
	get looping() {return !!this.k && !this.dur; }
	spot(h,ahead=0) {
		this.root.getWorldPosition(tmp)
		fwd.set(0,0,1).applyQuaternion(this.root.getWorldQuaternion(quat)).setY(0).normalize()
		return tmp.clone().addScaledVector(up,h).addScaledVector(fwd,ahead)
	}
	tick(dt) {
		const w=this.w
		if (!this.k) {
			if (this.rest>0) {
				this.rest-=dt
				const f=Math.max(0,this.rest/0.25)
				w.position.multiplyScalar(f); w.rotation.set(w.rotation.x*f,w.rotation.y*f,w.rotation.z*f); w.scale.lerp(tmp.set(1,1,1),1-f)
				if (this.rest<=0)this.reset()
			}
			return
		}
		const t=(this.t+=dt),r=this.r,k=this.k,o=this.o
		w.position.set(0,0,0); w.rotation.set(0,0,0); w.scale.set(1,1,1)
		const due=(gap) => {if (t>=this.next) {this.next=t+gap; return true; } return false; }
		switch(k) {
			case "wave": w.rotation.z=Math.sin(t*11)*0.13*r; w.position.y=Math.abs(Math.sin(t*5.5))*0.05*r
				if (due(0.6))this.fx.emit("spark",this.spot(1.6,0.2).add(fwd.clone().cross(up).multiplyScalar(-0.35)), {life: 0.7,size: 0.26}); break
			case "dance": w.position.y=Math.abs(Math.sin(t*6))*0.14*r; w.rotation.y=Math.sin(t*3)*0.7*r; w.rotation.z=Math.sin(t*6)*0.12*r
				w.position.x=Math.sin(t*3)*0.12*r
				if (due(0.55))this.fx.emit("note",this.spot(1.7).add(tmp.set((Math.random()-0.5)*0.6,0,(Math.random()-0.5)*0.4)), {vel: new Vector3(0,0.7,0),life: 1.4,size: 0.28}); break
			case "bow": {const b=t<0.6 ? ease(t/0.6): t<1.4 ? 1: 1-ease(Math.min(1,(t-1.4)/0.7)); w.rotation.x=0.55*b; w.position.z=-0.08*b
				if (t>0.6 && due(9))this.fx.emit("spark",this.spot(1.3,0.5), {life: 0.8,size: 0.24}); break; }
			case "laugh": w.position.y=Math.abs(Math.sin(t*15))*0.05*r; w.rotation.x=-0.14+Math.sin(t*15)*0.04*r
				if (due(0.5))this.fx.emit("ha",this.spot(1.75).add(tmp.set((Math.random()-0.5)*0.7,0,0)), {vel: new Vector3(0,0.6,0),life: 1.1,size: 0.34}); break
			case "cry": w.rotation.x=0.2; w.rotation.z=Math.sin(t*18)*0.035*r; w.scale.y=0.96
				if (due(0.22))for (const s of [-1,1]) {const side=fwd.clone().cross(up).multiplyScalar(0.17*s); this.fx.emit("drop",this.spot(1.2,0.28).add(side), {vel: side.multiplyScalar(2.2).setY(0.6),grav: 4,life: 0.75,size: 0.16,grow: 0}); }
				break
			case "clap": {const beat=(t*3.2)%1; w.position.y=beat<0.25 ? Math.sin((beat/0.25)*Math.PI)*0.05*r: 0; w.scale.x=1-(beat<0.2 ? 0.04: 0)
				if (due(1/3.2))this.fx.emit("spark",this.spot(1.05,0.45), {vel: new Vector3(0,0.5,0),life: 0.45,size: 0.3}); break; }
			case "cheer": {const j=Math.abs(Math.sin(t*5.4)); w.position.y=j*0.42*r; w.scale.y=1+(j-0.5)*0.08*r
				if (t<0.05 && !this.burst) {this.burst=true; this.fx.burst("bit",this.spot(1.8),16,1.4, {grav: 3,life: 1.6,size: 0.12,grow: 0}); }
				if (due(0.45))this.fx.emit("star",this.spot(1.9).add(tmp.set((Math.random()-0.5)*0.9,0,0)), {vel: new Vector3(0,0.9,0),life: 0.9,size: 0.26}); break; }
			case "point": {const b=t<0.3 ? ease(t/0.3): t>1.7 ? 1-(t-1.7)/0.3: 1; w.rotation.x=0.12*b; w.position.z=0.06*b
				if (t>0.3 && due(0.3))this.fx.emit("star",this.spot(1.1,0.5), {vel: fwd.clone().multiplyScalar(3.2).setY(0.2),life: 0.7,size: 0.2,grow: -0.4}); break; }
			case "shrug": {const b=bump(t,0.1,0.9)+bump(t,0.9,1.7)*0.6; w.scale.y=1+0.07*b; w.rotation.z=Math.sin(t*7.5)*0.14*b
				if (due(9))this.fx.emit("q",this.spot(1.85,0.1), {vel: new Vector3(0,0.35,0),life: 1.5,size: 0.38}); break; }
			case "spin": w.rotation.y=ease(Math.min(1,t/1.1))*Math.PI*2; w.position.y=bump(t,0,1.1)*0.22*r
				if (due(0.25))this.fx.emit("spark",this.spot(0.6+Math.random()), {life: 0.6,size: 0.2}); break
			case "sit": {const b=ease(Math.min(1,t/0.35))
				if (o.bench) {w.position.y=0.3*b; w.position.z=0.02*b; w.rotation.x=-0.12*b; w.scale.y=1-0.1*b; }
				else {w.position.y=-0.06*b; w.rotation.x=-0.1*b; w.scale.y=1-0.15*b; w.scale.x=w.scale.z=1+0.04*b; }
				w.rotation.z=Math.sin(t*1.3)*0.025*r; break; }
			case "sleep": {const b=ease(Math.min(1,t/0.6)); w.rotation.x=-Math.PI/2*b; w.position.y=0.16*b; w.position.z=0.75*b; w.scale.z=1+Math.sin(t*1.8)*0.03*r
				if (t>0.8 && due(1.1))this.fx.emit("z",this.spot(0.7,0.3).add(tmp.set(0,0,0)), {vel: new Vector3(0.15,0.45,0),life: 2.2,size: 0.3,grow: 0.6}); break; }
			case "high5": {const j=bump(t,0.05,0.75); w.position.y=j*0.36*r; w.rotation.x=0.18*(t<1.3 ? 1: 0); w.position.z=0.1*j
				if (t>0.42 && !this.burst) {this.burst=true; this.fx.burst("star",this.spot(1.55,0.55),6,1.1, {life: 0.8,size: 0.22}); this.fx.emit("spark",this.spot(1.55,0.55), {life: 0.5,size: 0.6,grow: 0.8}); }
				break; }
			case "hug": {const b=t<0.4 ? ease(t/0.4): t>2.2 ? 1-ease((t-2.2)/0.4): 1; w.rotation.x=0.22*b; w.position.z=0.24*b; w.rotation.z=Math.sin(t*4)*0.06*b*r
				if (t>0.4 && due(0.45))this.fx.emit("heart",this.spot(1.7,0.4).add(tmp.set((Math.random()-0.5)*0.4,0,0)), {vel: new Vector3(0,0.7,0),life: 1.2,size: 0.3}); break; }
		}
		if (this.dur && t>=this.dur) {this.burst=false; this.stop(); }
	}
	reset() {this.w.position.set(0,0,0); this.w.rotation.set(0,0,0); this.w.scale.set(1,1,1); this.rest=0; this.burst=false; }
}
