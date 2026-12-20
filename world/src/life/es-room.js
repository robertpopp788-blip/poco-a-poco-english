import dataTable from "./data/es-room.json"
const {sayings,browse,aliases,T,views}=dataTable
import {DirectionalLight,Group,HemisphereLight,MeshLambertMaterial,Raycaster,Vector3} from "three"
import {mergeProps} from "./props.js"
import {shops,hours} from "./es-shops.js"
const layer=22
export function interior(ctx,template,info,leave) {
	const {camera,scene,el,two,reduce}=ctx, {id,keeper,greeting}=info
	const root=new Group(),parts= {},ray=new Raycaster(),keys=new Set()
	root.name="inside_"+id
	const matte=new MeshLambertMaterial({vertexColors:true,fog:false})
	const embers=new MeshLambertMaterial({vertexColors:true,emissive:0xff5000,fog:false})
	const piece=name => {
		const item=template.getObjectByName(name).clone()
		item.traverse(o => {
			if (!o.isMesh)return
			o.material=name==="ember" ? embers: matte
			o.receiveShadow=true
			o.castShadow=name!=="tiles" && name!=="walls"
		})
		return item
	}
	const npc=id+"_keeper"
	for (const name of ["tiles","walls","threshold","counter",npc,...shops[id].goods]) {
		const item=parts[name]=piece(name)
		item.userData.shopPart=name
		root.add(item)
	}
	const floor=mergeProps(root,[parts.tiles,parts.walls])
	const counter=mergeProps(root,[parts.threshold,parts.counter])
	const host=parts[npc],player=ctx.player.clone(),pet=ctx.pet.clone()
	const body=player.getObjectByName(player.name+"_body")
	if (body) {body.position.y=0; body.rotation.z=0; }
	player.name="shop_player"; pet.name="shop_pet"
	player.position.set(0,0,2.08); player.rotation.set(0,-.46,0)
	pet.position.set(-1.23,0,2.23)
	pet.scale.multiplyScalar(.78)
	root.add(player,pet)
	const sun=new DirectionalLight(0xfff4e0,2)
	sun.position.set(-4,10,6)
	sun.castShadow=true
	sun.shadow.mapSize.set(1024,1024)
	Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:30})
	sun.shadow.normalBias=.024
	sun.shadow.bias=-.0007
	root.add(new HemisphereLight(0xfff2fb,0xffd4bc,1.92),sun)
	let held,reflected,wearing=false,talking=false,swing,effect=0,goal
	const hat=id==="boutique" && piece("tryon")
	if (hat) {
		hat.position.set(0,1.382,-.02)
		hat.visible=false
		player.add(hat)
		reflected=player.clone()
		reflected.name="shop_reflection"
		reflected.scale.multiplyScalar(.92)
		reflected.rotation.y=0
		reflected.position.set(0,.365,.31)
		reflected.visible=false
		parts.mirror.add(reflected)
	}
	root.traverse(o => o.layers.set(layer))
	ray.layers.set(layer)
	const panel=document.createElement("section")
	panel.dataset.esShop=id
	panel.style.setProperty("--shop-ink",shops[id].ink)
	panel.innerHTML=views.room
	const find=s => panel.querySelector(s)
	find("h2 span").textContent=info.es
	find("small").textContent=hours(info)
	find("[data-out]").textContent="‹ "+two(...T.outside)
	find("[data-out]").onclick=leave
	find("[data-stock]").textContent=two(...T.shop)
	let sheet
	function shop() {
		keys.clear()
		goal=null
		sheet=window.POCO_LIFE_SHOPS?.open(id)
	}
	find("[data-stock]").onclick=shop
	find("b").textContent=keeper.name
	const line=find("footer span")
	line.textContent=two(greeting.en,greeting.es)
	const mask=camera.layers.mask
	camera.layers.set(layer)
	scene.add(root); el.append(panel)
	const events=new AbortController(),options= {signal:events.signal}
	if (!reduce)panel.animate([{background:"#fff4dc"},{background:"transparent"}], {duration:300})
	function speak(words) {
		line.textContent=two(...words)
		effect=2.7
	}
	window.addEventListener("poco:shop",e => {
		if (e.detail?.shop===id && e.detail.type==="buy")
			speak(["Thank you! Come back soon.","¡Muchas gracias! Aquí te esperamos."])
	},options)
	function tryOn() {
		wearing=!wearing
		for (const person of [player,reflected]) {
			person.getObjectByName("tryon").visible=wearing
			person.traverse(o => {
				if (/^wear_(beanie|sunhat|crown|bow)$/.test(o.name))o.visible=!wearing
			})
		}
		reflected.visible=wearing
		player.rotation.y=wearing ? 1.05: -.46
		if (!wearing)speak(["Back on the stand it goes.","Lo ponemos de vuelta en su lugar."])
	}
	function react(name) {
		if (name==="threshold")return leave()
		if (name==="counter")return shop()
		held?.removeFromParent(); held=null
		if (swing)swing.rotation.z=0
		swing=null
		const key=aliases[name] || name
		if (name===npc || name==="walls" || !browse[key]) {
			talking=!talking
			return speak(talking ? sayings[id]: [greeting.en,greeting.es])
		}
		speak(browse[key])
		swing=parts[name]
		if (hat)return tryOn()
		if (key==="bread" || id==="floreria") {
			const flower=["marigolds","roses","sunflowers"].indexOf(key)
			held=piece(flower<0 ? "sample": "sniff"+flower)
			held.traverse(o => o.layers.set(layer))
			held.position.set(.24,flower<0 ? .68: -.03,.4)
			player.rotation.y=-.35
			player.add(held)
		}
	}

	const limit=(v,a,b) => Math.min(b,Math.max(a,v))
	const move=(x,z,name) => {goal= {x:limit(x,-1.52,1.52),z:limit(z,-.36,3.15),name}; }
	panel.addEventListener("click",e => {
		if (e.target.closest("button"))return
		const box=panel.getBoundingClientRect()
		ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera)
		const hit=ray.intersectObjects(targets,true).find(h => h.object.visible)
		if (!hit)return
		let parent=hit.object
		while (parent && !parent.userData.shopPart)parent=parent.parent
		const name=parent?.userData.shopPart
		if (name==="tiles")return move(hit.point.x,hit.point.z)
		if (name==="threshold")return move(0,3.1,name)
		if (name===npc || name==="walls") {goal=null; return react(name); }
		const part=parts[name]
		move(part.position.x,name==="counter" ? -.29: part.position.z,name)
	})
	window.addEventListener("keydown",e => {
		if (document.querySelector("dialog[open]"))return
		const key=e.key.toLowerCase()
		if (key==="escape")return leave()
		if (/^(arrow(left|right|up|down)|[wasd])$/.test(key)) {
			e.preventDefault(); keys.add(key); goal=null
		}
	},options)
	window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()),options)
	window.addEventListener("blur",()=>keys.clear(),options)
	const down=(a,b) => +(keys.has(a) || keys.has(b))
	const front=new Vector3()
	const targets=Object.values(parts)
	return {id,
		tick(dt,t) {
			const w=el.clientWidth || 1,h=el.clientHeight || 1
			const d=Math.max(6.1*h/w,4.65*h/Math.max(.58*h,h-175))/Math.tan(camera.fov*Math.PI/360)
			camera.position.set(0,1.4+d*.54,d*.842)
			camera.lookAt(0,1.4,0)
			const at=player.position
			let x=down("arrowright","d")-down("arrowleft","a"),z=down("arrowdown","s")-down("arrowup","w")
			if (goal) {x=goal.x-at.x; z=goal.z-at.z; }
			const distance=Math.hypot(x,z)
			const moving=distance>.02
			if (moving) {
				const f=Math.min(dt*4.6,distance)/distance
				at.x=limit(at.x+x*f,-1.52,1.52)
				at.z=limit(at.z+z*f,-.36,3.15)
				player.rotation.y=Math.atan2(x,z)
				if (at.z>2.97 && Math.abs(at.x)<.88)return leave()
			} else if (goal) {
				const {name}=goal; goal=null
				if (name)react(name)
			}
			const walk=moving && !reduce
			at.y=walk ? .105*Math.abs(Math.sin(13*t)): 0
			front.set(at.x+(at.x>=0?-1.23:1.23),0,Math.min(2.63,at.z+.15))
			pet.position.lerp(front,1-Math.exp(-dt*5))
			pet.rotation.y=moving ? Math.atan2(at.x-pet.position.x,at.z-pet.position.z): at.x>=0 ? .53: -.53
			pet.position.y=walk ? .12*Math.abs(Math.sin(10*t)): 0
			if (effect>0) {
				effect-=dt
				if (effect<=0) {
					held?.removeFromParent(); held=null
					if (swing)swing.rotation.z=0
					swing=null
				}
			}
			if (reduce)return
			const bob=.034*Math.sin(t*3.2)
			host.position.y=.11+bob+(effect>0 ? .12*Math.max(0,Math.sin(effect*8)): 0)
			host.rotation.y=.17*Math.sin(t*1.7)+at.x*.14
			if (parts.ember) {
				embers.emissiveIntensity=.88+.22*Math.sin(t*9)
				parts.ember.scale.y=1+.16*Math.sin(t*14)
			}
			if (parts.star0) {
				parts.star0.rotation.z=.09*Math.sin(t*1.6)
				parts.star2.rotation.z=-.08*Math.cos(t*1.6)
			}
			if (swing && effect>0)swing.rotation.z=Math.sin(effect*7)*effect*(swing.name.startsWith("star") ? .21: .025)
			if (held)held.position.y=(id==="floreria" ? -.03: .68)+bob
		},
		dispose() {
			if (sheet?.open)sheet.close()
			events.abort(); panel.remove(); root.removeFromParent()
			camera.layers.mask=mask
			matte.dispose(); embers.dispose(); sun.dispose()
			floor(); counter()
		}
	}
}
