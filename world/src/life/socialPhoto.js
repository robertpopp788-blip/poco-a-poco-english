import dataTable from "./data/socialPhoto.json"
const {FILTERS,LOOKS,PLACE,POSES,T,views}=dataTable
export {FILTERS,LOOKS}
import {view} from "./helpers.js"
import {MOVES,ICONS} from "./socialMoves.js"
export const filtersFor=(island) => ["natural",...(LOOKS[island] || LOOKS.home),"mono"]
export const css=(k) => (FILTERS[k]?.[2].length ? FILTERS[k][2].map(([f,a]) => `${f}(${f==="hue-rotate" ? a+"deg": a})`).join(" "): "none")
function matrix(f,a) {
	const m=(x) => [[x[0],x[1],x[2],0],[x[3],x[4],x[5],0],[x[6],x[7],x[8],0]]
	const b=1-a
	switch(f) {
		case "grayscale": return m([0.2126+0.7874*b,0.7152-0.7152*b,0.0722-0.0722*b,0.2126-0.2126*b,0.7152+0.2848*b,0.0722-0.0722*b,0.2126-0.2126*b,0.7152-0.7152*b,0.0722+0.9278*b])
		case "sepia": return m([0.393+0.607*b,0.769-0.769*b,0.189-0.189*b,0.349-0.349*b,0.686+0.314*b,0.168-0.168*b,0.272-0.272*b,0.534-0.534*b,0.131+0.869*b])
		case "saturate": return m([0.213+0.787*a,0.715-0.715*a,0.072-0.072*a,0.213-0.213*a,0.715+0.285*a,0.072-0.072*a,0.213-0.213*a,0.715-0.715*a,0.072+0.928*a])
		case "hue-rotate": {
			const r=(a*Math.PI)/180,c=Math.cos(r),s=Math.sin(r)
			return m([0.213+c*0.787-s*0.213,0.715-c*0.715-s*0.715,0.072-c*0.072+s*0.928,
				0.213-c*0.213+s*0.143,0.715+c*0.285+s*0.14,0.072-c*0.072-s*0.283,
				0.213-c*0.213-s*0.787,0.715-c*0.715+s*0.715,0.072+c*0.928+s*0.072])
		}
		case "brightness": return [[a,0,0,0],[0,a,0,0],[0,0,a,0]]
		case "contrast": return [[a,0,0,0.5-0.5*a],[0,a,0,0.5-0.5*a],[0,0,a,0.5-0.5*a]]
	}
	return [[1,0,0,0],[0,1,0,0],[0,0,1,0]]
}

export function applyFilter(data,k) {
	const steps=(FILTERS[k]?.[2] || []).map(([f,a]) => matrix(f,a))
	if (!steps.length)return data
	const cl=(v) => (v<0 ? 0: v>1 ? 1: v)
	for (let i=0; i<data.length; i+=4) {
		let r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255
		for (const M of steps) {
			const R=cl(M[0][0]*r+M[0][1]*g+M[0][2]*b+M[0][3])
			const G=cl(M[1][0]*r+M[1][1]*g+M[1][2]*b+M[1][3])
			const B=cl(M[2][0]*r+M[2][1]*g+M[2][2]*b+M[2][3])
			r=R; g=G; b=B
		}
		data[i]=Math.round(r*255); data[i+1]=Math.round(g*255); data[i+2]=Math.round(b*255)
	}
	return data
}

