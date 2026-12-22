// A short shower now and then, puddles that dry up, sometimes a rainbow. The same everywhere at once, from the clock alone: v90's rules.
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from "three";
import { COMMON, U } from "./glsl.js";

const clamp = x => Math.min(1, Math.max(0, x));
/** Every other hour or so has one shower: 4 minutes of rain, wet ground for 9, and by day a rainbow as it clears. */
export function forecast(date, hour, isNight) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000, h = Math.floor(hour), seed = ((day * 24 + h) * 16807) % 65521, shower = seed % 4 < 2, age = (hour - h) * 60 - 3 - seed % 46;
  if (!shower) return { rain: 0, wet: 0, rainbow: 0 };
  return { rain: clamp(age * 2) * clamp((4 - age) * 2), wet: clamp(age) * clamp((9 - age) / 5), rainbow: isNight ? 0 : clamp((age - 3.5) * 2) * clamp((6 - age) * 2) };
}

const N = 420, BOX = [22, 11, 22];
export class Weather {
  constructor(scene) {
    this.now = { rain: 0, wet: 0, rainbow: 0 }; this.held = null; this.t = 0; this.turned = false;
    // Drops: thin streaks in a box that goes along with the view. One draw, 840 triangles.
    const seed = new Float32Array(N * 12), corner = new Float32Array(N * 8), idx = new Uint16Array(N * 6); let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) {
      const s = [rnd(), rnd(), rnd()]; for (let k = 0; k < 4; k++) { seed.set(s, (i * 4 + k) * 3); corner.set([k & 1 ? 1 : -1, k >> 1], (i * 4 + k) * 2); }
      idx.set([0, 1, 2, 2, 1, 3].map(k => i * 4 + k), i * 6);
    }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(seed, 3)); g.setAttribute("corner", new BufferAttribute(corner, 2)); g.setIndex(new BufferAttribute(idx, 1));
    this.uniforms = { ...U, uAt: { value: new Vector3() }, uFall: { value: 0 }, uShow: { value: 1 }, uPx: { value: 0.002 } };
    this.drops = new Mesh(g, new ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false, side: DoubleSide,
      vertexShader: /* glsl */`attribute vec2 corner; uniform vec3 uAt; uniform float uFall, uPx; varying float a;
        void main() {
          vec3 box = vec3(${BOX.map(v => v.toFixed(1)).join()}), way = normalize(vec3(.13, -1., .05));
          vec3 p = uAt + (fract(position + way * uFall * (.85 + .3 * position.x) / box - uAt / box) - .5) * box;
          vec3 q = p - way * corner.y * .52; vec4 v = viewMatrix * vec4(q, 1.), up = viewMatrix * vec4(way, 0.);
          v.xy += normalize(vec2(-up.y, up.x) + 1e-5) * corner.x * max(.008, uPx * -v.z);
          a = (1. - corner.y) * smoothstep(1.5, 5., -v.z); gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */`varying float a; uniform float uRain, uShow; ${COMMON}
        void main() { gl_FragColor = finish(mix(uHorizon, vec3(1.), .45) * mix(1., .75, uNight), a * .5 * uRain * uShow); }`,
    }));
    this.drops.frustumCulled = false; this.drops.renderOrder = 40; this.drops.visible = false; this.drops.raycast = () => {};
    // The rainbow stands over the sea behind the island and keeps its distance, like a real one.
    this.bow = new Mesh(new PlaneGeometry(2, 1).translate(0, 0.5, 0), new ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false,
      vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: /* glsl */`varying vec2 p; uniform float uBow; ${COMMON}
        void main() {
          float r = length(p), k = (r - .8) / .17; if (k < 0. || k > 1.) discard;
          vec3 c = .56 + .44 * cos(6.2832 * (vec3(.0, .36, .68) + (1. - k) * .82)); // red outside, violet inside
          c = mix(c, vec3(1.), .16);
          float a = smoothstep(0., .22, k) * smoothstep(1., .78, k) * smoothstep(.0, .3, p.y);
          gl_FragColor = linearToOutputTexel(vec4(c * c, a * .5 * uBow));
        }`,
    }));
    this.bow.renderOrder = 25; this.bow.frustumCulled = false; this.bow.visible = false; this.bow.raycast = () => {};
    this.size = new Vector2();
  }
  /** on: this place has a sky, and the switch in Settings is on. True when the light should be mixed again. */
  look(on, time, date = new Date()) {
    const w = this.held && on !== null ? { rain: 0, wet: 0, rainbow: 0, ...this.held } : on ? forecast(date, time.hour, time.isNight) : { rain: 0, wet: 0, rainbow: 0 }, was = this.now;
    this.now = w; U.uWet.value = w.wet; U.uBow.value = w.rainbow; const changed = Math.abs(w.rain - (this.mixed ?? 0)) > 0.02 || (!w.rain && this.mixed > 0);
    U.uRain.value = w.rain; if (changed) this.mixed = w.rain;
    this.turned ||= (was.rain > 0) !== (w.rain > 0) || (was.rainbow > 0) !== (w.rainbow > 0); return changed;
  }
  /** Rain light: soft grey blue, still friendly. */
  tint(a) {
    const k = this.now.rain * 0.8; if (!k) return a; const mix = (x, y, t) => x.map((v, i) => v + (y[i] - v) * t), grey = c => { const l = c[0] * 0.25 + c[1] * 0.6 + c[2] * 0.15; return [l * 0.86, l * 0.97, l * 1.12]; };
    a.top = mix(a.top, grey(a.top).map(v => v * 1.05), k); a.horizon = mix(a.horizon, grey(a.horizon).map(v => v * 0.8), k); a.cloud = mix(a.cloud, grey(a.cloud).map(v => v * 0.74), k); a.shallow = mix(a.shallow, grey(a.shallow).map(v => v * 0.95), k * 0.6); a.deep = mix(a.deep, grey(a.deep), k * 0.5);
    a.sun = a.sun.map(v => v * (1 - 0.62 * k)); a.shade = mix(a.shade, grey(a.shade).map(v => v * 1.22), k); a.bounce = a.bounce.map(v => v * (1 + 0.1 * k)); return a;
  }
  update(dt, rig, w, still, pace = 1) {
    const { rain, rainbow } = this.now; this.drops.visible = rain > 0 && !still && pace > 0; this.uniforms.uShow.value = pace; this.bow.visible = rainbow > 0;
    if (this.drops.visible) { this.t = (this.t + dt * 11) % 4400; this.uniforms.uFall.value = this.t; this.uniforms.uAt.value.set(rig.fx.x, rig.fy.x + 3.5, rig.fz.x).lerp(rig.cam.position, 0.3); this.uniforms.uPx.value = Math.tan(rig.cam.fov * Math.PI / 360) / w * 0.75; this.drops.geometry.setDrawRange(0, Math.ceil(rain * N) * 6); }
    if (this.bow.visible) { const h = rig.heading, d = 30; this.bow.position.set(rig.fx.x - Math.sin(h) * d, -0.6, rig.fz.x - Math.cos(h) * d); this.bow.rotation.y = h; this.bow.scale.setScalar(rig.cam.aspect < 1 ? 9 : 13.5); }
  }
}
