import {BufferAttribute,Color,Mesh,MeshBasicMaterial} from "three"
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js"
export function tint(geometry,color) {
	const c=new Color(color),a=new Float32Array(geometry.attributes.position.count*3)
	for (let i=0; i<a.length; i+=3)c.toArray(a,i)
	return geometry.setAttribute("color",new BufferAttribute(a,3))
}

// Bake the direct children in parent space. Raycasts still see the originals,
// including their names and local hit coordinates. Never change cached GLB assets.
export function mergeProps(parent,meshes) {
	const hidden=new MeshBasicMaterial({visible: false})
	const parts=meshes.map(o => {
		o.updateMatrix()
		return o.geometry.clone().applyMatrix4(o.matrix)
	})
	const geometry=mergeGeometries(parts)
	for (const g of parts)g.dispose()
	if (!geometry)return () => hidden.dispose()
	const batch=new Mesh(geometry,meshes[0].material)
	batch.receiveShadow=meshes[0].receiveShadow
	batch.castShadow=meshes[0].castShadow
	parent.add(batch)
	for (const o of meshes)o.material=hidden
	return () => {batch.removeFromParent(); geometry.dispose(); hidden.dispose(); }
}
import {BoxGeometry,CircleGeometry,ConeGeometry,CylinderGeometry,Euler,Matrix4,
 PlaneGeometry,Quaternion,SphereGeometry,TorusGeometry,Vector3} from "three"
const matrix=new Matrix4(),p=new Vector3(),e=new Euler(),q=new Quaternion(),scale=new Vector3()
export function paint(g,color,at=[0,0,0],rot=[0,0,0],size=[1,1,1]) {
	g.applyMatrix4(matrix.compose(p.set(...at),q.setFromEuler(e.set(...rot)),scale.set(...size)))
	return tint(g,color)
}
export const box=(w,h,d,c,at,rot)=>paint(new BoxGeometry(w,h,d),c,at,rot)
export const cyl=(rt,rb,h,c,at,rot,n=10)=>paint(new CylinderGeometry(rt,rb,h,n),c,at,rot)
export const ball=(r,c,at,size)=>paint(new SphereGeometry(r,8,6),c,at,undefined,size)
export function merge(parts) {
	const result=mergeGeometries(parts)
	for(const g of parts)g.dispose()
	return result
}
const up=new Vector3(0,1,0)
export function kit(ctx) {
	const list=[]
	function put(g,c,x,y,z,o= {}) {
		if (o.s)g.scale(...(Array.isArray(o.s) ? o.s: [o.s,o.s,o.s]))
		if (o.rx)g.rotateX(o.rx)
		if (o.rz)g.rotateZ(o.rz)
		if (o.ry)g.rotateY(o.ry)
		g.translate(x,y,z)
		g.deleteAttribute("uv")
		tint(g,c)
		list.push(g)
		return g
	}
	return {
		geometry:()=>merge(list),
		box: (w,h,d,c,x,y,z,o) => put(new BoxGeometry(w,h,d),c,x,y,z,o),
		cyl: (rt,rb,h,c,x,y,z,o= {}) => put(new CylinderGeometry(rt,rb,h,o.seg || 8,1,!!o.open),c,x,y,z,o),
		cone: (r,h,c,x,y,z,o= {}) => put(new ConeGeometry(r,h,o.seg || 8),c,x,y,z,o),
		ball: (r,c,x,y,z,o= {}) => put(new SphereGeometry(r,o.seg || 8,o.seg ? Math.ceil(o.seg/2)+1: 6),c,x,y,z,o),
		ring: (r,t,c,x,y,z,o= {}) => put(new TorusGeometry(r,t,5,o.seg || 12,o.arc || Math.PI*2),c,x,y,z,o),
		plane: (w,h,c,x,y,z,o) => put(new PlaneGeometry(w,h),c,x,y,z,o),
		disc: (r,c,x,y,z,o= {}) => put(new CircleGeometry(r,o.seg || 12),c,x,y,z,o),
		rope(a,b,sag,c,r=.025) {
			const n=8
			for (let i=0; i<n; i++) {
				const p=sagAt(a,b,sag,i/n),q=sagAt(a,b,sag,(i+1)/n),d=q.clone().sub(p),len=d.length()
				const g=new CylinderGeometry(r,r,len,4,1,true)
				g.applyMatrix4(new Matrix4().lookAt(new Vector3(),d,up).multiply(new Matrix4().makeRotationX(Math.PI/2)))
				put(g,c,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)
			}
		},
		mesh(glow,o= {}) {
			if (!list.length)return null
			const material=glow
				? new MeshBasicMaterial({vertexColors:true,toneMapped:false,side:o.side??0,transparent:!!o.opacity,opacity:o.opacity??1,depthWrite:!o.opacity})
				: ctx.vertexMaterial(o.side)
			const m=new Mesh(merge(list),material)
			m.castShadow=!glow && o.shadow!==false
			m.receiveShadow=!glow
			return m
		}
	}
}
export function sagAt(a,b,sag,u) {return new Vector3(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u-sag*4*u*(1-u),a.z+(b.z-a.z)*u); }

const shapes={box,cyl,ball}
export const model=rows=>merge(rows.map(([key,...a])=>shapes[key](...a)))
