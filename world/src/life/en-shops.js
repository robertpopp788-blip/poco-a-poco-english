import dataTable from "./data/en-shops.json"
const {facades,T}=dataTable
import {BoxGeometry,Group,Mesh,MeshBasicMaterial,Vector3} from "three"
import {shopLife} from "./shop-life.js";
// The village meshes batch whole streets. Locate the striped houses in village_en.py
export function install(ctx) {
	const shops=window.POCO_LIFE_SHOPS
	if (!shops || !["en","geo"].includes(ctx.island))return
	const {two,root}=ctx
	const doors=new Map(),box=new BoxGeometry(),glass=new MeshBasicMaterial({visible: false})
	const spots=[...ctx.spots("sidewalk"),...ctx.spots("street"),...ctx.spots("field")]
	const life=shopLife(ctx,doors,() => import("./en-room.js"),() => {box.dispose(); glass.dispose(); })
	for (const shop of shops.list(ctx.island)) {
		if (!facades[shop.id])continue
		const [x,z,angle=0]=facades[shop.id]
		const forward=new Vector3(Math.sin(angle),0,Math.cos(angle))
		const center=new Vector3(x,0,z)
		const threshold=center.clone().addScaledVector(forward,2.8)
		const near=spots.filter(p => p.distanceToSquared(threshold)<3.24 && p.distanceTo(center)>2.4)
		const at=ctx.clear(threshold.x,threshold.z) ? threshold : near.sort((a,b) => a.distanceToSquared(threshold)-b.distanceToSquared(threshold))[0]
		if (!at)continue
		const door=new Group()
		door.name="shopDoor_"+shop.id
		door.position.copy(center).addScaledVector(forward,ctx.island==="en" ? 1.66: 1.44)
		door.rotation.y=angle
		const hit=new Mesh(box,glass),lamp=new Mesh(box,new MeshBasicMaterial())
		hit.scale.set(3.7,3.6,3.6)
		hit.position.set(0,1.8,-1.05)
		lamp.scale.set(.56,.17,.08)
		if (ctx.island==="en")lamp.position.set(0,1.93,.81)
		else lamp.position.set(0,1.77,.04)
		door.add(hit,lamp)
		root.add(door)
		let current,unregister
		function update({open}) {
			if (current===open)return
			current=open
			unregister?.()
			lamp.material.color.set(open ? 0xffdd69: 0x694568)
			const label=two(shop.en,shop.es)+" · "+(open ? two(...T.enter): two(...T.closed))
			unregister=ctx.tap(door,() => life.select(shop.id,door),label, {door:true,step:at,closed:!open,height:3})
		}
		doors.set(shop.id, {update,dispose() {
			unregister()
			door.removeFromParent()
			lamp.material.dispose()
		} })
		update(shop)
	}
	return life
}