const SHUTTER=views.shutter
export function photoMode(ctx, {play,stop,here,askAll,store,place}) {
	const {el,two}=ctx
	let ui=null,release=null,filter="natural",frame=false,counting=0,cv=null
	const label=(k) => (FILTERS[k][1]!==FILTERS[k][0] ? two(FILTERS[k][0],FILTERS[k][1]): FILTERS[k][0])
	function open() {
		if (ui)return
		if (ctx.paused || ctx.busy)return false
		release=ctx.pause()
		cv=el.querySelector("canvas.isl-cv")
		el.classList.add("soc-photo")
		ui=document.createElement("div")
		ui.className="soc-cam"
		ui.innerHTML=view(views.camera,two(...T.closePhotoMode),two(...T.photoMode),two(...T.zoomIn),two(...T.zoomOut),two("Pose","Pose"),POSES.map((k) => `<button type="button" data-pose="${k}" aria-label="${two(MOVES[k][0],MOVES[k][1])}" title="${two(MOVES[k][0],MOVES[k][1])}">${ICONS[k]}</button>`).join(""),two(...T.filter),filtersFor(ctx.island).map((k) => `<button type="button" role="radio" data-filter="${k}" aria-checked="${k===filter}"><i style="filter:${css(k)}"></i>${label(k)}</button>`).join(""),frame,two(...T.frame),two(...T.takePhoto),SHUTTER,here().length ? "": "hidden",two(...T.groupPhoto),two(...T.album))
		el.append(ui)
		ui.addEventListener("click",onClick)
		ui.addEventListener("keydown",(e) => {if (e.key==="Escape") {e.stopPropagation(); close(); } e.stopPropagation(); })
		ui.addEventListener("keyup",(e) => e.stopPropagation())
		preview()
		ui.querySelector("[data-cam=snap]").focus({preventScroll: true})
		return true
	}
	function preview() {if (cv)cv.style.filter=filter==="natural" ? "": css(filter); }
	function onClick(e) {
		const b=e.target.closest("button")
		if (!b || counting)return
		if (b.dataset.pose) {play(b.dataset.pose); return; }
		if (b.dataset.filter) {
			filter=b.dataset.filter
			ui.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-checked",String(x===b)))
			return preview()
		}
		const c=b.dataset.cam
		if (c==="close")close()
		else if (c==="zin" || c==="zout")el.querySelector(`[data-w=${c}]`)?.click()
		else if (c==="frame") {frame=!frame; b.setAttribute("aria-pressed",String(frame)); }
		else if (c==="snap")snap()
		else if (c==="group")group()
		else if (c==="album")showAlbum()
	}
	function group() {
		const people=here()
		if (!people.length)return
		askAll("photo")
		countdown(4,() => snap(people.map((f) => f.name)))
	}
	function countdown(n,done) {
		const box=ui.querySelector(".soc-cam-count")
		counting=n; box.hidden=false; box.textContent=n
		ui.classList.add("counting")
		const step=() => {
			if (!ui)return
			counting--
			if (counting<=0) {box.hidden=true; ui.classList.remove("counting"); counting=0; return done(); }
			box.textContent=counting
			setTimeout(step,1000)
		}
		setTimeout(step,1000)
	}
	async function snap(withNames=[]) {
		if (!ui || !ctx.api.photo)return
		ui.classList.add("flash")
		setTimeout(() => ui?.classList.remove("flash"),260)
		const shot=await develop(ctx.api.photo(),filter,frame,caption(withNames))
		if (!shot || !ui)return
		let entry=null
		try {entry=await store?.album.add(shot, {place: ctx.island,filter,with: withNames}); } catch (e) {console.error("album",e); }
		result(shot,entry)
	}
	function caption(names) {
		const p=PLACE[ctx.island] || PLACE.home,d=new Date().toLocaleDateString([], {month: "short",day: "numeric"})
		return [place?.() || p[0],d,names.length ? two(...T.with)+names.join(", "): ""].filter(Boolean).join(" · ")
	}
	function result(shot,entry) {
		const box=document.createElement("div")
		box.className="soc-cam-done"
		const img=new Image(); img.alt=two(...T.yourPhoto); img.src=shot.toDataURL("image/jpeg",0.8)
		const row=document.createElement("div"); row.className="soc-row"
		const btn=(t,fn,cls="") => {const b=document.createElement("button"); b.type="button"; b.className="btn small "+cls; b.textContent=t; b.onclick=fn; return b; }
		row.append(btn(two(...T.download),() => entry ? store.album.download(entry.id): save(shot)),
			btn(two(...T.album),() => {box.remove(); showAlbum(); }),btn(two(...T.another),() => box.remove(),"alt"))
		const note=document.createElement("p")
		note.textContent=entry ? two(...T.savedToYour): two(...T.couldnTSave)
		box.append(img,note,row)
		ui.append(box)
		row.firstChild.focus({preventScroll: true})
	}
	function save(shot) {
		const a=document.createElement("a")
		a.href=shot.toDataURL("image/jpeg",0.9); a.download=store?.album.fileName?.() || "poco-photo.jpg"
		document.body.append(a); a.click(); a.remove()
	}
	function showAlbum() {
		if (!store)return
		const box=document.createElement("div")
		box.className="soc-cam-album"
		ui.append(box)
		const view=store.album.view(box, {onClose: () => {view.close(); box.remove(); } })
	}
	function close() {
		if (!ui)return
		ui.remove(); ui=null; counting=0
		if (cv)cv.style.filter=""
		el.classList.remove("soc-photo")
		stop?.()
		const r=release; release=null; r?.()
	}
	return {open,close,get active() {return !!ui; },get filter() {return filter; } }
}

export function develop(url,filter,frame,text) {
	return new Promise((ok) => {
		const img=new Image()
		img.onload=() => {
			const w0=Math.min(1600,img.width),h0=Math.round((img.height*w0)/img.width)
			const pic=document.createElement("canvas"); pic.width=w0; pic.height=h0
			const c=pic.getContext("2d", {willReadFrequently: true})
			c.drawImage(img,0,0,w0,h0)
			if (filter!=="natural") {const d=c.getImageData(0,0,w0,h0); applyFilter(d.data,filter); c.putImageData(d,0,0); }
			if (!frame)return ok(pic)
			const pad=Math.round(w0*0.04),foot=Math.round(w0*0.11)
			const out=document.createElement("canvas"); out.width=w0+pad*2; out.height=h0+pad+foot
			const o=out.getContext("2d")
			o.fillStyle="#fffaf3"; o.fillRect(0,0,out.width,out.height)
			o.drawImage(pic,pad,pad)
			o.fillStyle="#56344a"; o.textAlign="center"; o.textBaseline="middle"
			o.font=`700 ${Math.round(foot*0.34)}px Fredoka, "Bricolage Grotesque", system-ui, sans-serif`
			o.fillText(text,out.width/2,h0+pad+foot/2,out.width-pad*2)
			ok(out)
		}
		img.onerror=() => ok(null)
		img.src=url
	})
}
